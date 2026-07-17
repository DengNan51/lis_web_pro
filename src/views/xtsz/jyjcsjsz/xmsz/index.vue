<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：项目列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex gap-2 items-center flex-wrap">
            <el-input class="w-[180px]" v-model="query.keyword" placeholder="项目名称/编码/英文名" clearable @change="refreshTable(true)" />
            <!-- 筛选：专业、全部(占位) -->
            <span class="whitespace-nowrap text-[rgba(0,0,0,.6)] text-[14px]">专业</span>
            <searchSelectVal
              v-model="query.specialtyId"
              placeholder="请选择"
              clearable
              class="!w-[180px]"
              :httpFn="zylxwh_getTableList"
              :sendData="{ status: 1 }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="[]"
              style="width: 180px"
            />
            <span class="whitespace-nowrap text-[rgba(0,0,0,.6)] text-[14px]">项目</span>
            <el-select v-model="query.itemType" placeholder="请选择" class="w-[180px]" clearable @change="refreshTable(true)">
              <el-option v-for="(item, index) in fixedDicts.ItemQueryTypeEnum" :key="index" :label="item.name" :value="item.value" />
            </el-select>
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <!-- 重置 -->
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleSyncItems">项目同步</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button> -->
            <!-- <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button> -->
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #chargeFlag="{ row }">
              <el-tag :type="row.chargeFlag === 1 ? 'success' : 'danger'" size="small">{{ row.chargeFlag === 1 ? "是" : "否" }}</el-tag>
            </template>
            <template #calFlag="{ row }">
              <el-tag :type="row.calFlag === 1 ? 'success' : 'danger'" size="small">{{ row.calFlag === 1 ? "是" : "否" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：详情+Tabs -->
      <div class="h-full w-[42vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col">
        <el-tabs v-model="activeTab" class="px-1">
          <el-tab-pane v-for="(tab, index) in tabs" :key="index" :label="tab.label" :name="tab.name" :disabled="isTabDisabled(tab.name)" />
        </el-tabs>

        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component :is="compMap[activeTab]" ref="rightComp" :key="selectedRow?.id" :selected-id="selectedRow?.id" :selected-row="selectedRow" @save="onChildSave" />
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
import { ref, reactive, onMounted, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { xmsz_del, xmsz_changeStatus, xmsz_getTableList, zylxwh_getTableList, xmsz_syncItemsInfo } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
// 右侧组件
import Jbxx from "./components/Jbxx.vue";
import Xmckzwh from "./components/Xmckzwh.vue";
import Zhxm from "./components/Zhxm.vue";
import Xzyqfp from "./components/Xzyqfp.vue";
import Xmdz from "./components/Xmdz.vue";
import TATcsjg from "./components/TATcsjg.vue";
import Xmdy from "./components/Xmdy.vue";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "ItemQueryTypeEnum" //项目类型
]);
const compMap = {
  Jbxx,
  Xmckzwh,
  Zhxm,
  Xzyqfp,
  Xmdz,
  TATcsjg,
  Xmdy
};

const query = reactive({ keyword: "", specialtyId: "", itemType: "1" });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);
const isSingleItem = computed(() => selectedRow.value?.typeFlag == 1);

const tabs = computed(() => {
  // 只有单项时才显示项目短语，单项同时显示项目参考值维护
  let tabList = [
    { label: "基本信息", name: "Jbxx" },

    { label: "组合项目", name: "Zhxm" },
    { label: "小组仪器分配", name: "Xzyqfp" }
    // { label: "TAT超时警告", name: "TATcsjg" }
  ];
  if (isSingleItem.value) {
    tabList = [
      { label: "基本信息", name: "Jbxx" },
      { label: "项目参考值维护", name: "Xmckzwh" },
      // { label: "组合项目", name: "Zhxm" },
      { label: "小组仪器分配", name: "Xzyqfp" },
      // { label: "TAT超时警告", name: "TATcsjg" },
      { label: "项目短语", name: "Xmdy" }
    ];
  }
  return tabList;
});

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

const columns = [
  { prop: "code", label: "项目编码", width: 120 },
  { prop: "typeFlag", label: "项目类型", width: 100, format: (row) => ({ 1: "单项", 2: "组合", 3: "组套" })[row.typeFlag] || "" },
  { prop: "tname", label: "项目名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "shortCode", label: "简称", width: 100 },
  { prop: "unit", label: "单位", width: 100 },
  { prop: "formatName", label: "结果格式", width: 110 },
  { prop: "itemPrecision", label: "精确度", width: 100 },
  { prop: "specialtyName", label: "专业", width: 100 },
  { prop: "testMethodName", label: "检测方法", width: 100 },
  { prop: "calFlag", label: "计算项目", width: 100 },
  { prop: "tsort", label: "显示次序", width: 100 },
  { prop: "chargeFlag", label: "是否收费", width: 100 },
  { prop: "significance", label: "临床意义", width: 100 }
];

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;
  const keyword = params?.keyword ?? query.keyword;
  const itemType = query.itemType;
  const specialtyId = query.specialtyId;
  const res = await xmsz_getTableList({ pageNum, pageSize, keyword, itemType, specialtyId });
  return res;
};

// 刷新左侧列表，保存场景可保留当前选中行
const refreshTable = async (reset = false, keepCurrentRow = false, targetId = "") => {
  await tableRef.value?.getList({ keyword: query.keyword }, reset);
  if (!keepCurrentRow || !targetId) return;
  const row = tableRef.value?.tableData?.find((item) => item.id == targetId);
  selectedRow.value = row || selectedRow.value;
  tableRef.value?.elTableRef?.setCurrentRow(row);
};

const resetQuery = () => {
  query.keyword = "";
  query.itemType = "1";
  query.specialtyId = "";
  refreshTable(true);
};

const onRowClick = (row) => {
  selectedRow.value = row;
  isAdding.value = false;
  // 如果当前 tab 被禁用，切换到基本信息
  if (isTabDisabled(activeTab.value)) {
    activeTab.value = "Jbxx";
  }
  if (tabs.value?.findIndex((item) => item.name == activeTab.value) == -1) {
    activeTab.value = "Jbxx";
  }
};

const handleAdd = () => {
  rightComp.value?.formRef?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  selectedRow.value = null;
  isAdding.value = true;
  activeTab.value = "Jbxx";
};

const onChildSave = () => {
  isAdding.value = false;
  refreshTable(false, true, selectedRow.value?.id);
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前项目？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await xmsz_del({ ids: [selectedRow.value.id] });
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
  const res = await xmsz_changeStatus({ ids: [selectedRow.value.id], status });
  if (res?.code === 0 || res?.code === 200) {
    selectedRow.value.status = status;
    ElMessage.success("状态已更新");
    refreshTable();
  }
};

// 项目同步
const handleSyncItems = async () => {
  const res = await xmsz_syncItemsInfo();
  if (res?.code == 0 || res?.code == 200) {
    ElMessage.success("项目同步成功");
    refreshTable(true);
    return;
  }
  ElMessage.error(res?.message || "项目同步失败");
};

onMounted(() => refreshTable(true));
</script>

<style scoped></style>
