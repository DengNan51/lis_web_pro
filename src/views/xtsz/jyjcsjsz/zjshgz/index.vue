<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：规则列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex gap-2 items-center">
            <el-input class="w-[200px]" v-model="query.keyword" placeholder="规则组/规则名称" clearable @change="refreshTable(true)" />
            <span class="text-[rgba(0,0,0,.6)] text-[14px]">检验小组</span>
            <searchSelectVal v-model="query.sampleGroup" placeholder="请选择" clearable :httpFn="jyzsz_getTableList" :sendData="{}" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" style="width: 160px" />
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：Tabs+详情 -->
      <div class="h-full w-[42vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col">
        <el-tabs v-model="activeTab" class="px-1">
          <el-tab-pane v-for="(tab, index) in tabs" :key="index" :label="tab.label" :name="tab.name" :disabled="isTabDisabled(tab.name)" />
        </el-tabs>

        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component :is="compMap[activeTab]" ref="rightComp" :selected-id="selectedRow?.id" :selected-row="selectedRow" @save="onChildSave" />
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
import { ref, reactive, onMounted, defineAsyncComponent, nextTick } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { zjshgz_del, zjshgz_getTableList, jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";

// 右侧组件（延迟加载）
const Shgz = defineAsyncComponent(() => import("./components/Shgz.vue"));
const Shgzmx = defineAsyncComponent(() => import("./components/Shgzmx.vue"));
const Wswsh = defineAsyncComponent(() => import("./components/Wswsh.vue"));

const compMap = { Shgz, Shgzmx, Wswsh };

const query = reactive({ keyword: "", sampleGroup: null });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);

const tabs = ref([
  { label: "审核规则", name: "Shgz" },
  { label: "审核规则明细", name: "Shgzmx" }
  // { label: "微生物审核", name: "Wswsh" }
]);

const activeTab = ref("Shgz");

// 判断 tab 是否禁用
const isTabDisabled = (tabName) => {
  if (tabName === "Shgz") {
    // 审核规则：新增或选中行时可点击
    return !(isAdding.value || (selectedRow.value && selectedRow.value.id));
  } else {
    // 其他选项：必须选中行（非新增状态）才能点击
    return !(selectedRow.value && selectedRow.value.id && !isAdding.value);
  }
};
const rightComp = ref();

const columns = [
  { prop: "sampleGroupName", label: "检验小组", width: 120 },
  { prop: "ruleGroup", label: "规则组", minWidth: 120, showOverflowTooltip: true },
  { prop: "tname", label: "规则名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "resultRule", label: "规则明细", minWidth: 220, showOverflowTooltip: true },
  { prop: "status", label: "是否启用", width: 100 }
];

const getListApi = async (params) => {
  const res = await zjshgz_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: params?.keyword || query.keyword || "",
    sampleGroup: query.sampleGroup
  });
  return res;
};

const refreshTable = async (reset = false) => {
  await tableRef.value?.getList({ keyword: query.keyword, sampleGroup: query.sampleGroup }, reset);
};

const restoreSelectedRow = async (targetId) => {
  if (!targetId) return;
  await nextTick();
  const currentRow = (tableRef.value?.tableData?.value || []).find((item) => item.id == targetId);
  if (!currentRow) return;
  selectedRow.value = currentRow;
  tableRef.value?.elTableRef?.setCurrentRow(currentRow);
};
// 重置查询
const resetQuery = () => {
  query.keyword = "";
  query.sampleGroup = null;
  refreshTable(true);
};

const onRowClick = (row) => {
  // 表格刷新时可能触发一次空的 current-change，不能把当前选中和 tab 状态冲掉
  if (!row) return;
  selectedRow.value = row;
  isAdding.value = false;
  // 如果当前 tab 被禁用，切换到审核规则
  if (isTabDisabled(activeTab.value)) {
    activeTab.value = "Shgz";
  }
};

const handleAdd = () => {
  rightComp.value?.formRef?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  selectedRow.value = null;
  isAdding.value = true;
  activeTab.value = "Shgz";
};

const onChildSave = async (payload = {}) => {
  const targetId = payload?.id || selectedRow.value?.id;
  await refreshTable();
  isAdding.value = false;
  await restoreSelectedRow(targetId);
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前规则？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    await zjshgz_del({ ids: [selectedRow.value.id] });
    ElMessage.success("删除成功");
    refreshTable(true);
    selectedRow.value = null;
    isAdding.value = false;
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  selectedRow.value.enabled = enabled;
  ElMessage.success("状态已更新（Mock）");
  refreshTable();
};

onMounted(() => {
  refreshTable(true);
});
</script>

<style scoped></style>
