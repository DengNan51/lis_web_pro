<template>
  <div class="h-full box-border flex flex-col gap-[8px] bg-white">
    <div class="button-actions flex gap-2 px-[16px] pt-[8px]">
      <el-button type="primary" @click="addRow">新增</el-button>
      <el-button type="primary" plain :disabled="!currentRow" @click="editCurrentRow">编辑</el-button>
      <el-button type="primary" :disabled="!hasEditingRow" @click="saveRows">保存</el-button>
      <el-button type="success" plain :disabled="!currentRow" @click="changeStatus(true)">启用</el-button>
      <el-button type="danger" plain :disabled="!currentRow" @click="changeStatus(false)">停用</el-button>
    </div>

    <div class="min-h-0 flex-1 px-[16px]">
      <el-table :data="tableList" height="100%" border highlight-current-row @current-change="handleCurrentChange" @row-click="handleRowClick">
        <el-table-column type="index" label="序号" width="90" align="center" />
        <el-table-column label="项目编码" min-width="180">
          <template #default="{ row }">
            <el-input v-if="row.editing" v-model="row.projectCode" placeholder="请输入" />
            <span v-else>{{ row.projectCode }}</span>
          </template>
        </el-table-column>
        <el-table-column label="项目名称" min-width="360">
          <template #default="{ row }">
            <el-select v-if="row.editing" v-model="row.projectName" placeholder="请选择" filterable class="w-full" @change="syncProjectName(row)"><el-option v-for="item in projectOptions" :key="item.name" :label="item.name" :value="item.name" /></el-select>
            <span v-else>{{ row.projectName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="简称" min-width="180">
          <template #default="{ row }">
            <el-input v-if="row.editing" v-model="row.shortName" placeholder="请输入" />
            <span v-else>{{ row.shortName }}</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" min-width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'" effect="light" size="small">{{ row.enabled ? "启用" : "停用" }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" align="center" fixed="right">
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
      <el-pagination background layout="prev, pager, next" :total="tableList.length" :page-size="20" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";

const currentRow = ref(null);
const projectOptions = [
  { name: "ABO血型鉴定", code: "", shortName: "" },
  { name: "RhD血型鉴定", code: "", shortName: "" },
  { name: "抗红细胞抗体筛查", code: "", shortName: "" }
];
const tableList = ref([
  { id: 1, projectCode: "", projectName: "ABO血型鉴定", shortName: "", enabled: true, editing: false },
  { id: 2, projectCode: "", projectName: "RhD血型鉴定", shortName: "", enabled: false, editing: false },
  { id: 3, projectCode: "", projectName: "抗红细胞抗体筛查", shortName: "", enabled: true, editing: false }
]);

const hasEditingRow = computed(() => tableList.value.some((item) => item.editing));
const handleCurrentChange = (row) => (currentRow.value = row || null);
const handleRowClick = (row) => (currentRow.value = row);
const syncProjectName = (row) => {
  const selected = projectOptions.find((item) => item.name === row.projectName);
  if (!selected) return;
  row.projectCode = selected.code;
  row.shortName = selected.shortName;
};
const addRow = () => {
  const row = { id: Date.now(), projectCode: "", projectName: "", shortName: "", enabled: false, editing: true };
  tableList.value.push(row);
  currentRow.value = row;
};
const editCurrentRow = () => {
  if (!currentRow.value) return;
  currentRow.value.editing = true;
};
const saveRows = () => {
  if (tableList.value.some((row) => !row.projectName)) {
    ElMessage.warning("请完善复检项目名称");
    return;
  }
  tableList.value.forEach((row) => (row.editing = false));
  ElMessage.success("保存成功");
};
const changeStatus = (enabled) => {
  if (!currentRow.value) return;
  currentRow.value.enabled = enabled;
  ElMessage.success(`${enabled ? "启用" : "停用"}成功`);
};
const removeRow = (row) =>
  ElMessageBox.confirm(`确认删除“${row.projectName || "该复检项目"}”吗？`, "提示", { type: "warning", confirmButtonText: "确认", cancelButtonText: "取消" })
    .then(() => {
      tableList.value = tableList.value.filter((item) => item.id !== row.id);
      if (currentRow.value?.id === row.id) currentRow.value = null;
      ElMessage.success("删除成功");
    })
    .catch(() => {});
</script>

<style scoped lang="scss">
.button-actions :deep(.el-button),
.operation-actions :deep(.el-button) {
  margin-left: 0;
}
</style>
