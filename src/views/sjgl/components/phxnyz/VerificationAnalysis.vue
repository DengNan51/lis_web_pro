<script setup>
import { computed, onMounted, ref, watch } from "vue";
import ComparisonChart from "./ComparisonChart.vue";
import VerificationIcon from "./VerificationIcon.vue";
import { formatVerifyNumber as fmt, getVerifyAnalysis, getVerifyTaskOptions } from "@/api/server/sjgl/reagentVerify";

const taskId = defineModel("taskId", { type: Number, default: null });

const loading = ref(false);
const taskOptions = ref([]);
const analysis = ref(null);
const expanded = ref([]);
const task = computed(() => analysis.value?.task);
const itemLabel = (item) => item.itemShortName || item.itemCode || item.itemName;
const resultText = (item) => (item.passed === true ? "通过" : item.passed === false ? "未通过" : "待判定");
const resultType = (item) => (item.passed === true ? "success" : item.passed === false ? "danger" : "warning");

// 结论横幅：任一项目未判定为进行中，否则按通过/未通过数量给出结论。
const banner = computed(() => {
  const data = analysis.value;
  if (!data) return null;
  if (!data.itemTotal) return { tone: "pending", title: "暂无项目", text: "该任务没有验证项目" };
  if (data.pendingCount) return { tone: "pending", title: "验证进行中", text: `${data.pendingCount} 个项目有效标本数不足（每个项目至少需要 ${data.minSampleCount} 个新旧结果都有的标本）` };
  if (!data.failedCount) return { tone: "passed", title: "验证通过", text: `所有 ${data.itemTotal} 个项目均满足判定标准` };
  return { tone: "failed", title: data.passedCount ? "部分未通过" : "验证未通过", text: `${data.failedCount} 个项目偏差超出允许误差（TEa）` };
});

// 散点为各标本新旧结果，叠加回归线 y = ax + b 与理想线 y = x。
const chartOption = (item) => {
  const points = (item.points || []).map(([x, y]) => [Number(x), Number(y)]);
  const values = points.flat();
  const low = values.length ? Math.min(...values) : 0;
  const high = values.length ? Math.max(...values) : 1;
  const xs = points.map(([x]) => x);
  const series = [
    { name: "样本结果", type: "scatter", symbolSize: 9, itemStyle: { color: "#409eff" }, data: points },
    { name: "y = x", type: "line", symbol: "none", lineStyle: { color: "#67c23a", type: "dashed" }, data: [[low, low], [high, high]] }
  ];
  if (item.slope !== null && item.slope !== undefined && xs.length) {
    const a = Number(item.slope);
    const b = Number(item.intercept);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    series.push({ name: "回归线", type: "line", symbol: "none", itemStyle: { color: "#409eff" }, lineStyle: { color: "#409eff" }, data: [[minX, a * minX + b], [maxX, a * maxX + b]] });
  }
  return {
    tooltip: { trigger: "item", formatter: (params) => (params.seriesName == "样本结果" ? `旧批次：${params.value[0]}<br/>新批次：${params.value[1]}` : params.seriesName) },
    legend: { data: series.map((serie) => serie.name) },
    grid: { left: 60, right: 30, top: 50, bottom: 60, containLabel: true },
    xAxis: { type: "value", name: "旧批次结果", nameLocation: "middle", nameGap: 35, scale: true },
    yAxis: { type: "value", name: "新批次结果", scale: true },
    series
  };
};
// 图表配置按项目缓存，避免折叠面板展开时重复生成导致图表重绘。
const chartOptions = computed(() => Object.fromEntries((analysis.value?.items || []).map((item) => [item.itemId, chartOption(item)])));
const equation = (item) => {
  if (item.slope === null || item.slope === undefined) return "-";
  const b = Number(item.intercept);
  return `y = ${fmt(item.slope)}x ${b < 0 ? "-" : "+"} ${fmt(Math.abs(b))}`;
};

const loadTaskOptions = async () => {
  const res = await getVerifyTaskOptions();
  taskOptions.value = res.data || [];
  if (!taskId.value && taskOptions.value.length) taskId.value = taskOptions.value[0].id;
};
const loadAnalysis = async () => {
  analysis.value = null;
  if (!taskId.value) return;
  loading.value = true;
  try {
    const res = await getVerifyAnalysis(taskId.value);
    analysis.value = res.data;
    // 默认展开第一个未通过的项目，没有则展开第一个项目。
    const first = res.data.items.find((item) => item.passed === false) || res.data.items[0];
    expanded.value = first ? [first.itemId] : [];
  } finally {
    loading.value = false;
  }
};

watch(taskId, loadAnalysis);
onMounted(async () => {
  const initial = taskId.value;
  await loadTaskOptions();
  if (taskId.value === initial) loadAnalysis();
});
</script>

<template>
  <section v-loading="loading" class="analysis-page">
    <div class="toolbar">
      <h3 class="section-title analysis-title">验证数据统计分析</h3>
      <span>验证任务</span>
      <el-select v-model="taskId" filterable placeholder="请选择验证任务" style="width: 260px">
        <el-option v-for="item in taskOptions" :key="item.id" :label="item.taskNo" :value="item.id"><span>{{ item.taskNo }}</span><span class="option-hint">{{ item.instrumentName }}</span></el-option>
      </el-select>
    </div>
    <el-empty v-if="!analysis && !loading" description="暂无验证任务，请先在“验证任务”中新建" />
    <template v-if="analysis">
      <div class="metadata">
        <span>任务编号：{{ task.taskNo }}</span>
        <span>仪器：{{ task.instrumentName }}</span>
        <span>更换试剂：{{ task.productName }}</span>
        <span>批次（旧 → 新）：{{ task.oldBatchNo }} → {{ task.newBatchNo }}</span>
        <span>操作人：{{ task.verifyUserName || "-" }}</span>
        <span>验证日期：{{ task.verifyDate || "-" }}</span>
      </div>
      <div class="result-banner" :class="banner.tone">
        <div>
          <VerificationIcon :name="banner.tone == 'passed' ? 'passed' : banner.tone == 'failed' ? 'failed' : 'running'" class="result-icon" />
          <strong>{{ banner.title }}</strong>
          <p>{{ banner.text }}</p>
        </div>
        <div>项目总数<strong>{{ analysis.itemTotal }}</strong></div>
        <div>通过<strong>{{ analysis.passedCount }}</strong></div>
        <div>未通过<strong>{{ analysis.failedCount }}</strong></div>
        <div v-if="analysis.pendingCount">待判定<strong>{{ analysis.pendingCount }}</strong></div>
      </div>
      <div class="toolbar">
        <el-tag v-for="item in analysis.items" :key="item.itemId" :type="resultType(item)">{{ itemLabel(item) }} {{ resultText(item) }}</el-tag>
      </div>
      <el-collapse v-model="expanded">
        <el-collapse-item v-for="item in analysis.items" :key="item.itemId" :name="item.itemId">
          <template #title>
            <strong>{{ item.itemShortName }} - {{ item.itemName }}</strong>
            <el-tag class="status-tag" :type="resultType(item)">{{ resultText(item) }}</el-tag>
            <span class="muted conclusion">{{ item.conclusion }}</span>
          </template>
          <div class="analysis-detail">
            <div>
              <h4>样本比对统计<span v-if="item.unit" class="muted">（单位：{{ item.unit }}）</span></h4>
              <div class="indicator-list">
                <div>样本数量<strong>{{ item.sampleCount }}</strong></div>
                <div>旧批次均值 x̄<strong>{{ fmt(item.oldMean) }}</strong></div>
                <div>新批次均值 ȳ<strong>{{ fmt(item.newMean) }}</strong></div>
                <div>旧批次 SD<strong>{{ fmt(item.oldSd) }}</strong></div>
                <div>新批次 SD<strong>{{ fmt(item.newSd) }}</strong></div>
              </div>
              <h4>方法比对</h4>
              <div class="indicator-list">
                <div>偏差百分比<strong :class="resultType(item)">{{ item.biasPercent === null ? "-" : `${fmt(item.biasPercent)}%` }}</strong></div>
                <div>允许误差 TEa<strong>±{{ fmt(item.tea) }}%</strong></div>
                <div>相关系数 r<strong>{{ fmt(item.r) }}</strong></div>
                <div>回归斜率 a<strong>{{ fmt(item.slope) }}</strong></div>
                <div>回归截距 b<strong>{{ fmt(item.intercept) }}</strong></div>
                <div>回归方程<strong>{{ equation(item) }}</strong></div>
              </div>
            </div>
            <div v-if="item.points.length" class="chart-panel">
              <h4>新旧批次结果比对</h4>
              <ComparisonChart :option="chartOptions[item.itemId]" />
            </div>
          </div>
        </el-collapse-item>
      </el-collapse>
      <p class="muted formula">
        计算方法：x 为旧批次结果，y 为新批次结果；r = Σ(xi−x̄)(yi−ȳ) / (√Σ(xi−x̄)² · √Σ(yi−ȳ)²)，a = r · SDy / SDx，b = ȳ − a · x̄；
        偏差百分比 = (ȳ − x̄) / x̄ × 100%，|偏差| ≤ TEa 判定为通过。
      </p>
    </template>
  </section>
</template>

<style scoped>
/* 加载时撑满内容区，避免内容清空后动画挤在顶部工具栏。 */
.analysis-page { min-height: 100%; }
.analysis-title { flex: 1; margin: 0; }
.option-hint { float: right; margin-left: 16px; color: #909399; font-size: 12px; }
.metadata { display: flex; flex-wrap: wrap; gap: 20px 32px; padding: 16px; background: #f5f7fa; font-size: 13px; margin-bottom: 20px; }
.result-banner { display: flex; align-items: center; gap: 60px; padding: 20px 24px; margin-bottom: 20px; border-radius: 4px; background: #f0f9eb; border: 1px solid #e1f3d8; color: #529b2e; }
.result-banner.failed { background: #fef0f0; border-color: #fde2e2; color: #c45656; }
.result-banner.pending { background: #fdf6ec; border-color: #faecd8; color: #b88230; }
.result-banner > div:first-child { flex: 1; display: grid; grid-template-columns: 42px 1fr; column-gap: 16px; align-items: center; }
.result-banner .result-icon { grid-row: span 2; }
.result-banner > div:first-child p { margin: 6px 0 0; }
.result-banner strong { display: block; font-size: 24px; }
.result-banner p { margin-bottom: 0; font-size: 13px; }
.status-tag { margin-left: 16px; }
.conclusion { margin-left: 16px; font-weight: normal; }
/* 统计分区标题统一上留 20px、下留 12px，避免紧贴折叠栏和卡片。 */
.analysis-page h4 { margin: 20px 0 12px; line-height: 22px; }
/* 左侧统计按行对齐，右侧图表占用剩余宽度。 */
.analysis-detail { display: grid; grid-template-columns: minmax(240px, 30%) minmax(0, 1fr); gap: 24px; }
.indicator-list { display: grid; gap: 8px; padding-top: 8px; border-top: 1px solid #dcdfe6; color: #606266; }
.indicator-list > div { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
.indicator-list strong { color: #303133; font-weight: 600; text-align: right; }
.indicator-list strong.success { color: #529b2e; }
.indicator-list strong.danger { color: #c45656; }
.chart-panel { padding: 0 16px; }
.formula { line-height: 22px; }
</style>
