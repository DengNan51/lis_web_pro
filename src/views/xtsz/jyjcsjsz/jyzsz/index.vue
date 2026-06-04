<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden gap-3">
      <!-- 左侧：列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.status === 1">启用</el-button> -->
            <!-- <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.status === 0">停用</el-button> -->
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="小组名称/快捷码/英文名称" clearable @change="refreshTable(true)" />
            <!-- <el-button type="primary" @click="refreshTable(true)">查询</el-button> -->
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="jyzsz_getTableList" @handleCurrentChange="onRowClick">
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? "启用" : "停用" }}</el-tag>
            </template>
            <template #graphicFlag="{ row }">
              {{ row.graphicFlag === 1 ? "是" : "否" }}
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：详情+Tabs -->
      <div class="h-full w-[42vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[2px] border-l-[#f2f3f5] flex flex-col">
        <el-tabs v-model="activeTab" class="px-1">
          <el-tab-pane v-for="(tab, index) in tabs" :key="index" :label="tab.label" :name="tab.name" :disabled="isTabDisabled(tab.name)" />
        </el-tabs>

        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component :is="compMap[activeTab]" ref="rightComp" :selected-id="selectedRow?.id" :selected-row="selectedRow" :disabled-delete="isAdding || !selectedRow || !selectedRow.id" @save="onChildSave" />
          </template>
          <template v-else>
            <el-empty description="请选择左侧记录" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Jbxx from "./components/Jbxx.vue";
import Xzxm from "./components/Xzxm.vue";
import Xzdy from "./components/Xzdy.vue";
import { jyzsz_getTableList, jyzssz_del, jyzssz_changeStatus } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const compMap = { Jbxx: Jbxx, Xzxm: Xzxm, Xzdy: Xzdy };

const query = reactive({ keyword: "" });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);

const tabs = ref([
  { label: "基本信息", name: "Jbxx" },
  { label: "小组项目", name: "Xzxm" },
  { label: "小组短语", name: "Xzdy" }
]);

const activeTab = ref("Jbxx");

// 判断 tab 是否禁用
const isTabDisabled = (tabName) => {
  if (tabName === "Jbxx") {
    // 基本信息：新增或选中行时可点击
    return !(isAdding.value || (selectedRow.value && selectedRow.value.id));
  } else {
    // 其他选项：必须选中行（非新增状态）才能点击
    return !(selectedRow.value && selectedRow.value.id && !isAdding.value);
  }
};
const rightComp = ref();

// 已移除本地 mock，全部走后端

const columns = [
  { prop: "shortCode", label: "快捷码", minWidth: 100, showOverflowTooltip: true },
  { prop: "tname", label: "检验组名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "spcialtyTypeName", label: "专业类型", minWidth: 120, showOverflowTooltip: true },
  { prop: "graphicFlag", label: "显示图形", width: 100 },
  { prop: "principal", label: "负责人", width: 120 },
  { prop: "status", label: "是否启用", width: 110 }
];

// 列表由 ShowTable + jyzsz_getTableList 直接驱动

// 刷新左侧列表，保存场景可保留当前选中行
const refreshTable = async (reset = false) => {
  await tableRef.value?.getList({ keyword: query.keyword }, reset);
};

// 刷新后回选当前行
const restoreSelectedRow = async (targetId) => {
  if (!targetId) return;
  await nextTick();
  const row = tableRef.value?.tableData?.find((item) => item.id == targetId);
  if (!row) return;
  selectedRow.value = row;
  tableRef.value?.elTableRef?.setCurrentRow(row);
};

const onRowClick = (row) => {
  selectedRow.value = row;
  isAdding.value = false;
  // 如果当前 tab 被禁用，切换到基本信息
  if (isTabDisabled(activeTab.value)) {
    activeTab.value = "Jbxx";
  }
};

const handleAdd = () => {
  rightComp.value?.formRef?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  selectedRow.value = null;
  isAdding.value = true;
  // 切换到基本信息 tab
  activeTab.value = "Jbxx";
};

const onChildSave = async () => {
  const targetId = selectedRow.value?.id;
  isAdding.value = false;
  await refreshTable();
  await restoreSelectedRow(targetId);
};

const addPhraseRow = () => {
  if (activeTab.value === "Xzdy") rightComp.value?.addBlankRow?.();
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前检验组？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await jyzssz_del({ ids: [selectedRow.value.id] });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable(true);
      selectedRow.value = null;
      isAdding.value = false;
    }
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  const status = enabled ? 1 : 0;
  const res = await jyzssz_changeStatus({ ids: [selectedRow.value.id], status });
  if (res?.code === 0 || res?.code === 200) {
    selectedRow.value.status = status;
    ElMessage.success("状态已更新");
    refreshTable();
  }
};

onMounted(() => refreshTable(true));
</script>

<style scoped></style>
