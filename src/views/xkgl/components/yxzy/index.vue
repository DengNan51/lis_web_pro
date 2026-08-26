<template>
  <div class="yxzy-page">
    <!-- 顶部统计卡片 -->
    <div class="stat-row">
      <div v-for="item in statCards" :key="item.key" class="stat-card">
        <div class="stat-label">{{ item.label }}</div>
        <div class="stat-icon-row">
          <div class="stat-icon-box" :style="{ background: item.bg }">
            <img class="stat-icon-img" :src="statIconMap[item.key]" alt="" />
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
        <el-table class="yxzy-table" :data="inventoryRows" height="100%" border>
          <el-table-column prop="name" label="血液品种" width="173" />
          <el-table-column prop="abo" label="ABO血型" min-width="120" />
          <el-table-column prop="rhd" label="RhD血型" min-width="120" />
          <el-table-column prop="stock" label="库存" min-width="120" />
          <el-table-column prop="unit" label="单位" min-width="120" />
          <el-table-column label="库存提示" min-width="120">
            <template #default="{ row }">
              <el-tag v-if="row.level === 'error'" class="tag-status tag-error" effect="plain" size="small">血液不足</el-tag>
              <el-tag v-else-if="row.level === 'remind'" class="tag-status tag-remind" effect="plain" size="small">血液不足</el-tag>
              <el-tag v-else class="tag-status tag-none" effect="plain" size="small">无血液</el-tag>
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
            <el-select v-model="bloodProduct" class="yxzy-select" placeholder="请选择">
              <el-option
                v-for="opt in ['去白细胞悬浮红细胞', '新鲜冰冻血浆', '单采血小板', '冷沉淀凝血因子']"
                :key="opt"
                :label="opt"
                :value="opt"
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
        <el-table class="yxzy-table" :data="expiryRows" height="100%" border>
          <el-table-column prop="name" label="血液名称" width="173" />
          <el-table-column prop="bag" label="血袋号" width="186" />
          <el-table-column prop="abo" label="ABO血型" width="186" />
          <el-table-column prop="rhd" label="RhD血型" width="186" />
          <el-table-column label="过期时间" min-width="120">
            <template #default="{ row }">
              <span class="exp-cell">
                <img class="exp-dot-img" :src="row.status === 'expired' ? dotRed : dotYellow" alt="" />
                <span>{{ row.status === 'expired' ? '已过期' : '3天后到期' }}</span>
              </span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";
import * as echarts from "echarts";
import iconStock from "./icons/icon-stock.svg";
import iconPending from "./icons/icon-pending.svg";
import iconIn from "./icons/icon-in.svg";
import iconOut from "./icons/icon-out.svg";
import iconExpire from "./icons/icon-expire.svg";
import dotYellow from "./icons/dot-yellow.svg";
import dotRed from "./icons/dot-red.svg";

const statIconMap = {
  stock: iconStock,
  pending: iconPending,
  in: iconIn,
  out: iconOut,
  expire: iconExpire
};

// ===== 图标路径（24x24 viewBox），全部用 ECharts 绘制 =====
const ICON = {
  // 血滴
  blood: "M12 2c0 0-7 9.5-7 14a7 7 0 0 0 14 0c0-4.5-7-14-7-14z",
  // 文档
  doc: "M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 13H7v-2h6v2zm3-4H7v-2h10v2zm0-4H7V7h10v0z",
  // 入库（移入）
  in: "M19 3H4.99C3.88 3 3 3.89 3 5l.01 14c0 1.1.88 2 1.99 2H19c1.1 0 2-.9 2-2V5c0-1.11-.9-2-2-2zm0 12h-4c0 1.66-1.35 3-3 3s-3-1.34-3-3H4.99V5H19v10zm-3-5h-2V7h-4v3H8l4 4 4-4z",
  // 出库（移出）
  out: "M10.09 15.59L11.5 17l5-5-5-5-1.41 1.41L12.67 11H3v2h9.67l-2.58 2.59zM19 3H5c-1.11 0-2 .9-2 2v4h2V5h14v14H5v-4H3v4c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2z",
  // 警告
  warn: "M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z",
  // 下拉箭头
  chevron: "M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z",
  // 时钟
  clock: "M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"
};

const periods = [
  { value: "today", label: "今日" },
  { value: "week", label: "近一周" },
  { value: "month", label: "近一月" },
  { value: "year", label: "今年" }
];

const peiPeriod = ref("today");
const barPeriod = ref("today");
const bloodProduct = ref("去白细胞悬浮红细胞");

// ===== 数据（示例使用，可对接后端接口替换） =====
const statCards = [
  { key: "stock", label: "在库血液(袋)", value: 156, bg: "rgba(255,0,34,0.1)", color: "#FF0022", icon: ICON.blood },
  { key: "pending", label: "待处理申请(个)", value: 12, bg: "rgba(2,250,255,0.14)", color: "#00B8D9", icon: ICON.doc },
  { key: "in", label: "今日入库(袋)", value: 48, bg: "rgba(22,162,254,0.1)", color: "#16A2FE", icon: ICON.in },
  { key: "out", label: "今日出库(袋)", value: 36, bg: "rgba(8,89,221,0.1)", color: "#0859DD", icon: ICON.out },
  { key: "expire", label: "即将过期(袋)", value: 7, bg: "#FFF1E9", color: "#E37318", icon: ICON.warn }
];

const bloodStats = ref([
  { type: "A型", color: "#3562EC", count: 2, percent: 20 },
  { type: "B型", color: "#2BA471", count: 3, percent: 35 },
  { type: "AB型", color: "#E37318", count: 1, percent: 15 },
  { type: "O型", color: "#862FED", count: 2, percent: 30 }
]);

const inventoryRows = [
  { name: "去白细胞悬浮红细胞", abo: "A型", rhd: "阳性", stock: 10, unit: "U", level: "error" },
  { name: "去白细胞悬浮红细胞", abo: "A型", rhd: "阳性", stock: 10, unit: "U", level: "remind" },
  { name: "去白细胞悬浮红细胞", abo: "A型", rhd: "阳性", stock: 10, unit: "U", level: "remind" },
  { name: "去白细胞悬浮红细胞", abo: "A型", rhd: "阳性", stock: 10, unit: "U", level: "error" },
  { name: "去白细胞悬浮红细胞", abo: "A型", rhd: "阳性", stock: 10, unit: "U", level: "error" },
  { name: "去白细胞悬浮红细胞", abo: "A型", rhd: "阳性", stock: 10, unit: "U", level: "none" }
];

const clinicalBars = ref([
  { dept: "重症医学科", value: 5000 },
  { dept: "产科", value: 4000 },
  { dept: "消化内科", value: 3000 },
  { dept: "心血管内科", value: 2000 },
  { dept: "血液科", value: 1000 },
  { dept: "血液科", value: 180 },
  { dept: "泌尿外科", value: 100 }
]);

const expiryRows = [
  { name: "去白细胞悬浮红细胞", bag: "A2024080001", abo: "A型", rhd: "阳性", status: "soon" },
  { name: "去白细胞悬浮红细胞", bag: "A2024080002", abo: "A型", rhd: "阳性", status: "soon" },
  { name: "去白细胞悬浮红细胞", bag: "A2024080003", abo: "A型", rhd: "阳性", status: "soon" },
  { name: "去白细胞悬浮红细胞", bag: "A2024080004", abo: "A型", rhd: "阳性", status: "soon" },
  { name: "去白细胞悬浮红细胞", bag: "A2024080005", abo: "A型", rhd: "阳性", status: "soon" },
  { name: "去白细胞悬浮红细胞", bag: "A2024080006", abo: "A型", rhd: "阳性", status: "soon" },
  { name: "去白细胞悬浮红细胞", bag: "A2024080007", abo: "A型", rhd: "阳性", status: "expired" }
];

// ===== ECharts 实例 =====
const pieRef = ref(null);
const barRef = ref(null);
let pieChart = null;
let barChart = null;
let ro = null;

function pieOption() {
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
        itemStyle: { borderColor: "#fff", borderWidth: 2, borderRadius: 4 },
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
        top: 70,
        style: {
          text: String(total),
          fontFamily: "'PingFang SC', 'Microsoft YaHei', sans-serif",
          fontSize: 48,
          fontWeight: 600,
          lineHeight: 56,
          fill: "rgba(0,0,0,0.9)",
          textAlign: "center",
          textVerticalAlign: "middle"
        }
      },
      {
        type: "text",
        left: "center",
        top: 125,
        style: {
          text: "总配血(次)",
          fontFamily: "'PingFang SC', 'Microsoft YaHei', sans-serif",
          fontSize: 16,
          fontWeight: 600,
          lineHeight: 24,
          fill: "#000000",
          textAlign: "center",
          textVerticalAlign: "middle"
        }
      }
    ]
  };
}

function barOption() {
  const depts = clinicalBars.value.map((i) => i.dept);
  const vals = clinicalBars.value.map((i) => i.value);
  return {
    grid: { left: 138, right: 64, top: 6, bottom: 6 },
    xAxis: {
      type: "value",
      max: 5000,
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
        data: vals,
        barWidth: 20,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(1, 0, 0, 0, [
            { offset: 0, color: "rgba(0,82,217,1)" },
            { offset: 1, color: "rgba(169,227,252,1)" }
          ]),
          borderRadius: 0
        },
        label: {
          show: true,
          position: "right",
          formatter: (p) => p.value + "ML",
          color: "rgba(0,0,0,0.9)",
          fontSize: 14
        }
      }
    ]
  };
}

function onResize() {
  pieChart && pieChart.resize();
  barChart && barChart.resize();
}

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
  background: linear-gradient(180deg, rgba(234, 242, 255, 1) 0%, rgba(255, 255, 255, 1) 28%);
  border: 1px solid #ffffff;
  border-radius: 8px;
  box-shadow: 0px 2px 6px 0px rgba(0, 0, 0, 0.08);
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
.stat-icon-img {
  width: 56px;
  height: 56px;
  display: block;
}
/* 状态球（未过期=黄，已过期=红），Figma 14x14 SVG */
.exp-dot-img {
  width: 14px;
  height: 14px;
  flex-shrink: 0;
  display: block;
}
</style>
