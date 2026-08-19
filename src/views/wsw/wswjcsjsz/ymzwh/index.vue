<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：药敏组列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center justify-between gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="isAdding || !selectedRow || !selectedRow.id">删除</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.status === 1">启用</el-button> -->
            <!-- <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.status === 0">停用</el-button> -->
          </div>
          <div class="flex gap-2 items-center">
            <el-input class="w-[200px]" v-model="query.keyword" placeholder="药敏组名称/简称/简码" clearable @change="refreshTable(true)" @keyup.enter="refreshTable(true)" />
            <!-- <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button plain @click="resetQuery">重置</el-button> -->
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? "是" : "否" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：组详情 -->
      <div class="h-full w-[65vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col min-h-0">
        <el-tabs v-model="activeTab" class="px-1">
          <el-tab-pane v-for="(tab, index) in tabs" :key="index" :label="tab.label" :name="tab.name" :disabled="isTabDisabled(tab.name)" />
        </el-tabs>
        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component :is="compMap[activeTab]" :key="rightCompKey" :selectedId="selectedRow.id" :left-table-item="selectedRow" @save="refreshTable" />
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
import { ref, reactive, defineAsyncComponent, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { Plus } from "@element-plus/icons-vue";
import { ymgzwh_del, ymgzwh_changeStatus, ymgzwh_getTableList } from "@/api/server/wsw/wswjcsz/wswjcsz";
// 右侧组件
const compMap = {
  Jbxx: defineAsyncComponent(() => import("./components/Jbxx.vue")),
  Ckfw: defineAsyncComponent(() => import("./components/Ckfw.vue"))
};

const query = reactive({ keyword: "" });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);

const tabs = ref([
  { label: "基本信息", name: "Jbxx" },
  { label: "参考范围", name: "Ckfw" }
]);

const activeTab = ref("Jbxx");

// 记录切换时强制重建右侧组件，避免 Ckfw 复用旧实例后界面串线
const rightCompKey = computed(() => {
  return `${activeTab.value}-${isAdding.value ? "add" : selectedRow.value?.id || "empty"}`;
});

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

const columns = [
  { prop: "tname", label: "药敏组名称", minWidth: 160, showOverflowTooltip: true },
  { prop: "nameShort", label: "简码", width: 100 },
  { prop: "shortCode", label: "简称", width: 100 },
  { prop: "code", label: "编码", width: 120 },
  { prop: "status", label: "是否启用", width: 100 },
  { prop: "tsort", label: "显示顺序", width: 100 }
];

const getListApi = async (params) => {
  const res = await ymgzwh_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: params?.pageNum || 20,
    keyword: params?.keyword || query.keyword || ""
  });
  return res;
};

const refreshTable = (reset = false) => {
  selectedRow.value = null;
  isAdding.value = false;
  tableRef.value?.getList({ keyword: query.keyword }, reset);
};

const resetQuery = () => {
  query.keyword = "";
  refreshTable(true);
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
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  selectedRow.value = { id: null, tname: "", nameShort: "", shortCode: "", code: "", tsort: null, remark: "", status: 1 };
  isAdding.value = true;
  activeTab.value = "Jbxx";
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前药敏组？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await ymgzwh_del({ ids: [selectedRow.value.id] });
    if (res?.code == 0 || res?.code == 200) {
      ElMessage.success("删除成功");
      selectedRow.value = null;
      isAdding.value = false;
      activeTab.value = "Jbxx"; // 切换到基本信息
      refreshTable(true);
    }
  } catch (e) {
    if (e !== "cancel") {
      console.error("删除失败", e);
    }
  }
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  const res = await ymgzwh_changeStatus({
    ids: [selectedRow.value.id],
    status: enabled ? 1 : 0
  });
  if (res.code === 0) {
    ElMessage.success("状态已更新");
    selectedRow.value.status = enabled ? 1 : 0;
    refreshTable();
  }
};
onMounted(() => {
  refreshTable(true);
});
</script>

<style scoped></style>
