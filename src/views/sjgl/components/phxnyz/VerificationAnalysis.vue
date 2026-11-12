<script setup>
import { ref } from "vue";
import ComparisonChart from "./ComparisonChart.vue";
import VerificationIcon from "./VerificationIcon.vue";
// 标准 ECharts option；替换 series.data 即可更新曲线与坐标范围。
const chartOption = ref({
  tooltip: { trigger: "axis" },
  legend: { data: ["样本结果", "y = x"] },
  grid: { left: 60, right: 30, top: 50, bottom: 60, containLabel: true },
  xAxis: { type: "value", name: "旧批次结果", nameLocation: "middle", nameGap: 35 },
  yAxis: { type: "value", name: "新批次结果" },
  series: [
    { name: "样本结果", type: "line", symbolSize: 8, itemStyle: { color: "#409eff" }, data: [[2, 1.9], [3, 3.1], [4, 3.8], [5, 5.1], [6, 5.8], [7, 6.9]] },
    { name: "y = x", type: "line", symbol: "none", lineStyle: { color: "#67c23a", type: "dashed" }, data: [[0, 0], [7, 7]] }
  ]
});
const task = ref("YZ202610-0001");
const expanded = ref(["WBC"]);
// 原型统计值与结论为静态样例，不参与真实验证计算。
const projects = [
  { code: "WBC", name: "白细胞", passed: true },
  { code: "CRP", name: "C反应蛋白", passed: false }
];
const indicators = [
  { label: "样本数量", value: "6" },
  { label: "旧批次均值", value: "6.5" },
  { label: "新批次均值", value: "6.4" },
  { label: "旧批次SD", value: "2.3" },
  { label: "新批次SD", value: "2.3" }
];
</script>

<template>
  <section>
    <div class="toolbar">
      <h3 class="section-title analysis-title">
        验证数据统计分析
        <span class="muted">Verification Statistics</span>
      </h3>
      <span>验证任务</span>
      <el-select v-model="task" style="width: 220px"><el-option label="YZ202610-0001" value="YZ202610-0001" /></el-select>
    </div>
    <div class="metadata">
      <span>任务编号：{{ task }}</span>
      <span>仪器：XXXX</span>
      <span>更换试剂：XXXX</span>
      <span>批次（旧 → 新）：2025233 → 20262323</span>
      <span>操作人：XXXX</span>
      <span>验证日期：XXXX</span>
    </div>
    <div class="result-banner">
      <div>
        <VerificationIcon name="passed" class="result-icon" />
        <strong>验证通过</strong>
        <p>所有8个项目均满足判定标准</p>
      </div>
      <div>
        项目总数
        <strong>8</strong>
      </div>
      <div>
        通过
        <strong>8</strong>
      </div>
      <div>
        未通过
        <strong>0</strong>
      </div>
    </div>
    <div class="toolbar">
      <el-tag v-for="code in ['WBC', 'RBC', 'PLT', 'HGB', 'HCT']" :key="code" type="success">{{ code }} 通过</el-tag>
      <el-tag type="danger">CRP 未通过</el-tag>
    </div>
    <el-collapse v-model="expanded">
      <el-collapse-item v-for="project in projects" :key="project.code" :name="project.code">
        <template #title>
          <strong>{{ project.code }} - {{ project.name }}</strong>
          <el-tag class="status-tag" :type="project.passed ? 'success' : 'danger'">{{ project.passed ? "通过" : "未通过" }}</el-tag>
        </template>
        <template v-if="project.code == 'WBC'">
          <h4>基础统计</h4>
          <div class="indicator-grid">
            <div v-for="item in indicators" :key="item.label">
              <span>{{ item.label }}</span>
              <strong>{{ item.value }}</strong>
            </div>
          </div>
          <h4>方法比对</h4>
          <div class="indicator-grid">
            <div>
              偏差百分比
              <strong>6</strong>
            </div>
            <div>
              相关系数 r
              <strong>6.5</strong>
            </div>
            <div>
              回归斜率 a
              <strong>6.4</strong>
            </div>
            <div>
              回归截距 b
              <strong>2.3</strong>
            </div>
            <div>
              回归方程
              <strong>y = ax + b</strong>
            </div>
          </div>
          <div class="chart-panel">
            <h4>新旧批次结果比对</h4>
            <ComparisonChart :option="chartOption" />
          </div>
        </template>
        <p v-else class="muted">该项目验证未通过，原型未提供详细统计数据。</p>
      </el-collapse-item>
    </el-collapse>
  </section>
</template>

<style scoped>
.analysis-title {
  flex: 1;
  margin: 0;
}
.metadata {
  display: flex;
  flex-wrap: wrap;
  gap: 20px 32px;
  padding: 16px;
  background: #f5f7fa;
  font-size: 13px;
  margin-bottom: 20px;
}
.result-banner {
  display: flex;
  align-items: center;
  gap: 60px;
  padding: 20px 24px;
  margin-bottom: 20px;
  background: #f0f9eb;
  border: 1px solid #e1f3d8;
  border-radius: 4px;
  color: #529b2e;
}
.result-banner > div:first-child {
  flex: 1;
  display: grid;
  grid-template-columns: 42px 1fr;
  column-gap: 16px;
  align-items: center;
}
.result-banner .result-icon { grid-row: span 2; }
.result-banner > div:first-child p { margin: 6px 0 0; }
.result-banner strong {
  display: block;
  font-size: 24px;
}
.result-banner p {
  margin-bottom: 0;
  font-size: 13px;
}
.status-tag {
  margin-left: 16px;
}
.indicator-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
  padding: 18px;
  background: #f5f7fa;
  color: #606266;
}
.indicator-grid strong {
  display: block;
  margin-top: 8px;
  font-size: 20px;
  color: #303133;
  font-weight: 500;
}
.chart-panel {
  margin-top: 20px;
  padding: 0 20px;
  border: 1px solid #e5e6eb;
  border-radius: 4px;
}
</style>
