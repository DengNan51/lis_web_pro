<template>
  <div v-loading="sortSaving" class="h-full box-border flex flex-col gap-[8px] bg-white">
    <div class="button-actions flex gap-2 px-[16px] pt-[8px]">
      <el-button type="primary" @click="addRow">新增</el-button>
      <el-button type="primary" plain :disabled="!currentRow" @click="editCurrentRow">编辑</el-button>
      <el-button type="primary" :disabled="!hasEditingRow" @click="saveRows">保存</el-button>
      <el-button type="success" plain :disabled="!currentRow" @click="changeStatus(true)">启用</el-button>
      <el-button type="danger" plain :disabled="!currentRow" @click="changeStatus(false)">停用</el-button>
      <el-button plain :disabled="!canMoveUp" @click="moveRow('up')">上移</el-button>
      <el-button plain :disabled="!canMoveDown" @click="moveRow('down')">下移</el-button>
    </div>

    <div class="min-h-0 flex-1 px-[16px]">
      <el-table ref="tableRef" :data="tableList" height="100%" border highlight-current-row @current-change="handleCurrentChange" @row-click="handleRowClick">
        <el-table-column type="index" label="序号" width="90" align="center" />
        <el-table-column label="项目编码" min-width="180">
          <template #default="{ row }">
            <span>{{ row.projectCode }}</span>
          </template>
        </el-table-column>
        <el-table-column label="项目名称" min-width="360">
          <template #default="{ row }">
            <el-select
              v-if="row.editing"
              v-model="row.itemId"
              placeholder="请选择"
              filterable
              remote
              :remote-method="searchProjects"
              class="w-full"
              @change="syncProjectName(row)"
            >
              <el-option v-for="item in projectOptions" :key="item.id" :label="item.tname" :value="item.id" />
            </el-select>
            <span v-else>{{ row.projectName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="简称" min-width="180">
          <template #default="{ row }">
            <el-input v-if="row.editing" :model-value="row.shortName" placeholder="" disabled />
            <span v-else>{{ row.shortName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" min-width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'" effect="light" size="small">{{ row.enabled ? "启用" : "停用" }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="120" align="center" fixed="right">
          <template #default="{ row }">
            <div class="operation-actions flex justify-center gap-2">
              <el-button link type="danger" size="small" @click.stop="removeRow(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="flex items-center justify-between px-[16px] pb-[8px] text-[13px] text-[#606266]">
      <span>共 {{ tableList.length }} 条记录</span>
    </div>
  </div>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  deleteRecheckItem,
  disableRecheckItems,
  enableRecheckItems,
  getRecheckItemList,
  saveRecheckItemSort,
  saveOrUpdateRecheckItem,
  searchLisItems
} from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";

const currentRow = ref(null);
const tableRef = ref(null);
const projectOptions = ref([]);
const tableList = ref([]);
const sortSaving = ref(false);

// 判断列表是否存在待保存的编辑行。
const hasEditingRow = computed(() => tableList.value.some((item) => item.editing));
// 获取当前选中行的位置，用于计算移动边界。
const currentRowIndex = computed(() => (currentRow.value ? tableList.value.indexOf(currentRow.value) : -1));
// 首行不能上移，保存排序期间禁止重复提交。
const canMoveUp = computed(() => !sortSaving.value && currentRowIndex.value > 0);
// 末行不能下移，保存排序期间禁止重复提交。
const canMoveDown = computed(() => !sortSaving.value && currentRowIndex.value > -1 && currentRowIndex.value < tableList.value.length - 1);
const handleCurrentChange = (row) => (currentRow.value = row || null);
const handleRowClick = (row) => (currentRow.value = row);
const syncProjectName = (row) => {
  const selected = projectOptions.value.find((item) => item.id === row.itemId);
  if (!selected) return;
  row.projectCode = selected.code || "";
  row.projectName = selected.tname || "";
  row.shortName = selected.nameShort || "";
};
let projectSearchTimer;
const searchProjects = (keyword = "") => {
  clearTimeout(projectSearchTimer);
  projectSearchTimer = setTimeout(async () => {
    const res = await searchLisItems(keyword);
    projectOptions.value = res.data || [];
  }, 300);
};
// 无参查询完整列表，并在刷新后恢复选中行。
const loadTable = async () => {
  const selectedRow = currentRow.value;
  const res = await getRecheckItemList();
  tableList.value = res.data.map((item) => ({
    ...item,
    projectCode: item.itemCode,
    projectName: item.itemName,
    shortName: item.nameShort,
    enabled: Number(item.status) === 1,
    editing: false
  }));
  if (selectedRow) {
    // 刷新后用新列表中的行恢复选中，避免编辑按钮仍引用旧行。
    const row = tableList.value.find((item) => selectedRow.id ? item.id == selectedRow.id : item.itemId == selectedRow.itemId);
    await nextTick();
    tableRef.value.setCurrentRow(row || null);
  }
};
const addRow = () => {
  const row = { id: null, itemId: "", projectCode: "", projectName: "", shortName: "", enabled: true, editing: true };
  tableList.value.push(row);
  currentRow.value = row;
  searchProjects();
};
const editCurrentRow = () => {
  if (!currentRow.value) return;
  currentRow.value.editing = true;
};
// 按移动后的完整顺序提交主键 ID，保存成功后更新列表。
const moveRow = async (direction) => {
  if (sortSaving.value) return;
  const index = currentRowIndex.value;
  const targetIndex = direction == "up" ? index - 1 : index + 1;
  if (index < 0 || targetIndex < 0 || targetIndex >= tableList.value.length) return;
  if (tableList.value.some((row) => !row.id)) {
    ElMessage.warning("请先保存新增的复检项目再调整顺序");
    return;
  }

  const list = [...tableList.value];
  [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
  sortSaving.value = true;
  try {
    await saveRecheckItemSort({ ids: list.map((row) => row.id) });
    tableList.value = list;
    ElMessage.success("排序保存成功");
  } finally {
    sortSaving.value = false;
  }
};
const saveRows = async () => {
  const editingRows = tableList.value.filter((row) => row.editing);
  if (editingRows.some((row) => !row.itemId)) {
    ElMessage.warning("请完善复检项目名称");
    return;
  }
  await Promise.all(editingRows.map((row) => saveOrUpdateRecheckItem({ id: row.id || undefined, itemId: row.itemId, status: row.enabled ? 1 : 0 })));
  ElMessage.success("保存成功");
  await loadTable();
};
const changeStatus = async (enabled) => {
  if (!currentRow.value) return;
  if (!currentRow.value.id) {
    ElMessage.warning("请先保存当前新增的复检项目");
    return;
  }

  const data = { ids: [currentRow.value.id] };
  await (enabled ? enableRecheckItems(data) : disableRecheckItems(data));
  ElMessage.success(`${enabled ? "启用" : "停用"}成功`);
  await loadTable();
};
const removeRow = (row) =>
  ElMessageBox.confirm(`确认删除“${row.projectName || "该复检项目"}”吗？`, "提示", {
    type: "warning",
    confirmButtonText: "确认",
    cancelButtonText: "取消"
  })
    .then(async () => {
      if (!row.id) {
        tableList.value = tableList.value.filter((item) => item !== row);
        if (currentRow.value === row) currentRow.value = null;
        ElMessage.success("已删除未保存的复检项目");
        return;
      }

      await deleteRecheckItem(row.id);
      if (currentRow.value?.id === row.id) currentRow.value = null;
      ElMessage.success("删除成功");
      await loadTable();
    })
    .catch(() => {});
onMounted(loadTable);
onBeforeUnmount(() => clearTimeout(projectSearchTimer));
</script>

<style scoped lang="scss">
.button-actions :deep(.el-button),
.operation-actions :deep(.el-button) {
  margin-left: 0;
}
</style>
