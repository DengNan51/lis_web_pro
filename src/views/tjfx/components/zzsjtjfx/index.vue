<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import SummaryCards from "./components/SummaryCards.vue";
import TurnaroundTrendChart from "./components/TurnaroundTrendChart.vue";
import {
  createCurrentMonthDateRange,
  dimensionOptions,
  groupOptions,
  projectOptions,
  queryTurnaroundOverview,
  queryTurnaroundReport,
  queryTurnaroundTrend,
  specialtyTypeOptions,
  statisticTypeOptions,
  visitTypeOptions
} from "./mock.js";

const reportColumns = [
  { prop: "statisticType", label: "统计类型", minWidth: 120 },
  { prop: "visitType", label: "就诊类型", minWidth: 120 },
  { prop: "projectName", label: "项目名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "sampleTotal", label: "样本总数", minWidth: 120 },
  { prop: "preMedian", label: "检验前中位数(min)", minWidth: 170 },
  { prop: "preP90", label: "检验前第90百分位(min)", minWidth: 190 },
  { prop: "labMedian", label: "实验室内中位数(min)", minWidth: 180 },
  { prop: "labP90", label: "实验室内第90百分位(min)", minWidth: 210 },
  { prop: "totalMedian", label: "总周转中位数(min)", minWidth: 170 },
  { prop: "totalP90", label: "总周转第90百分位(min)", minWidth: 190 }
];

const createDefaultQuery = () => ({
  date: createCurrentMonthDateRange(),
  statisticType: "专业",
  specialtyType: "生化",
  groupName: "小组1",
  projectName: "全部",
  visitType: "门诊",
  dimension: "day"
});

const query = reactive(createDefaultQuery());
const overviewCards = ref([]);
const reportRows = ref([]);
const reportTotal = ref(0);
const reportPage = reactive({
  currentPage: 1,
  pageSize: 10
});
const trendData = ref({
  unit: "分钟(min)",
  xAxisData: [],
  series: []
});

const reportTableStyle = () => ({
  background: "#f3f3f3",
  color: "rgba(0, 0, 0, 0.9)",
  fontWeight: 600
});

const activeQuery = computed(() => ({
  date: query.date,
  statisticType: query.statisticType,
  specialtyType: query.specialtyType,
  groupName: query.groupName,
  projectName: query.projectName,
  visitType: query.visitType
}));

const loadData = () => {
  overviewCards.value = queryTurnaroundOverview(activeQuery.value).data.cards;
  const reportResult = queryTurnaroundReport({
    ...activeQuery.value,
    pageNum: reportPage.currentPage,
    pageSize: reportPage.pageSize
  }).data;
  reportRows.value = reportResult.records;
  reportTotal.value = reportResult.total;
  trendData.value = queryTurnaroundTrend({
    ...activeQuery.value,
    dimension: query.dimension
  }).data;
};

const handleSearch = () => {
  reportPage.currentPage = 1;
  loadData();
};

const handleReset = () => {
  Object.assign(query, createDefaultQuery());
  reportPage.currentPage = 1;
  loadData();
};

const handleReportPageChange = ({ page, size }) => {
  reportPage.currentPage = page;
  reportPage.pageSize = size;
  loadData();
};

const handleExport = () => {
  ElMessage.success("导出成功");
};

onMounted(loadData);
</script>

<template>
  <div class="turnaround-page">
    <div class="turnaround-filter">
      <div class="filter-field filter-field-date">
        <span class="filter-label">时间</span>
        <el-date-picker
          v-model="query.date"
          type="daterange"
          range-separator="~"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          class="filter-date"
        />
      </div>

      <div class="filter-field">
        <span class="filter-label filter-label-fixed">统计类型</span>
        <el-select v-model="query.statisticType" class="filter-select">
          <el-option v-for="item in statisticTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>

      <div class="filter-field">
        <span class="filter-label">专业类型</span>
        <el-select v-model="query.specialtyType" class="filter-select">
          <el-option v-for="item in specialtyTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>

      <div class="filter-field">
        <span class="filter-label">小组</span>
        <el-select v-model="query.groupName" class="filter-select">
          <el-option v-for="item in groupOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>

      <div class="filter-field">
        <span class="filter-label">项目</span>
        <el-select v-model="query.projectName" class="filter-select">
          <el-option v-for="item in projectOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>

      <div class="filter-field">
        <span class="filter-label">就诊类型</span>
        <el-select v-model="query.visitType" class="filter-select">
          <el-option v-for="item in visitTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>

      <div class="filter-actions">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <div class="turnaround-content">
      <SummaryCards :cards="overviewCards" />

      <section class="turnaround-section">
        <div class="section-head">
          <h3>周转时间统计报表</h3>
          <el-button @click="handleExport">导出EXCEL</el-button>
        </div>
        <div class="report-table">
          <ShowTable
            class="w-full h-full"
            :columns="reportColumns"
            :data="reportRows"
            :pagination-is-show="false"
            :index-type="false"
            :header-cell-style="reportTableStyle"
            empty-description="暂无周转时间统计数据"
          />
        </div>
        <Pagination
          class="report-pagination"
          layout="total, sizes, prev, pager, next, jumper"
          :page="reportPage.currentPage"
          :size="reportPage.pageSize"
          :total="reportTotal"
          @on-change="handleReportPageChange"
        />
      </section>

      <section class="turnaround-section turnaround-chart-section">
        <div class="section-head section-head-chart">
          <h3>项目TAT趋势图</h3>
          <div class="chart-dimension">
            <span class="filter-label filter-label-fixed">图形维度</span>
            <el-select v-model="query.dimension" class="chart-select" @change="loadData">
              <el-option v-for="item in dimensionOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </div>
        </div>
        <TurnaroundTrendChart :chart-data="trendData" />
      </section>
    </div>
  </div>
</template>

<style scoped lang="scss">
.turnaround-page {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: auto;
  color: rgba(0, 0, 0, 0.9);
  background: #ffffff;
}

.turnaround-filter {
  display: flex;
  flex: 0 0 auto;
  gap: 12px;
  align-items: center;
  min-width: 1280px;
  padding: 12px;
  background: #f9fafb;
  border-bottom: 1px solid #e7e7e7;
}

.filter-field {
  display: flex;
  flex: 1 1 0;
  align-items: center;
  gap: 8px;
  min-width: 150px;
}

.filter-field-date {
  flex: 0 0 250px;
}

.filter-label {
  flex: 0 0 auto;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
  text-align: right;
  white-space: nowrap;
}

.filter-label-fixed {
  width: 56px;
}

.filter-date,
.filter-select {
  width: 100%;
}

.filter-actions {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: 8px;
}

.turnaround-content {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 16px;
  min-width: 1280px;
  min-height: 0;
  padding: 16px;
  box-sizing: border-box;
}

.turnaround-section {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 32px;
}

.section-head h3 {
  margin: 0;
  color: rgba(0, 0, 0, 0.9);
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.report-table {
  height: 440px;
  min-height: 0;
}

.report-pagination {
  margin-top: 4px;
}

.turnaround-chart-section {
  flex: 1 1 220px;
  gap: 12px;
  min-height: 220px;
}

.section-head-chart {
  justify-content: flex-start;
  gap: 40px;
}

.chart-dimension {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chart-select {
  width: 209px;
}

:deep(.el-input__wrapper) {
  border-radius: 3px;
  box-shadow: 0 0 0 1px #dcdcdc inset;
}

:deep(.el-date-editor.el-input__wrapper) {
  width: 100%;
}

:deep(.el-button) {
  height: 32px;
  padding: 7px 16px;
  border-radius: 4px;
  font-size: 14px;
}
</style>
