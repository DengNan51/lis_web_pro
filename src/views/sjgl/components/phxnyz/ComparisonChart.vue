<script setup>
import { onMounted, onBeforeUnmount, ref, watch } from "vue";
import * as echarts from "echarts";

const props = defineProps({ option: { type: Object, required: true } });
const chartRef = ref(null);
let chart;
let observer;
// 直接使用标准 ECharts option，数据更新时替换图表配置。
watch(() => props.option, (option) => {
  if (chart) chart.setOption(option, true);
}, { deep: true });
// 容器尺寸变化时同步 Canvas 尺寸，包括折叠面板展开。
const resizeChart = () => { chart.resize(); };
onMounted(() => {
  chart = echarts.init(chartRef.value, null, { renderer: "canvas" });
  chart.setOption(props.option);
  observer = new ResizeObserver(resizeChart);
  observer.observe(chartRef.value);
});
// 页面销毁时释放监听和图表实例。
onBeforeUnmount(() => {
  observer.disconnect();
  chart.dispose();
});
</script>

<template>
  <div ref="chartRef" class="comparison-chart" />
</template>

<style scoped>
.comparison-chart { width: 100%; height: 380px; }
</style>
