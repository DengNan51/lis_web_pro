<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 17:40:41
 * @Description: 质控对比-统计页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <!-- 顶部操作区 -->
    <div class="flex items-center gap-2 mb-[12px]">
      <span class="text-[14px] text-[#333]">日期</span>
      <el-date-picker
        v-model="dateRange"
        type="daterange"
        range-separator="-"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        format="YYYY/MM/DD"
        value-format="YYYY-MM-DD"
        style="width: 240px"
        size="small"
      />
      <el-button type="primary" @click="handleStatistics" size="small">查询</el-button>
      <el-button size="small">留存</el-button>
      <el-button size="small">打印</el-button>
      <div class="flex-1"></div>
      <el-checkbox v-model="excludeOutOfControl">失控数据不参与计算</el-checkbox>
    </div>

    <!-- 统计日期范围和按钮 -->
    <div class="flex items-center gap-2 mb-[12px]">
      <span class="text-[14px] text-[#333]">统计日期</span>
      <el-date-picker
        v-model="statisticsDateRange"
        type="daterange"
        range-separator="-"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        format="YYYY/MM/DD"
        value-format="YYYY-MM-DD"
        style="width: 240px"
        size="small"
      />
      <el-button type="primary" size="small">统计</el-button>
      <el-checkbox v-model="showOutOfControl">显示不使用质控数据</el-checkbox>
    </div>

    <!-- 上部表格 -->
    <div class="mb-[12px]">
      <ShowTable
        ref="topTableRef"
        class="h-full"
        :columns="topColumns"
        :pagination-is-show="false"
        :get-list-api="getTopTableListApi"
      />
    </div>

    <!-- 下部表格 -->
    <div class="flex-1 min-h-0">
      <ShowTable
        ref="bottomTableRef"
        class="h-full"
        :columns="bottomColumns"
        :pagination-is-show="false"
        :get-list-api="getBottomTableListApi"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  selectedRow: { type: Object, required: true }
});

const topTableRef = ref();
const bottomTableRef = ref();
const dateRange = ref([
  dayjs().subtract(3, "month").format("YYYY-MM-DD"),
  dayjs().format("YYYY-MM-DD")
]);
const statisticsDateRange = ref([
  "2022-10-24",
  "2022-11-15"
]);
const excludeOutOfControl = ref(false);
const showOutOfControl = ref(false);

// 上部表格列配置
const topColumns = [
  { prop: "instrument", label: "仪器", minWidth: 120 },
  { prop: "qcMaterial", label: "质控物", minWidth: 120 },
  { prop: "item", label: "项目", minWidth: 120 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 100 },
  { prop: "standardDeviation", label: "标准差", minWidth: 100 },
  { prop: "setCv", label: "设定CV", minWidth: 100 }
];

// 下部表格列配置
const bottomColumns = [
  { prop: "period", label: "", width: 120 },
  { prop: "qcCount", label: "质控次数", minWidth: 100 },
  { prop: "sd1", label: "±1SD包内", minWidth: 100 },
  { prop: "sd2", label: "±2SD包内", minWidth: 100 },
  { prop: "sd3", label: "±3SD包内", minWidth: 100 },
  { prop: "calculatedTargetValue", label: "计算靶值", minWidth: 100 },
  { prop: "calculatedStandardDeviation", label: "计算标准差", minWidth: 120 },
  { prop: "calculatedCv", label: "计算CV", minWidth: 100 },
  { prop: "biasValue", label: "均值偏倚", minWidth: 100 },
  { prop: "outOfControlCount", label: "失控次数", minWidth: 100 },
  { prop: "inControlRate", label: "在控率", minWidth: 100 },
  { prop: "avgBiasPercent", label: "均值偏倚%", minWidth: 120 }
];

/**
 * 获取上部表格数据（Mock）
 */
const getTopTableListApi = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          instrument: "AU5800",
          qcMaterial: "BIO-RAD",
          item: "ALT",
          batchNo: "20231001",
          targetValue: "45.2",
          standardDeviation: "2.3",
          setCv: "5.1%"
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
};

/**
 * 获取下部表格数据（Mock）
 */
const getBottomTableListApi = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          period: "本月",
          qcCount: "15",
          sd1: "13",
          sd2: "15",
          sd3: "15",
          calculatedTargetValue: "45.8",
          calculatedStandardDeviation: "2.1",
          calculatedCv: "4.6%",
          biasValue: "0.6",
          outOfControlCount: "0",
          inControlRate: "100%",
          avgBiasPercent: "1.3%"
        },
        {
          id: 2,
          period: "上月",
          qcCount: "18",
          sd1: "16",
          sd2: "18",
          sd3: "18",
          calculatedTargetValue: "44.9",
          calculatedStandardDeviation: "2.4",
          calculatedCv: "5.3%",
          biasValue: "-0.3",
          outOfControlCount: "0",
          inControlRate: "100%",
          avgBiasPercent: "-0.7%"
        },
        {
          id: 3,
          period: "近2个月",
          qcCount: "33",
          sd1: "29",
          sd2: "33",
          sd3: "33",
          calculatedTargetValue: "45.3",
          calculatedStandardDeviation: "2.3",
          calculatedCv: "5.1%",
          biasValue: "0.1",
          outOfControlCount: "0",
          inControlRate: "100%",
          avgBiasPercent: "0.2%"
        },
        {
          id: 4,
          period: "近3个月",
          qcCount: "48",
          sd1: "42",
          sd2: "48",
          sd3: "48",
          calculatedTargetValue: "45.1",
          calculatedStandardDeviation: "2.2",
          calculatedCv: "4.9%",
          biasValue: "-0.1",
          outOfControlCount: "0",
          inControlRate: "100%",
          avgBiasPercent: "-0.2%"
        },
        {
          id: 5,
          period: "累计至今天",
          qcCount: "120",
          sd1: "108",
          sd2: "120",
          sd3: "120",
          calculatedTargetValue: "45.4",
          calculatedStandardDeviation: "2.3",
          calculatedCv: "5.1%",
          biasValue: "0.2",
          outOfControlCount: "0",
          inControlRate: "100%",
          avgBiasPercent: "0.4%"
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
};

/**
 * 统计按钮点击
 */
const handleStatistics = () => {
  // TODO: 调用统计接口
  refreshTables();
};

const refreshTables = () => {
  topTableRef.value?.getList({}, true);
  bottomTableRef.value?.getList({}, true);
};

watch(
  () => props.selectedRow,
  (newVal) => {
    if (newVal && newVal.id) {
      refreshTables();
    }
  },
  { immediate: true }
);

onMounted(() => {
  refreshTables();
});
</script>

<style scoped lang="scss"></style>
