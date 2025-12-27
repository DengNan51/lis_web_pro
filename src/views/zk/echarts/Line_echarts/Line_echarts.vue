<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:41
 * @Description: 折线图组件
-->
<template>
  <div ref="chartDom" class="w-full h-full"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from "vue";
import * as echarts from "echarts";

const props = defineProps({
  chartData: {
    type: Object,
    default: () => ({
      xAxisData: [],
      series: []
    })
  }
});

const chartDom = ref(null);
let chartInstance = null;

const initChart = () => {
  if (!chartDom.value) return;

  // 销毁已存在的实例
  if (chartInstance) {
    chartInstance.dispose();
  }

  chartInstance = echarts.init(chartDom.value);

  const option = {
    tooltip: {
      trigger: "axis"
    },
    legend: {
      data: props.chartData.series?.map((s) => s.name) || []
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: props.chartData.xAxisData || []
    },
    yAxis: {
      type: "value"
    },
    series: (props.chartData.series || []).map((item) => ({
      name: item.name,
      type: "line",
      data: item.data,
      itemStyle: {
        color: item.color
      },
      lineStyle: {
        color: item.color
      }
    }))
  };

  chartInstance.setOption(option);

  // 监听窗口大小变化
  window.addEventListener("resize", handleResize);
};

const handleResize = () => {
  chartInstance?.resize();
};

watch(
  () => props.chartData,
  () => {
    nextTick(() => {
      initChart();
    });
  },
  { deep: true }
);

onMounted(() => {
  nextTick(() => {
    initChart();
  });
});

// 组件卸载时清理
onBeforeUnmount(() => {
  if (chartInstance) {
    window.removeEventListener("resize", handleResize);
    chartInstance.dispose();
    chartInstance = null;
  }
});
</script>

<style scoped lang="scss"></style>
