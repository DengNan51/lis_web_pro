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
    <div class="flex-1 flex flex-col overflow-hidden min-h-0 px-3 pb-3">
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
import { ref, onMounted, nextTick, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import {
  getStatsBatchList, //统计-质控物批次列表(统计上面的表格)
  getStatsData, //统计-统计数据（统计下面的表格）
} from "@/api/server/zk/yzk_dnd.js";

// 接收父组件传递的数据
const props = defineProps({
  selectedItem: {
    type: Object,
    default: null
  }
});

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
  { prop: "instrumentName", label: "仪器", minWidth: 120 },
  { prop: "qcName", label: "质控物", minWidth: 120 },
  { prop: "itemName", label: "项目", minWidth: 100 },
  { prop: "batchName", label: "批号", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 100 },
  { prop: "stdDev", label: "标准差", minWidth: 100 },
  { prop: "cvValue", label: "设定CV", minWidth: 100 }
]);

// 下方表格列配置
const bottomColumns = ref([
  { prop: "dimension", label: "", minWidth: 80 },
  { prop: "qcCount", label: "质控次数", minWidth: 80 },
  { prop: "within1SdCount", label: "±1SD以内", minWidth: 80 },
  { prop: "within2SdCount", label: "±2SD以内", minWidth: 80 },
  { prop: "within3SdCount", label: "±3SD以内", minWidth: 80 },
  { prop: "calculatedTargetValue", label: "计算靶值", minWidth: 80 },
  { prop: "calculatedStandardDeviation", label: "计算标准差", minWidth: 90 },
  { prop: "calculatedCv", label: "计算CV", minWidth: 80 },
  { prop: "meanDeviationRate", label: "均值偏移", minWidth: 80 },
  { prop: "outOfControlCount", label: "失控次数", minWidth: 80 },
  { prop: "inControlRate", label: "在控率", minWidth: 80 },
  { prop: "meanDeviationComplianceRate", label: "均值偏移达标率", minWidth: 110 }
]);

// mock数据 - 上方表格
const getMockTopData = () => {
  return {
    code: 200,
    data: {
      records: [
        { batchId: 1, qcName: "质控物1", itemName: "项目1", batchName: "20250801", targetValue: 5.12, stdDev: 0.25, cvValue: 4.9 },
        { batchId: 2, qcName: "质控物2", itemName: "项目2", batchName: "20250802", targetValue: 5.10, stdDev: 0.24, cvValue: 4.7 },
        { batchId: 3, qcName: "质控物3", itemName: "项目3", batchName: "20250803", targetValue: 5.11, stdDev: 0.26, cvValue: 5.0 }
      ],
      total: 3
    }
  };
};

// mock数据 - 下方表格
const getMockBottomData = () => {
  return {
    code: 200,
    data: {
      records: [
        { dimension: "本月", qcCount: 20, within1SdCount: 15, within2SdCount: 18, within3SdCount: 19, calculatedTargetValue: 5.12, calculatedStandardDeviation: 0.25, calculatedCv: 4.9, meanDeviationRate: 0.02, outOfControlCount: 1, inControlRate: 95, meanDeviationComplianceRate: 90 },
        { dimension: "上月", qcCount: 22, within1SdCount: 16, within2SdCount: 20, within3SdCount: 21, calculatedTargetValue: 5.10, calculatedStandardDeviation: 0.24, calculatedCv: 4.7, meanDeviationRate: 0.01, outOfControlCount: 1, inControlRate: 96, meanDeviationComplianceRate: 91 },
        { dimension: "近2个月", qcCount: 42, within1SdCount: 31, within2SdCount: 38, within3SdCount: 40, calculatedTargetValue: 5.11, calculatedStandardDeviation: 0.245, calculatedCv: 4.8, meanDeviationRate: 0.015, outOfControlCount: 2, inControlRate: 95, meanDeviationComplianceRate: 90 },
        { dimension: "选择日期范围", qcCount: 65, within1SdCount: 48, within2SdCount: 58, within3SdCount: 62, calculatedTargetValue: 5.11, calculatedStandardDeviation: 0.25, calculatedCv: 4.9, meanDeviationRate: 0.02, outOfControlCount: 3, inControlRate: 95, meanDeviationComplianceRate: 90 }
      ],
      total: 4
    }
  };
};

// 获取上方表格数据API
const getTopListApi = async (params) => {
  console.log(props.selectedItem,'props.selectedItem');
  // 如果没有选中项目，返回空数据
  if (!props.selectedItem) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
  
  try {
    const requestParams = {
      startTime: dateRange.value?.[0] || '',
      endTime: dateRange.value?.[1] || '',
      instrumentId: props.selectedItem.instrumentId,
      itemId: props.selectedItem.itemId
    };
    const res = await getStatsBatchList(requestParams);
    if (res.code === 200 && res.data) {
      return {
        code: 200,
        data: {
          records: Array.isArray(res.data) ? res.data : [],
          total: res.data.length
        }
      };
    }
    // 接口无数据时使用mock数据
    return getMockTopData();
  } catch (error) {
    console.error('获取统计批次列表失败:', error);
    // 接口失败时使用mock数据
    return getMockTopData();
  }
};

// 获取下方表格数据API
const getBottomListApi = async (params) => {
  // 如果没有选中上方表格行或没有选中项目，返回空数据
  if (!selectedTopRow.value || !props.selectedItem) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
  
  try {
    const requestParams = {
      instrumentId: props.selectedItem.instrumentId,
      itemId: props.selectedItem.itemId,
      startTime: dateRange.value?.[0] || '',
      endTime: dateRange.value?.[1] || '',
      outOfControlDateFlag: excludeOutOfControl.value ? 1 : 0,
      batchId: selectedTopRow.value.batchId,
      periodDetailId: selectedTopRow.value.periodDetailId,
    };
    const res = await getStatsData(requestParams);
    if (res.code === 200 && res.data) {
      return {
        code: 200,
        data: {
          records: Array.isArray(res.data) ? res.data : [],
          total: Array.isArray(res.data) ? res.data.length : 0
        }
      };
    }
    // 接口无数据时使用mock数据
    return getMockBottomData();
  } catch (error) {
    console.error('获取统计数据失败:', error);
    // 接口失败时使用mock数据
    return getMockBottomData();
  }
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

// 监听失控数据不参与计算变化，重新查询下方表格
watch(() => excludeOutOfControl.value, () => {
  if (selectedTopRow.value) {
    refreshBottomTable();
  }
});

// 监听selectedItem变化，重新查询上方表格
watch(() => props.selectedItem, (newVal) => {
  if (newVal) {
    refreshTopTable(true);
    setTimeout(() => {
      selectFirstRow();
    }, 500);
  }
});

onMounted(async () => {
  await refreshTopTable();
  // 等待数据加载完成后选中第一行
  setTimeout(() => {
    selectFirstRow();
  }, 500);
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