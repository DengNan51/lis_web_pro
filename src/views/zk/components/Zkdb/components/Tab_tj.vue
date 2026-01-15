<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 17:40:41
 * @Description: 质控对比-统计页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 顶部操作区 -->
    <div class="flex align-center flex-wrap gap-2 mb-[12px]">
      <div class="flex items-center gap-2">
        <span class="text-[14px] text-[#333]">日期</span>
        <el-date-picker v-model="dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 240px" />
        <!-- 快捷选项 选了月份 上面的日期范围就显示该月一号到该月最后一天 -->
        <el-date-picker v-model="month" type="month" format="YYYY-MM" value-format="YYYY-MM" style="width: 240px" placeholder="请选择月份" @change="handleMonthChange" />
      </div>
      <el-button type="primary" @click="handleStatistics">查询</el-button>
      <el-checkbox v-model="outOfIsCal">失控数据不参与计算</el-checkbox>
      <div class="flex-1"></div>
    </div>
    <!-- 上部表格 -->
    <div class="mb-[12px] flex-1 min-h-0 overflow-hidden">
      <ShowTable ref="topTableRef" class="h-full" :columns="topColumns" :pagination-is-show="false"  :highlight-current-row="true" :index-type="false" :get-list-api="getTopTableListApi" @handleCurrentChange="handelClickRow" />
    </div>

    <!-- 下部表格 -->
    <div class="flex-1 min-h-0 overflow-hidden">
      <ShowTable ref="bottomTableRef" class="h-full" :columns="bottomColumns" :pagination-is-show="false" :index-type="false" :get-list-api="getBottomTableListApi" />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import {
  zkdb_zkxx_getDetailByHeaderId, //质控对比---质控信息---根据headerid查详情
  zkdb_tj_getTableList, //质控对比---统计---质控对比统计
} from "@/api/server/zk/zkdb.js";
const props = defineProps({
  selectedRows: { type: Array, required: true },
  selectedRowIds: { type: Array, required: true }
});

const topTableRef = ref();
const bottomTableRef = ref();
const dateRange = ref([dayjs().subtract(3, "month").format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")]);
const statisticsDateRange = ref(["2022-10-24", "2022-11-15"]);
const outOfIsCal = ref(false);
const showOutOfControl = ref(false);

// 上部表格列配置
const topColumns = [
  { prop: "instrumentName", label: "仪器", minWidth: 120 },
  { prop: "qcMaterialName", label: "质控物", minWidth: 120 },
  { prop: "itemName", label: "项目", minWidth: 120 },
  { prop: "batchNumber", label: "批号", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 100 },
  { prop: "sdValue", label: "标准差", minWidth: 100 },
  { prop: "cvValue", label: "设定CV", minWidth: 100 }
];

// 下部表格列配置
const bottomColumns = [
  { prop: "dimension", label: "统计维度", width: 140 },
  { prop: "qcCount", label: "质控次数", minWidth: 100 },
  { prop: "within1SdCount", label: "±1SD包内", minWidth: 100 },
  { prop: "within2SdCount", label: "±2SD包内", minWidth: 100 },
  { prop: "within3SdCount", label: "±3SD包内", minWidth: 100 },
  { prop: "calculatedTargetValue", label: "计算靶值", minWidth: 100 },
  { prop: "calculatedStandardDeviation", label: "计算标准差", minWidth: 120 },
  { prop: "calculatedCv", label: "计算CV", minWidth: 100, format: (row) => row.calculatedCv ? `${(row.calculatedCv).toFixed(2)}%` : "" },
  { prop: "meanDeviationRate", label: "均值偏移率", minWidth: 100, format: (row) => row.meanDeviationRate ? `${(row.meanDeviationRate).toFixed(2)}%` : "" },
  { prop: "outOfControlCount", label: "失控次数", minWidth: 100 },
  { prop: "inControlRate", label: "在控率", minWidth: 100, format: (row) => row.inControlRate ? `${(row.inControlRate).toFixed(2)}%` : "" },
  { prop: "meanDeviationComplianceRate", label: "均值偏移达标率", minWidth: 140, format: (row) => row.meanDeviationComplianceRate ? `${(row.meanDeviationComplianceRate * 100).toFixed(2)}%` : "" }
];

const month = ref(dayjs().format("YYYY-MM"));
const handleMonthChange = (value) => {
  month.value = value;
  if (!value) return;
  dateRange.value = [dayjs(value).startOf("month").format("YYYY-MM-DD"), dayjs(value).endOf("month").format("YYYY-MM-DD")];
};
/**
 * 获取上部表格数据（从父组件传入的selectedRows）
 */
const getTopTableListApi = async (params) => {
  // 上部表格显示选中的质控物信息
   if (!props.selectedRowIds || props.selectedRowIds.length === 0) {
    return { code: 200, data: { records: [], total: 0 } };
  }
   const queryParams = {
    materialItemIds: props.selectedRowIds,
    startDate: dateRange.value?.[0] || "",
    endDate: dateRange.value?.[1] || ""
  };

  const res = await zkdb_zkxx_getDetailByHeaderId(queryParams);
  return res;
};

/**
 * 获取下部表格数据（统计数据）
 */
const getBottomTableListApi = async (params) => {
  if (!props.selectedRowIds || props.selectedRowIds.length === 0) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  const queryParams = {
    materialItemIds: props.selectedRowIds,
    startDate: dateRange.value?.[0] || "",
    endDate: dateRange.value?.[1] || "",
    matItemPeriodDetailId:topClickRow.value.matItemPeriodDetailId,
    outOfIsCal:outOfIsCal ? 1 : 0
  };

  const res = await zkdb_tj_getTableList(queryParams);
  return res;
};

/**
 * 统计按钮点击
 */
const handleStatistics = () => {
  // TODO: 调用统计上面的接口
  refreshTables();
};

const refreshTables = () => {
  topTableRef.value?.getList({}, true);
};

//上面表格的点击事件
const topClickRow = ref({})
const handelClickRow = (row) => {
  topClickRow.value = row
  if (!topClickRow.value) {
    return
  }
  bottomTableRef.value?.getList({}, true);
  console.log(row,'rwe33e4234234');
  // bottomTableRef.value?.getList({ instrument: row.instrument, qcMaterial: row.qcMaterial, item: row.item }, true);
};

watch(
  () => props.selectedRowIds,
  (newVal) => {
    if (newVal && newVal.length > 0) {
      refreshTables();
    }
  },
  { immediate: true, deep: true }
);

onMounted(() => {
  refreshTables();
});
</script>

<style scoped lang="scss"></style>
