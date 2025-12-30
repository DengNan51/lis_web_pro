<template>
  <div class="tj-container h-full flex flex-col overflow-hidden">
    <!-- 查询条件 -->
    <div class="flex items-center p-3 border-b border-[#e7e7e7]">
      <div class="flex items-center mr-3">
        <span class="mr-2 text-[14px] text-[#646464]">日期</span>
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          range-separator="—"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          class="w-[240px]"
        />
      </div>
      <el-button type="primary" @click="handleQuery">统计</el-button>
      <el-checkbox v-model="excludeOutOfControl" class="ml-3">失控数据不参与计算</el-checkbox>
    </div>

    <!-- 上方表格 -->
    <div class="flex-1 flex flex-col overflow-hidden min-h-0 px-3">
      <ShowTable
        ref="topTableRef"
        class="flex-1"
        :columns="topColumns"
        :highlight-current-row="true"
        :pagination-is-show="true"
        :get-list-api="getTopListApi"
        @handleCurrentChange="onTopRowClick"
      />
    </div>

    <!-- 下方表格 -->
    <div class="h-[200px] flex flex-col overflow-hidden min-h-0 px-3 pb-3">
      <ShowTable
        ref="bottomTableRef"
        class="flex-1"
        :columns="bottomColumns"
        :highlight-current-row="false"
        :pagination-is-show="false"
        :index-type="false"
        :get-list-api="getBottomListApi"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from "vue";
import ShowTable from "@/components/showTable/index.vue";

// 日期范围（默认当前月往前推两个月）
const getDefaultDateRange = () => {
  const now = new Date();
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0); // 当前月最后一天
  const startDate = new Date(now.getFullYear(), now.getMonth() - 2, 1); // 往前推两个月的第一天
  
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  
  return [formatDate(startDate), formatDate(endDate)];
};

const dateRange = ref(getDefaultDateRange());
const excludeOutOfControl = ref(true);

// 表格引用
const topTableRef = ref();
const bottomTableRef = ref();

// 选中的上方表格行
const selectedTopRow = ref(null);

// 上方表格列配置
const topColumns = ref([
  { prop: "instrument", label: "仪器", minWidth: 100 },
  { prop: "qcMaterial", label: "质控物", minWidth: 100 },
  { prop: "project", label: "项目", minWidth: 100 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 100 },
  { prop: "sd", label: "标准差", minWidth: 100 },
  { prop: "setCv", label: "设定CV", minWidth: 100 }
]);

// 下方表格列配置
const bottomColumns = ref([
  { prop: "period", label: "", minWidth: 80 },
  { prop: "qcCount", label: "质控次数", minWidth: 80 },
  { prop: "within1SD", label: "±1SD以内", minWidth: 80 },
  { prop: "within2SD", label: "±2SD以内", minWidth: 80 },
  { prop: "within3SD", label: "±3SD以内", minWidth: 80 },
  { prop: "calcTargetValue", label: "计算靶值", minWidth: 80 },
  { prop: "calcSd", label: "计算标准差", minWidth: 90 },
  { prop: "calcCv", label: "计算CV", minWidth: 80 },
  { prop: "avgBias", label: "均值偏移", minWidth: 80 },
  { prop: "outOfControlCount", label: "失控次数", minWidth: 80 },
  { prop: "inControlRate", label: "在控率", minWidth: 80 },
  { prop: "passRate", label: "达标率", minWidth: 80 },
  { prop: "biasPass", label: "偏移是否达标", minWidth: 100 }
]);

// 获取上方表格数据API
const getTopListApi = async (params) => {
  return {
    code: 200,
    data: {
      records: [
        { id: 1, instrument: "1", qcMaterial: "质控物1", project: "", batchNo: "20250801", targetValue: "", sd: "", setCv: "" },
        { id: 2, instrument: "2", qcMaterial: "质控物2", project: "", batchNo: "20250801", targetValue: "", sd: "", setCv: "" },
        { id: 3, instrument: "3", qcMaterial: "质控物3", project: "", batchNo: "20250801", targetValue: "", sd: "", setCv: "" }
      ],
      total: 3
    }
  };
};

// 获取下方表格数据API
const getBottomListApi = async (params) => {
  // 模拟根据选中行返回数据
  return {
    code: 200,
    data: {
      records: [
        { period: "本月", qcCount: "20", within1SD: "15", within2SD: "18", within3SD: "19", calcTargetValue: "5.12", calcSd: "0.25", calcCv: "4.9", avgBias: "0.02", outOfControlCount: "1", inControlRate: "95%", passRate: "90%", biasPass: "是" },
        { period: "上月", qcCount: "22", within1SD: "16", within2SD: "20", within3SD: "21", calcTargetValue: "5.10", calcSd: "0.24", calcCv: "4.7", avgBias: "0.01", outOfControlCount: "1", inControlRate: "96%", passRate: "91%", biasPass: "是" },
        { period: "近2个月", qcCount: "42", within1SD: "31", within2SD: "38", within3SD: "40", calcTargetValue: "5.11", calcSd: "0.245", calcCv: "4.8", avgBias: "0.015", outOfControlCount: "2", inControlRate: "95%", passRate: "90%", biasPass: "是" },
        { period: "近3个月", qcCount: "65", within1SD: "48", within2SD: "58", within3SD: "62", calcTargetValue: "5.11", calcSd: "0.25", calcCv: "4.9", avgBias: "0.02", outOfControlCount: "3", inControlRate: "95%", passRate: "90%", biasPass: "是" },
        { period: "累计到本月", qcCount: "200", within1SD: "150", within2SD: "180", within3SD: "190", calcTargetValue: "5.12", calcSd: "0.26", calcCv: "5.1", avgBias: "0.03", outOfControlCount: "10", inControlRate: "95%", passRate: "90%", biasPass: "是" }
      ],
      total: 5
    }
  };
};

// 上方表格行点击事件
const onTopRowClick = (row) => {
  selectedTopRow.value = row;
  refreshBottomTable();
};

// 查询
const handleQuery = () => {
  refreshTopTable(true);
};

// 刷新上方表格
const refreshTopTable = (reset = false) => {
  topTableRef.value?.getList({}, reset);
};

// 刷新下方表格
const refreshBottomTable = (reset = false) => {
  bottomTableRef.value?.getList({}, reset);
};

// 默认选中上方表格第一行
const selectFirstRow = async () => {
  await nextTick();
  const tableData = topTableRef.value?.tableData;
  if (tableData && tableData.length > 0) {
    selectedTopRow.value = tableData[0];
    // 设置表格高亮
    topTableRef.value?.elTableRef?.setCurrentRow(tableData[0]);
    // 刷新下方表格
    refreshBottomTable();
  }
};

onMounted(async () => {
  await refreshTopTable();
  // 等待数据加载完成后选中第一行
  setTimeout(() => {
    selectFirstRow();
  }, 300);
});
</script>

<style lang="scss" scoped>
.tj-container {
  // 下方表格第一列（期间列）样式
  :deep(.el-table) {
    .el-table__row td:first-child {
      color: #409eff;
      font-weight: 500;
    }
  }
}
</style>