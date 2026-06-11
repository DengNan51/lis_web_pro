<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import * as echarts from "echarts";

const props = defineProps({
  chartData: {
    type: Object,
    default: () => ({
      unit: "分钟(min)",
      xAxisData: [],
      series: []
    })
  }
});

const chartRef = ref(null);
let chartInstance = null;
let resizeObserver = null;
const yAxisLabels = [40, 30, 20, 10, 0];

const option = computed(() => ({
  animation: false,
  color: ["#3562EC"],
  tooltip: {
    trigger: "axis",
    confine: true,
    backgroundColor: "rgba(255,255,255,0.82)",
    borderWidth: 0,
    borderRadius: 8,
    padding: 12,
    textStyle: {
      color: "#333333",
      fontSize: 14
    },
    formatter: (params = []) => {
      const item = params[0];
      if (!item) return "";
      return `${item.axisValue}<br/>中位数TAT：${item.value}min`;
    }
  },
  grid: {
    top: 20,
    right: 64,
    bottom: 24,
    left: 48,
    containLabel: false
  },
  xAxis: {
    type: "category",
    boundaryGap: false,
    data: props.chartData.xAxisData || [],
    axisLine: {
      lineStyle: {
        color: "#E7E7E7"
      }
    },
    axisTick: {
      show: false
    },
    axisLabel: {
      color: "rgba(0, 0, 0, 0.9)",
      fontSize: 12,
      margin: 8,
      align: "left",
      showMinLabel: true,
      showMaxLabel: true,
      hideOverlap: false
    }
  },
  yAxis: {
    type: "value",
    min: 0,
    max: 40,
    interval: 10,
    axisLine: {
      show: false
    },
    axisTick: {
      show: false
    },
    axisLabel: {
      show: false,
      color: "rgba(0, 0, 0, 0.9)",
      fontSize: 12,
      margin: 0
    },
    splitLine: {
      lineStyle: {
        color: "#E7E7E7",
        type: "dashed"
      }
    }
  },
  series: (props.chartData.series || []).map((item) => ({
    name: item.name,
    type: "line",
    smooth: true,
    symbol: "circle",
    symbolSize: 8,
    data: (item.data || []).map((point) => point.value),
    lineStyle: {
      width: 2,
      color: "#3562EC"
    },
    itemStyle: {
      color: "#6689F3",
      borderColor: "#FFFFFF",
      borderWidth: 1,
      shadowBlur: 4,
      shadowColor: "rgba(54, 110, 244, 0.2)"
    },
    areaStyle: {
      color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
        { offset: 0, color: "rgba(201, 213, 255, 0.9)" },
        { offset: 1, color: "rgba(201, 213, 255, 0)" }
      ])
    }
  }))
}));

const renderChart = () => {
  if (!chartRef.value) return;
  if (!chartInstance) {
    chartInstance = echarts.init(chartRef.value);
  }
  chartInstance.setOption(option.value, true);
};

const resizeChart = () => {
  chartInstance?.resize();
};

watch(
  () => props.chartData,
  () => {
    nextTick(renderChart);
  },
  { deep: true }
);

onMounted(() => {
  nextTick(() => {
    renderChart();
    resizeObserver = new ResizeObserver(resizeChart);
    if (chartRef.value) {
      resizeObserver.observe(chartRef.value);
    }
    window.addEventListener("resize", resizeChart);
  });
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
  window.removeEventListener("resize", resizeChart);
  chartInstance?.dispose();
  chartInstance = null;
});
</script>

<template>
  <div class="turnaround-chart">
    <div class="turnaround-chart-unit">单位：{{ chartData.unit }}</div>
    <div class="turnaround-chart-canvas-wrap">
      <div class="turnaround-y-axis-labels" aria-hidden="true">
        <span v-for="label in yAxisLabels" :key="label" class="turnaround-y-axis-label">
          {{ label }}
        </span>
      </div>
      <div ref="chartRef" class="turnaround-chart-canvas" />
    </div>
  </div>
</template>

<style scoped lang="scss">
.turnaround-chart {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 12px;
  width: 100%;
  height: 100%;
  min-height: 220px;
  padding-top: 4px;
  box-sizing: border-box;
}

.turnaround-chart-unit {
  flex: 0 0 20px;
  height: 20px;
  color: rgba(0, 0, 0, 0.9);
  font-size: 12px;
  line-height: 20px;
  text-align: left;
}

.turnaround-chart-canvas-wrap {
  position: relative;
  flex: 1 1 0;
  width: 100%;
  min-height: 0;
}

.turnaround-y-axis-labels {
  position: absolute;
  top: 10px;
  bottom: 14px;
  left: 0;
  z-index: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: flex-end;
  width: 20px;
  color: rgba(0, 0, 0, 0.9);
  font-size: 12px;
  line-height: 20px;
  pointer-events: none;
}

.turnaround-y-axis-label {
  display: block;
  width: 20px;
  text-align: right;
}

.turnaround-chart-canvas {
  width: 100%;
  height: 100%;
}
</style>
