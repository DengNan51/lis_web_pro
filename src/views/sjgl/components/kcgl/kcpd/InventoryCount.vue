<script setup>
import { computed, nextTick, onMounted, ref } from "vue";
import { Plus } from "@element-plus/icons-vue";
import clipboardList from "@/assets/svgicon/inventory/clipboard-list.svg";
import badgeCheck from "@/assets/svgicon/inventory/badge-check.svg";
import listFilter from "@/assets/svgicon/inventory/list-filter.svg";
import triangleAlert from "@/assets/svgicon/inventory/triangle-alert.svg";
import timer from "@/assets/svgicon/inventory/timer.svg";
import ShowTable from "@/components/showTable/index.vue";
import CountCreateDialog from "./CountCreateDialog.vue";
import CountReportDialog from "./CountReportDialog.vue";
import CountReviewDialog from "./CountReviewDialog.vue";
import CountExecution from "./CountExecution.vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { countPage, countStatistics, countInvalidate } from "@/api/server/sjgl/reagentInventory";

const query = ref({ keyword: "", operator: "", date: [], result: "" });
const statistics = ref();
const total = ref(0);
const createRef = ref();
const reportRef = ref();
const reviewRef = ref();
const tableRef = ref();
const currentOrder = ref({});
const executing = ref(false);
// 指标直接使用后端统计值。
const summary = computed(() => statistics.value ? [
  { label: "本月盘点", value: `${statistics.value.currentMonthCount}次`, icon: clipboardList, color: "#3266e3", theme: "blue" },
  { label: "账物相符率", value: `${statistics.value.matchRate || 0}%`, icon: badgeCheck, color: "#36a375", theme: "green" },
  { label: "待审核差异", value: `${statistics.value.pendingDifferenceCount}项`, icon: listFilter, color: "#e89532", theme: "orange" },
  { label: "近效期/过期预警", value: `${statistics.value.warningStockCount}项`, icon: triangleAlert, color: "#e45b67", theme: "red" },
  { label: "平均盘点耗时", value: `${statistics.value.avgDurationMinutes || 0}分钟`, icon: timer, color: "#3266e3", theme: "blue" }
] : []);
const progressWidths = ref({ quantity: 0, percentage: 0 });
// 进度列保留 120px 进度条、间距及单元格内边距，其余宽度由实际文字决定。
const columns = computed(() => [
  { prop: "countNo", label: "盘点单号", minWidth: 160 },
  { prop: "countTypeName", label: "类型", width: 100 },
  { prop: "warehouseNames", label: "盘点范围", minWidth: 190 },
  { prop: "createByName", label: "创建人", width: 80 },
  { prop: "createTime", label: "创建时间", minWidth: 155 },
  { prop: "progress", label: "进度", minWidth: 160 + progressWidths.value.quantity + progressWidths.value.percentage },
  { prop: "difference", label: "差异", minWidth: 155 },
  { prop: "status", label: "状态", width: 100 },
  { prop: "operation", label: "操作", width: 210, fixed: "right" }
]);
// 打开当前盘点单执行页。
const openExecution = (row) => {
  currentOrder.value = row;
  executing.value = true;
};

// 分页时始终带上当前筛选，避免翻页丢失条件。
const getListApi = async (params) => {
  const res = await countPage({ pageNum: params.pageNum, pageSize: params.pageSize, keyword: query.value.keyword, startDate: query.value.date?.[0], endDate: query.value.date?.[1] });
  if (res.code != 200) return res;
  total.value = res.data.total;
  const records = res.data.records;
  // 使用表格实际字体测量当前页文字，各行共享最大宽度，避免长数字截断或错位。
  const measure = document.createElement("span");
  measure.style.cssText = "position: absolute; visibility: hidden; white-space: nowrap; font-size: 12px; font-variant-numeric: tabular-nums;";
  tableRef.value.$el.appendChild(measure);
  let quantity = 0;
  let percentage = 0;
  records.forEach((row) => {
    measure.textContent = `${row.countedItemCount}/${row.totalItemCount}`;
    quantity = Math.max(quantity, Math.ceil(measure.getBoundingClientRect().width));
    measure.textContent = `${getProgress(row)}%`;
    percentage = Math.max(percentage, Math.ceil(measure.getBoundingClientRect().width));
  });
  measure.remove();
  progressWidths.value = { quantity, percentage };
  return res;
};

// 空盘点单进度为零，其余按已盘数量计算。
const getProgress = (row) => row.totalItemCount ? Math.round(row.countedItemCount / row.totalItemCount * 100) : 0;

// 作废前填写原因，成功后刷新列表和指标。
const invalidate = async (row) => {
  const { value } = await ElMessageBox.prompt("请输入作废原因", "作废盘点单", { inputValidator: (value) => !!value || "请输入作废原因" });
  const res = await countInvalidate({ id: row.id, reason: value });
  if (res.code != 200) return;
  ElMessage.success("作废成功");
  search();
};

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
  countStatistics().then((res) => { if (res.code == 200) statistics.value = res.data; });
};

// 返回列表后等待表格重新挂载，再加载盘点单。
const backToList = async () => {
  executing.value = false;
  await nextTick();
  search();
};

onMounted(search);
</script>

<template>
  <CountExecution v-if="executing" :order="currentOrder" @back="backToList" />
  <section v-else class="inventory-page">
    <header class="page-header">
      <h2>库存盘点</h2>
      <div class="header-actions"><el-button type="primary" :icon="Plus" @click="createRef.open()">新建盘点单</el-button></div>
    </header>
    <div class="summary-grid count-summary">
      <div
        v-for="item in summary"
        :key="item.label"
        class="summary-card count-card"
        :class="`is-${item.theme}`"
        :style="{ '--metric-color': item.color }"
      >
        <div class="metric-copy">
          <div class="summary-label">{{ item.label }}</div>
          <div class="summary-value">{{ item.value }}</div>
        </div>
        <!-- 沿用统计分析页的渐变圆形图标、白色描边和柔和阴影。 -->
        <span class="summary-icon" aria-hidden="true"><span :style="{ maskImage: `url(${item.icon})` }"></span></span>
      </div>
    </div>
    <div class="filter-panel">
      <label class="filter-item">
        盘点单号/商品名称
        <el-input v-model="query.keyword" class="keyword-input" placeholder="输入单号/商品名称" clearable />
      </label>
      <label class="filter-item">
        操作人
        <el-select v-model="query.operator" placeholder="全部" disabled />
      </label>
      <label class="filter-item">
        盘点时间
        <el-date-picker
          v-model="query.date"
          type="daterange"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD"
          class="!w-[270px]"
        />
      </label>
      <label class="filter-item">
        盘点结果
        <el-select v-model="query.result" placeholder="全部" disabled>
          <el-option v-for="item in ['有差异', '账面相符']" :key="item" :label="item" :value="item" />
        </el-select>
      </label>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="page-content">
      <div class="list-heading">
        <h3 class="section-title">盘点单列表</h3>
        <span class="muted">共 {{ total }} 单 · 支持断点续盘</span>
      </div>
      <div class="table-area" :style="{ '--quantity-width': `${progressWidths.quantity}px`, '--percentage-width': `${progressWidths.percentage}px` }">
        <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
          <template #progress="{ row }">
            <div class="count-progress">
              <el-progress :percentage="getProgress(row)" :show-text="false" :stroke-width="7" color="#398b51" />
              <span class="muted">
                <span>{{ row.countedItemCount }}/{{ row.totalItemCount }}</span>
                <span>·</span>
                <span>{{ getProgress(row) }}%</span>
              </span>
            </div>
          </template>
          <template #difference="{ row }">
            <span :class="{ danger: row.differenceItemCount }">差异 {{ row.differenceItemCount }} 项；异常 {{ row.abnormalItemCount }} 项</span>
          </template>
          <!-- 状态颜色统一使用 Tag 原生类型，与其他页面保持一致。 -->
          <template #status="{ row }">
            <el-tag
              v-if="row.status"
              :type="row.status == '4' ? 'success' : row.status == '3' ? 'primary' : 'warning'"
              size="small"
              effect="light"
            >
              {{ row.statusName }}
            </el-tag>
          </template>
          <template #operation="{ row }">
            <el-button v-if="row.status == '2'" link type="primary" @click="openExecution(row)">继续盘点</el-button>
            <!-- 差异报告包含数量差异和包装、效期异常。 -->
            <el-button v-if="(row.status == '2' || row.status == '3' || row.status == '4') && (row.differenceItemCount > 0 || row.abnormalItemCount > 0)" link type="primary" @click="reportRef.open(row)">差异报告</el-button>
            <el-button v-if="row.status == '3'" link type="primary" @click="reviewRef.open(row)">审核入账</el-button>
            <el-button v-if="row.status == '1' || row.status == '2'" link type="danger" @click="invalidate(row)">作废</el-button>
            <el-button v-if="row.status == '4'" link disabled>已归档</el-button>
          </template>
        </ShowTable>
      </div>
    </div>
    <CountCreateDialog ref="createRef" @saved="search" />
    <CountReportDialog ref="reportRef" />
    <CountReviewDialog ref="reviewRef" @saved="search" />
  </section>
</template>

<style scoped>
.inventory-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 16px 8px;
  background: #fff;
  color: #303133;
  overflow: hidden;
}
.page-header {
  box-sizing: border-box;
  height: 49px;
  margin: 0 -16px;
  padding: 8px 16px;
  border-bottom: 1px solid #e5e6eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
  line-height: 20px;
}
.page-header h2 {
  margin: 0;
  font-size: 14px;
  font-weight: bold;
  color: #303133;
  line-height: 20px;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.filter-panel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}
.filter-panel :deep(.el-select) {
  width: 150px;
}
.filter-panel :deep(.keyword-input) {
  width: 235px;
}
.page-content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: auto;
}
.table-area {
  flex: 1;
  min-height: 220px;
}
.summary-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  flex-shrink: 0;
}
.summary-card {
  min-height: 94px;
  padding: 14px 16px;
  border: 1px solid #e7efff;
  border-radius: 6px;
  background: #fafcff;
}
.summary-label {
  font-size: 14px;
  color: #606266;
}
.summary-value {
  margin-top: 14px;
  font-size: 24px;
  font-weight: 500;
}
@media (max-width: 1200px) {
  .summary-grid {
    gap: 8px;
  }
  .summary-card {
    padding: 12px;
  }
}
.section-title {
  font-size: 14px;
  font-weight: bold;
  line-height: 20px;
  margin: 0;
}
.muted {
  color: #909399;
  font-size: 12px;
}
/* 进度条与文字左右排列、垂直居中，各行共用测量后的文字宽度。 */
.count-progress {
  display: flex;
  align-items: center;
  gap: 8px;
}
.count-progress :deep(.el-progress) {
  flex: 0 0 120px;
}
/* 数量、分隔点、百分比分列对齐，避免数字位数影响位置。 */
.count-progress .muted {
  flex: 0 0 auto;
  display: grid;
  grid-template-columns: var(--quantity-width) 8px var(--percentage-width);
  align-items: center;
  text-align: right;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.count-progress .muted > :nth-child(2) {
  text-align: center;
}
.danger {
  color: #f56c6c;
}
.count-summary {
  padding: 8px 0 12px;
}
/* 指标卡使用项目已有的渐变配色，装饰层不影响内容布局。 */
.count-summary .summary-card.count-card {
  position: relative;
  min-height: 112px;
  padding: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  overflow: hidden;
  border: 1px solid #e8edf5;
  border-radius: 10px;
  background: linear-gradient(135deg, #fff 20%, #f0f5ff 100%);
  box-shadow: 0 3px 12px rgba(32, 65, 117, 0.04);
}
.count-card::after {
  content: "";
  position: absolute;
  right: -22px;
  bottom: -54px;
  width: 130px;
  height: 130px;
  border: 18px solid var(--metric-color);
  border-radius: 50%;
  opacity: 0.04;
  pointer-events: none;
}
.count-summary .count-card.is-green {
  background: linear-gradient(135deg, #fff 20%, #eff9f4 100%);
}
.count-summary .count-card.is-orange {
  background: linear-gradient(135deg, #fff 20%, #fff6ec 100%);
}
.count-summary .count-card.is-red {
  background: linear-gradient(135deg, #fff 20%, #fff1f2 100%);
}
.metric-copy {
  position: relative;
  z-index: 1;
  min-width: 0;
}
.count-summary .count-card .summary-label {
  color: #66748a;
  font-size: 13px;
  line-height: 20px;
}
.count-summary .count-card .summary-value {
  margin-top: 12px;
  color: #26364d;
  font-size: 28px;
  line-height: 34px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.5px;
}
.count-summary .is-orange .summary-value,
.count-summary .is-red .summary-value {
  color: var(--metric-color);
}
.summary-icon {
  position: relative;
  z-index: 1;
  box-sizing: border-box;
  width: 54px;
  height: 54px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 4px solid rgba(255, 255, 255, 0.55);
  border-radius: 50%;
  background: linear-gradient(155deg, #79a8ff, #3266e3);
  box-shadow: 0 4px 10px rgba(50, 102, 227, 0.18);
}
.is-green .summary-icon {
  background: linear-gradient(155deg, #83d5ad, #36a375);
  box-shadow: 0 4px 10px rgba(54, 163, 117, 0.18);
}
.is-orange .summary-icon {
  background: linear-gradient(155deg, #ffcd88, #ed9635);
  box-shadow: 0 4px 10px rgba(237, 150, 53, 0.18);
}
.is-red .summary-icon {
  background: linear-gradient(155deg, #ff9da5, #e45b67);
  box-shadow: 0 4px 10px rgba(228, 91, 103, 0.18);
}
.summary-icon > span {
  width: 25px;
  height: 25px;
  background: #fff;
  mask-size: contain;
  mask-position: center;
  mask-repeat: no-repeat;
}
.list-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
