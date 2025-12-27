<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 17:40:41
 * @Description: Z值图表组件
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
      trigger: "axis",
      axisPointer: {
        type: "cross"
      }
    },
    legend: {
      data: props.chartData.series?.map((s) => s.name) || [],
      bottom: 10
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "15%",
      top: "10%",
      containLabel: true
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: props.chartData.xAxisData || [],
      axisLabel: {
        interval: 0,
        rotate: 0
      }
    },
    yAxis: [
      {
        type: "value",
        name: "批次",
        position: "left",
        axisLabel: {
          formatter: "{value}"
        }
      },
      {
        type: "value",
        name: "SD值",
        position: "right",
        axisLabel: {
          formatter: "{value}"
        }
      }
    ],
    series: (props.chartData.series || []).map((item, index) => ({
      name: item.name,
      type: "line",
      data: item.data,
      yAxisIndex: index < 3 ? 0 : 1, // 前3个系列使用左侧Y轴，后面的使用右侧Y轴
      itemStyle: {
        color: item.color
      },
      lineStyle: {
        color: item.color
      },
      connectNulls: false, // 不连接空值
      symbol: "circle",
      symbolSize: 6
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
