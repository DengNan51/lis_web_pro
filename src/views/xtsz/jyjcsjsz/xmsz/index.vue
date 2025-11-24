<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：项目列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex gap-2 items-center">
            <el-input class="w-[230px]" v-model="query.keyword" placeholder="项目名称/代码/英文名/快捷码" clearable @change="refreshTable(true)" />
            <!-- 筛选：专业、全部(占位) -->
             <span>专业</span>
            <el-select v-model="query.major" placeholder="专业" class="w-[180px]" clearable @change="refreshTable(true)">
              <el-option v-for="m in majorOptions" :key="m.value" :label="m.label" :value="m.value" />
            </el-select>
            <span>项目</span>
            <el-select v-model="query.scope" placeholder="全部" class="w-[180px]" clearable @change="refreshTable(true)">
              <el-option label="全部" value="all" />
              <el-option label="启用" value="enabled" />
              <el-option label="停用" value="disabled" />
            </el-select>
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <!-- 重置 -->
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick" />
        </div>
      </div>

      <!-- 右侧：详情+Tabs -->
      <div class="h-full w-[42vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[1px] border-l-[#f2f3f5] flex flex-col">
        <el-tabs v-model="activeTab" class="px-1">
          <el-tab-pane label="基本信息" name="Jbxx" />
          <el-tab-pane label="项目参考值维护" name="Xmckzwh" />
          <el-tab-pane label="组合项目" name="Zhxm" />
          <el-tab-pane label="小组仪器分配" name="Xzyqfp" />
          <el-tab-pane label="项目对照" name="Xmdz" />
          <el-tab-pane label="TAT超时警告" name="TATcsjg" />
          <el-tab-pane label="项目短语" name="Xmdy" />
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
import { ref, reactive, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";

// 右侧组件
import Jbxx from "./components/Jbxx.vue";
import Xmckzwh from "./components/Xmckzwh.vue";
import Zhxm from "./components/Zhxm.vue";
import Xzyqfp from "./components/Xzyqfp.vue";
import Xmdz from "./components/Xmdz.vue";
import TATcsjg from "./components/TATcsjg.vue";
import Xmdy from "./components/Xmdy.vue";

const compMap = {
  Jbxx,
  Xmckzwh,
  Zhxm,
  Xzyqfp,
  Xmdz,
  TATcsjg,
  Xmdy
};

const query = reactive({ keyword: "", major: "", scope: "all" });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);
const activeTab = ref("Jbxx");
const rightComp = ref();

// mock
const USE_MOCK = true;
const majorOptions = [
  { label: "生化", value: "SH" },
  { label: "免疫", value: "MY" },
  { label: "检验", value: "JY" }
];
const MOCK_DATA = Array.from({ length: 36 }).map((_, i) => ({
  id: i + 1,
  code: `XM${String(i + 1).padStart(4, "0")}`,
  name: `项目${i + 1}`,
  enName: ["WBC", "RBC", "HGB", "PLT", "ALT", "AST"][i % 6] || `EN${i + 1}`,
  abbr: ["WBC", "RBC", "HGB", "PLT", "ALT", "AST"][i % 6] || `AB${i + 1}`,
  unit: i % 2 === 0 ? "/uL" : "mg/dL",
  resultFormat: i % 2 === 0 ? "数字" : "字符",
  precision: (i % 3) + 1,
  enabled: i % 2 === 0,
  major: i % 2 === 0 ? "SH" : "MY"
}));

const columns = [
  { prop: "code", label: "项目编码", width: 120 },
  { prop: "name", label: "项目名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "abbr", label: "快捷码", width: 100 },
  { prop: "unit", label: "单位", width: 100 },
  { prop: "resultFormat", label: "结果格式", width: 110 },
  { prop: "precision", label: "精确度", width: 100 }
];

const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || "").toLowerCase();
  const major = params?.major ?? query.major;
  const scope = params?.scope ?? query.scope;
  if (USE_MOCK) {
    let filtered = MOCK_DATA.filter((r) => !keyword || r.name.toLowerCase().includes(keyword) || r.code.toLowerCase().includes(keyword) || String(r.enName).toLowerCase().includes(keyword) || String(r.abbr).toLowerCase().includes(keyword));
    if (major) filtered = filtered.filter((r) => r.major === major);
    if (scope === "enabled") filtered = filtered.filter((r) => r.enabled);
    if (scope === "disabled") filtered = filtered.filter((r) => !r.enabled);
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20);
    const records = filtered.slice(start, start + (params?.pageSize || 20));
    return { code: 200, data: { records, total: filtered.length } };
  }
  return { code: 200, data: { records: [], total: 0 } };
};

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, major: query.major, scope: query.scope }, reset);
};

const resetQuery = () => {
  query.keyword = "";
  query.major = "";
  query.scope = "all";
  refreshTable(true);
};

const onRowClick = (row) => {
  selectedRow.value = row;
  isAdding.value = false;
};

const handleAdd = () => {
  selectedRow.value = null;
  isAdding.value = true;
  activeTab.value = "Jbxx";
};

const onChildSave = () => {
  refreshTable();
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前项目？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    ElMessage.success("删除成功（Mock）");
    refreshTable(true);
    selectedRow.value = null;
    handleAdd();
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  selectedRow.value.enabled = enabled;
  ElMessage.success("状态已更新（Mock）");
  refreshTable();
};

onMounted(() => refreshTable(true));
</script>

<style scoped></style>
