<template>
  <div class="yxzy-page">
    <!-- 顶部统计卡片 -->
    <div class="stat-row">
      <div v-for="item in statCards" :key="item.key" class="stat-card">
        <div class="stat-label">{{ item.label }}</div>
        <div class="stat-icon-row">
          <div class="stat-icon-box" >
            <img class="stat-icon" :src="item.icon" alt="" />
          </div>
          <div class="stat-number">{{ item.value }}</div>
        </div>
      </div>
    </div>

    <!-- 第一行：配血统计 + 库存预警 -->
    <div class="card-row">
      <!-- 配血统计 -->
      <div class="card pie-card">
        <div class="card-head">
          <span class="title-lg">配血统计</span>
          <el-segmented v-model="peiPeriod" :options="periods.map((p) => ({ label: p.label, value: p.value }))" />
        </div>
        <div class="pie-body">
          <div ref="pieRef" class="pie-chart"></div>
          <div class="pie-legend">
            <div v-for="(row, i) in bloodStats" :key="i" class="legend-item">
              <div class="legend-sq" :style="{ background: row.color }">{{ row.type }}</div>
              <div class="legend-meta">
                <span class="legend-count">{{ row.count }}次</span>
                <span class="legend-pct">占比{{ row.percent }}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 库存预警 -->
      <div class="card">
        <div class="card-head title-md">库存预警</div>
        <el-table class="yxzy-table" :data="inventoryRows" border>
          <el-table-column prop="name" label="血液品种" width="173" />
          <el-table-column prop="abo" label="ABO血型" min-width="120" />
          <el-table-column prop="rhd" label="RhD血型" min-width="120" />
          <el-table-column prop="stock" label="库存" min-width="120" />
          <el-table-column prop="unit" label="单位" min-width="120" />
          <el-table-column label="库存提示" min-width="120">
            <template #default="{ row }">
              <el-tag :class="['tag-status', row.alertClass]" effect="plain" size="small">{{ row.alertHint }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 第二行：临床用血统计 + 过期预警 -->
    <div class="card-row card-row--fixed">
      <!-- 临床用血统计 -->
      <div class="card bar-card">
        <div class="card-head">
          <span class="title-lg">临床用血统计</span>
          <div class="bar-tools">
            <el-select v-model="bloodProduct" class="yxzy-select" placeholder="请选择" clearable>
              <el-option
                v-for="opt in bloodProductOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
            <el-segmented v-model="barPeriod" :options="periods.map((p) => ({ label: p.label, value: p.value }))" />
          </div>
        </div>
        <div ref="barRef" class="bar-chart"></div>
      </div>

      <!-- 过期预警 -->
      <div class="card">
        <div class="card-head title-md">过期预警</div>
        <el-table class="yxzy-table" :data="expiryRows" border>
          <el-table-column prop="name" label="血液名称" width="173" />
          <el-table-column prop="bag" label="血袋号" width="186" />
          <el-table-column prop="abo" label="ABO血型" width="186" />
          <el-table-column prop="rhd" label="RhD血型" width="186" />
          <el-table-column label="过期时间" min-width="120">
            <template #default="{ row }">
              <span class="exp-cell">
                <span class="exp-dot" :class="row.expired ? 'exp-dot--red' : 'exp-dot--yellow'"></span>
                <span>{{ row.expiryTime }}</span>
              </span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick, watch } from "vue";
import dayjs from "dayjs";
import * as echarts from "echarts";
import { getEnabledBloodProductList } from "@/api/server/xkgl/xyjcsjsz/bloodBaseData.js";
import stockIcon from "./icons/stock.svg";
import pendingIcon from "./icons/pending.svg";
import inIcon from "./icons/in.svg";
import outIcon from "./icons/out.svg";
import expireIcon from "./icons/expire.svg";
import {
  getBloodClinicalUsage,
  getBloodCrossMatchStats,
  getBloodDashboardSummary,
  getBloodExpiryAlerts,
  getBloodInventoryAlerts
} from "@/api/server/xkgl/bloodDashboard.js";

const periods = [
  { value: "today", label: "今日" },
  { value: "week", label: "近一周" },
  { value: "month", label: "近一月" },
  { value: "year", label: "今年" }
];

// 接口时间范围参数映射。
const periodTypeMap = { today: 1, week: 2, month: 3, year: 4 };
const peiPeriod = ref("today");
const barPeriod = ref("today");
const bloodProduct = ref("");

// 页面统计卡片数据。
const statCards = ref([
  { key: "stock", label: "在库血液(袋)", value: 0, icon: stockIcon },
  { key: "pending", label: "今日待审核(个)", value: 0, icon: pendingIcon },
  { key: "in", label: "今日入库(袋)", value: 0, icon: inIcon },
  { key: "out", label: "今日出库(袋)", value: 0, icon: outIcon },
  { key: "expire", label: "即将过期(袋)", value: 0, icon: expireIcon }
]);

// 配血统计数据。
const bloodStats = ref([
  { type: "A型", color: "#3562EC", count: 0, percent: 0 },
  { type: "B型", color: "#2BA471", count: 0, percent: 0 },
  { type: "AB型", color: "#E37318", count: 0, percent: 0 },
  { type: "O型", color: "#862FED", count: 0, percent: 0 }
]);

// 库存预警数据。
const inventoryRows = ref([]);

// 临床用血统计数据。
const clinicalBars = ref([]);

// 过期预警数据。
const expiryRows = ref([]);
const bloodProductOptions = ref([]);
const alertClassMap = { "血液不足": "tag-error", "库存偏低": "tag-remind", "无血液": "tag-none" };

// ===== ECharts 实例 =====
const pieRef = ref(null);
const barRef = ref(null);
let pieChart = null;
let barChart = null;
let ro = null;

// 计算配血统计饼图配置。
const pieOption = () => {
  const total = bloodStats.value.reduce((s, i) => s + i.count, 0);
  return {
    tooltip: { show: false },
    series: [
      {
        type: "pie",
        radius: ["52%", "86%"],
        center: ["50%", "50%"],
        label: { show: false },
        labelLine: { show: false },
        itemStyle: { borderColor: "#fff", borderWidth: 2.2, borderRadius: 4 },
        data: bloodStats.value.map((i) => ({
          value: i.count,
          name: i.type,
          itemStyle: { color: i.color }
        }))
      }
    ],
    graphic: [
      {
        type: "text",
        left: "center",
        top: 72,
        style: { text: String(total), fontSize: 48, fontWeight: 400, fill: "rgba(0,0,0,0.9)", textAlign: "center", textVerticalAlign: "middle" }
      },
      {
        type: "text",
        left: "center",
        top: 125,
        style: { text: "总配血(次)", fontSize: 16, fontWeight: 600, fill: "#000", textAlign: "center", textVerticalAlign: "middle" }
      }
    ]
  };
};

// 计算临床用血统计柱状图配置。
const barOption = () => {
  const depts = clinicalBars.value.map((i) => i.dept);
  return {
    grid: { left: 138, right: 64, top: 6, bottom: 6 },
    xAxis: {
      type: "value",
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { show: false },
      splitLine: { show: true, lineStyle: { color: "#E7E7E7", type: [4, 4] } }
    },
    yAxis: {
      type: "category",
      data: depts,
      inverse: true,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { color: "rgba(0,0,0,0.9)", fontSize: 14, align: "right", margin: 12 }
    },
    series: [
      {
        type: "bar",
        data: clinicalBars.value.map((i) => ({ value: i.value, unit: i.unit })),
        barWidth: 12,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
            { offset: 0, color: "rgba(0,82,217,1)" },
            { offset: 1, color: "rgba(169,227,252,1)" }
          ])
        },
        label: {
          show: true,
          position: "right",
          formatter: (p) => p.value + p.data.unit,
          color: "rgba(0,0,0,0.9)",
          fontSize: 14
        }
      }
    ]
  };
};

// 处理图表容器尺寸变化。
const onResize = () => {
  pieChart && pieChart.resize();
  barChart && barChart.resize();
};

// 加载顶部统计卡片数据。
const loadSummary = async () => {
  const res = await getBloodDashboardSummary();
  const data = res.data;
  statCards.value[0].value = data.inStockCount;
  statCards.value[1].value = data.pendingRecheckCount;
  statCards.value[2].value = data.todayInboundCount;
  statCards.value[3].value = data.todayOutboundCount;
  statCards.value[4].value = data.expiringSoonCount;
};

// 加载配血统计并刷新饼图。
const loadCrossMatchStats = async () => {
  const res = await getBloodCrossMatchStats({ dateType: periodTypeMap[peiPeriod.value] });
  const data = res.data;
  bloodStats.value = [
    { type: "A型", color: "#3562EC", count: data.typeACount, percent: data.typeARatio },
    { type: "B型", color: "#2BA471", count: data.typeBCount, percent: data.typeBRatio },
    { type: "AB型", color: "#E37318", count: data.typeABCount, percent: data.typeABRatio },
    { type: "O型", color: "#862FED", count: data.typeOCount, percent: data.typeORatio }
  ];
  pieChart && pieChart.setOption(pieOption());
};

// 加载库存预警列表。
const loadInventoryAlerts = async () => {
  const res = await getBloodInventoryAlerts();
  inventoryRows.value = res.data.map((item) => ({
    name: item.bloodName,
    abo: item.aboBloodTypeName,
    rhd: item.rhdBloodTypeName,
    stock: item.stockCount,
    unit: item.unitName,
    alertHint: item.alertHint,
    alertClass: alertClassMap[item.alertHint]
  }));
};

// 加载临床用血统计并刷新柱状图。
const loadClinicalUsage = async () => {
  const params = { dateType: periodTypeMap[barPeriod.value] };
  if (bloodProduct.value) params.bloodProduct = bloodProduct.value;
  const res = await getBloodClinicalUsage(params);
  clinicalBars.value = res.data.map((item) => ({ dept: item.deptName, value: item.usageVolume, unit: item.unit }));
  barChart && barChart.setOption(barOption());
};

// 加载过期预警列表。
const loadExpiryAlerts = async () => {
  const res = await getBloodExpiryAlerts();
  expiryRows.value = res.data.map((item) => ({
    name: item.bloodName,
    bag: item.bagCode,
    abo: item.aboBloodTypeName,
    rhd: item.rhdBloodTypeName,
    expiryTime: item.expiryTime,
    expired: dayjs(item.expiryTime).isBefore(dayjs())
  }));
};

// 加载已启用血液品种，显示名称并使用编码筛选。
const loadBloodProductOptions = async () => {
  const res = await getEnabledBloodProductList();
  bloodProductOptions.value = res.data.map((item) => ({ label: item.bloodProduct, value: item.code }));
};

watch(peiPeriod, loadCrossMatchStats);
watch([barPeriod, bloodProduct], loadClinicalUsage);

onMounted(async () => {
  await nextTick();
  pieChart = echarts.init(pieRef.value);
  pieChart.setOption(pieOption());
  barChart = echarts.init(barRef.value);
  barChart.setOption(barOption());
  ro = new ResizeObserver(onResize);
  ro.observe(pieRef.value);
  ro.observe(barRef.value);
  window.addEventListener("resize", onResize);
  await Promise.all([
    loadSummary(),
    loadCrossMatchStats(),
    loadInventoryAlerts(),
    loadClinicalUsage(),
    loadExpiryAlerts(),
    loadBloodProductOptions()
  ]);
});

onBeforeUnmount(() => {
  ro && ro.disconnect();
  window.removeEventListener("resize", onResize);
  pieChart && pieChart.dispose();
  barChart && barChart.dispose();
});

</script>

<style scoped lang="scss">
.yxzy-page {
  height: 100%;
  overflow: auto;
  box-sizing: border-box;
  padding: 16px;
  background: #f2f4f9;
}

/* ===== 顶部统计卡片 ===== */
.stat-row {
  display: flex;
  gap: 16px;
}
.stat-card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px 24px;
  background: linear-gradient(180deg, #EAF2FF 0%, #FFF 27.88%), #FFF;
  border: 1px solid #FFF;
  border-radius: 8px;
  box-shadow: 0 2px 6px 0 rgba(0, 0, 0, 0.08);
}
.stat-label {
  font-size: 14px;
  line-height: 22px;
  color: rgba(51, 51, 51, 0.9);
}
.stat-icon-row {
  display: flex;
  align-items: center;
  gap: 40px;
}
.stat-icon-box {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
.stat-icon {
  width: 56px;
  height: 56px;
}
.stat-number {
  font-size: 36px;
  line-height: 44px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.9);
}

/* ===== 卡片通用 ===== */
.card-row {
  display: flex;
  gap: 16px;
  align-items: stretch;
  margin-top: 16px;
}
.card-row--fixed {
  height: 423px;
}
.card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px 24px;
  background: linear-gradient(180deg, rgba(234, 242, 255, 1) 0%, rgba(255, 255, 255, 1) 12%);
  border: 1px solid #ffffff;
  border-radius: 8px;
  box-shadow: 0px 2px 6px 0px rgba(0, 0, 0, 0.08);
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.title-lg {
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
  color: #333333;
}
.title-md {
  font-size: 16px;
  line-height: 24px;
  font-weight: 600;
  color: #333333;
}

/* ===== 分段按钮（今日/近一周/近一月/今年）复用 el-segmented ===== */
.yxzy-page :deep(.el-segmented) {
  --el-segmented-bg: #ffffff;
  --el-segmented-item-selected-bg-color: #3562ec;
  --el-segmented-item-selected-color: #ffffff;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  padding: 0;

  .is-selected {
    color: white;
  }
}
.yxzy-page :deep(.el-segmented__item) {
  height: 32px;
  line-height: 32px;
  padding: 0 16px;
  color: #666666;
  font-size: 14px;
}

/* ===== 配血统计 ===== */
.pie-body {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 40px 20px 60px;
}
.pie-chart {
  width: 220px;
  height: 220px;
  flex-shrink: 0;
}
.pie-legend {
  width: 340px;
}
.legend-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 0;
  border-bottom: 1px solid #e7e7e7;
}
.legend-sq {
  width: 44px;
  height: 44px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}
.legend-meta {
  display: flex;
  align-items: center;
  gap: 60px;
  font-size: 14px;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.9);
}

/* ===== 表格（复用 el-table）对齐 Figma ===== */
.yxzy-table {
  font-size: 14px;
  --el-table-border-color: #e7e7e7;
  --el-table-header-bg-color: #f3f3f3;
  --el-table-header-text-color: rgba(0, 0, 0, 0.9);
  --el-table-tr-bg-color: #ffffff;
}
.yxzy-page :deep(.yxzy-table .el-table__cell) {
  height: 40px;
  padding: 0;
}
.yxzy-page :deep(.yxzy-table .cell) {
  padding: 0 12px;
  line-height: 22px;
}
.yxzy-page :deep(.yxzy-table .el-table__header-wrapper) {
  background-color: #f3f3f3;
}
.yxzy-page :deep(.yxzy-table .el-table__header-wrapper th.el-table__cell) {
  background-color: #f3f3f3 !important;
  font-weight: 600;
}
.yxzy-page :deep(.yxzy-table .el-table__inner-wrapper::before) {
  background-color: #e7e7e7;
}

/* 库存提示标签（复用 el-tag） */
.yxzy-page :deep(.tag-status.el-tag) {
  height: 22px;
  padding: 0 8px;
  border-radius: 9999px;
  font-size: 12px;
  line-height: 20px;
  border-width: 1px;
}
.yxzy-page :deep(.tag-error.el-tag) {
  background: #fff0ed;
  border-color: #ffd8d2;
  color: #d54941;
}
.yxzy-page :deep(.tag-remind.el-tag) {
  background: #fff8ea;
  border-color: #ffdb8e;
  color: #c69400;
}
.yxzy-page :deep(.tag-none.el-tag) {
  width: 64px;
  background: #f3f3f3;
  border-color: #e7e7e7;
  color: rgba(0, 0, 0, 0.9);
}

/* ===== 临床用血统计 ===== */
.bar-tools {
  display: flex;
  align-items: center;
  gap: 12px;
}
/* 血型下拉（复用 el-select） */
.yxzy-page :deep(.yxzy-select) {
  width: 195px;
  --el-border-color: #dcdcdc;
}
.yxzy-page :deep(.yxzy-select .el-select__wrapper) {
  border-radius: 3px;
  font-size: 14px;
  min-height: 32px;
}
.bar-chart {
  flex: 1;
  width: 100%;
  min-height: 300px;
}

/* 过期时间单元格 */
.exp-cell {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
/* 状态球（未过期=黄，已过期=红），参照 Figma 节点 10775:13864 的 12x12 圆点 */
.exp-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex-shrink: 0;
}
.exp-dot--yellow {
  background: #faad14;
}
.exp-dot--red {
  background: #ff4d4f;
}
</style>
