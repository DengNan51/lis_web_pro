<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { deptOptions, projectOptions, queryTatSummary, sampleTypeOptions, statisticTypeOptions, testGroupOptions, urgentOptions } from "../mock.js";

const timeFieldOptions = [
  { label: "开单时间", value: "orderTime" },
  { label: "送检时间", value: "submitTime" },
  { label: "签收时间", value: "signTime" },
  { label: "报告时间", value: "reportTime" }
];

const thresholdColumnMap = {
  within30: { prop: "within30", minWidth: 120 },
  range31To90: { prop: "range31To90", minWidth: 120 },
  range91To180: { prop: "range91To180", minWidth: 120 }
};

const baseColumns = [
  { prop: "statisticType", label: "统计类型", minWidth: 160 },
  { prop: "totalCount", label: "数量", minWidth: 120 },
  { prop: "avgTime", label: "平均时间", minWidth: 140 },
  { prop: "maxTime", label: "最大时间", minWidth: 140 },
  { prop: "minTime", label: "最小时间", minWidth: 140 }
];

// 创建默认时效分析时间段
const createDefaultThresholdRanges = () => [
  { key: "within30", enabled: true, start: "0", end: "30" },
  { key: "range31To90", enabled: true, start: "31", end: "90" },
  { key: "range91To180", enabled: true, start: "91", end: "180" }
];

const createEmptyForm = () => ({
  startField: "orderTime",
  endField: "submitTime",
  date: ["2022-10-24", "2022-11-15"],
  testGroupName: "",
  sampleTypeName: "",
  deptName: "",
  projectName: "",
  statisticType: "group",
  urgentOnly: "no"
});

const query = ref(createEmptyForm());
const thresholdRanges = ref(createDefaultThresholdRanges());
const searchQuery = ref(createEmptyForm());
const appliedThresholdRanges = ref([]);
const tableRef = ref(null);

// 组装查询时生效的时间段参数
const getEnabledThresholdRanges = () =>
  thresholdRanges.value
    .filter((item) => item.enabled)
    .map((item) => ({
      key: item.key,
      start: item.start,
      end: item.end
    }));

// 生成时效分析列标题，和查询生效的时间段保持一致
const getThresholdLabel = (item) => {
  if (!item.start && item.end) return `≤${item.end}`;
  if (item.start && !item.end) return `≥${item.start}`;
  if (!item.start && !item.end) return "";
  return `${item.start}-${item.end}`;
};

// 表格列跟随查询时生效的时间段动态显示
const columns = computed(() => {
  const thresholdColumns = appliedThresholdRanges.value
    .map((item) => {
      const column = thresholdColumnMap[item.key];
      if (!column) return null;
      return {
        ...column,
        label: getThresholdLabel(item)
      };
    })
    .filter((item) => item);
  return [baseColumns[0], ...thresholdColumns, ...baseColumns.slice(1)];
});

const getListApi = async () =>
  queryTatSummary({
    ...searchQuery.value,
    thresholdRanges: appliedThresholdRanges.value
  });

const refreshTable = () => {
  nextTick(() => {
    tableRef.value?.getList?.({}, true);
  });
};

const handleSearch = () => {
  searchQuery.value = { ...query.value };
  appliedThresholdRanges.value = getEnabledThresholdRanges();
  refreshTable();
};

const handleReset = () => {
  query.value = createEmptyForm();
  thresholdRanges.value = createDefaultThresholdRanges();
  searchQuery.value = { ...query.value };
  appliedThresholdRanges.value = getEnabledThresholdRanges();
  refreshTable();
};

onMounted(() => {
  searchQuery.value = { ...query.value };
  appliedThresholdRanges.value = getEnabledThresholdRanges();
  refreshTable();
});
</script>

<template>
  <div class="w-full h-full flex flex-col overflow-hidden">
    <div class="tat-threshold-bar">
      <span class="tat-threshold-title">时效分析时间段</span>
      <div class="tat-threshold-list">
        <div v-for="item in thresholdRanges" :key="item.key" class="tat-threshold-item">
          <el-checkbox v-model="item.enabled">时间段</el-checkbox>
          <el-input v-model="item.start" class="tat-threshold-start" />
          <span class="tat-threshold-separator" />
          <el-input v-model="item.end" class="tat-threshold-end">
            <template #append>分钟</template>
          </el-input>
        </div>
      </div>
    </div>

    <div class="tat-filter">
      <div class="tat-filter-row">
        <div class="tat-field tat-field-period">
          <el-select v-model="query.startField" placeholder="开单时间" class="tat-select">
            <el-option v-for="item in timeFieldOptions" :key="`start-${item.value}`" :label="item.label" :value="item.value" />
          </el-select>
          <span class="tat-field-separator" />
          <el-select v-model="query.endField" placeholder="送检时间" class="tat-select">
            <el-option v-for="item in timeFieldOptions" :key="`end-${item.value}`" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field tat-field-fixed">
          <span class="tat-label tat-label-wide">时间</span>
          <el-date-picker
            v-model="query.date"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY/MM/DD"
            value-format="YYYY-MM-DD"
            class="tat-date-picker"
          />
        </div>

        <div class="tat-field tat-field-fluid">
          <span class="tat-label">检验小组</span>
          <el-select v-model="query.testGroupName" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="item in testGroupOptions" :key="item.value || 'all-group'" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field tat-field-fluid tat-field-right">
          <span class="tat-label">样本类型</span>
          <el-select v-model="query.sampleTypeName" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="item in sampleTypeOptions" :key="item.value || 'all-sample-type'" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field tat-field-fluid">
          <span class="tat-label">科室</span>
          <el-select v-model="query.deptName" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="item in deptOptions" :key="item.value || 'all-dept'" :label="item.label" :value="item.value" />
          </el-select>
        </div>
      </div>

      <div class="tat-filter-row">
        <div class="tat-field tat-field-short">
          <span class="tat-label">项目</span>
          <el-select v-model="query.projectName" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="item in projectOptions" :key="item.value || 'all-project'" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field tat-field-medium">
          <span class="tat-label">统计类型</span>
          <el-select v-model="query.statisticType" placeholder="小组" class="tat-select">
            <el-option v-for="item in statisticTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field tat-field-fixed">
          <span class="tat-label">仅统计急诊标本</span>
          <el-select v-model="query.urgentOnly" placeholder="否" class="tat-select">
            <el-option v-for="item in urgentOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-actions">
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
        </div>
      </div>
    </div>

    <div class="tat-table-wrap flex-1 min-h-0">
      <ShowTable
        ref="tableRef"
        class="w-full h-full"
        :columns="columns"
        :pagination-is-show="false"
        :index-type="false"
        :get-list-api="getListApi"
        :is-loading="true"
        empty-description="暂无TAT统计数据"
      />
    </div>
  </div>
</template>

<style scoped>
.tat-threshold-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  min-height: 56px;
  background: #ffffff;
}

.tat-threshold-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.9);
  white-space: nowrap;
}

.tat-threshold-list {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.tat-threshold-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.tat-threshold-start {
  width: 70px;
}

.tat-threshold-end {
  width: 131px;
}

.tat-threshold-separator,
.tat-field-separator {
  width: 30px;
  height: 1px;
  background: rgba(0, 0, 0, 0.4);
}

.tat-filter {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  background: #f9fafb;
  border-top: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
}

.tat-filter-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.tat-field {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.tat-field-period {
  width: 508px;
}

.tat-field-fixed {
  width: 318px;
}

.tat-field-fluid {
  flex: 1 1 220px;
}

.tat-field-right {
  justify-content: flex-end;
}

.tat-field-short {
  width: 220px;
}

.tat-field-medium {
  width: 272px;
}

.tat-label {
  font-size: 14px;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.9);
  white-space: nowrap;
}

.tat-label-wide {
  width: 98px;
  text-align: right;
}

.tat-select,
.tat-date-picker {
  flex: 1;
  min-width: 0;
}

.tat-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tat-table-wrap {
  padding: 12px;
  background: #ffffff;
  box-sizing: border-box;
}
</style>
