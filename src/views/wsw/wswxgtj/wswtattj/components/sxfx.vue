<script setup>
import { onMounted, nextTick, ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { deptOptions, projectOptions, sampleTypeOptions, statisticTypeOptions, tatSummaryApi, testGroupOptions, urgentOptions } from "@/api/server/wsw/wswxgtj/tattj.js";

const timeFieldOptions = [
  { label: "开单时间", value: "orderTime" },
  { label: "送检时间", value: "submitTime" },
  { label: "签收时间", value: "signTime" },
  { label: "报告时间", value: "reportTime" }
];

// 时效分析表格列
const columns = [
  { prop: "statisticType", label: "统计类型", minWidth: 160 },
  { prop: "within30", label: "≤30", minWidth: 120 },
  { prop: "range31To90", label: "31-90", minWidth: 120 },
  { prop: "range91To180", label: "91-180", minWidth: 120 },
  { prop: "totalCount", label: "数量", minWidth: 120 },
  { prop: "avgTime", label: "平均时间", minWidth: 140 },
  { prop: "maxTime", label: "最大时间", minWidth: 140 },
  { prop: "minTime", label: "最小时间", minWidth: 140 }
];

// 阈值配置保持独立，保存按钮先保留页面行为
const thresholdRanges = ref([
  { key: "within30", enabled: true, start: "0", end: "30" },
  { key: "range31To90", enabled: true, start: "31", end: "90" },
  { key: "range91To180", enabled: true, start: "91", end: "180" }
]);

// 初始化查询条件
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
const tableRef = ref(null);

// 查询列表入口，后续直接替换为真实接口即可
const getListApi = async () => tatSummaryApi(query.value);

// 刷新表格
const refreshTable = () => {
  nextTick(() => {
    tableRef.value?.getList?.({}, true);
  });
};

const handleSearch = () => {
  refreshTable();
};

const handleReset = () => {
  Object.assign(query.value, createEmptyForm());
  refreshTable();
};

const handleSaveThresholds = () => {
  ElMessage.success("保存成功");
};

onMounted(() => {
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
        <el-button type="primary" @click="handleSaveThresholds">保存</el-button>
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
