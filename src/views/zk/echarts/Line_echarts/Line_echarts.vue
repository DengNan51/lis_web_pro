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
      trigger: "axis", //触发类型：axis：坐标轴触发，item：数据项触发
      axisPointer: { //坐标轴指示器
        type: "cross", //十字准星 还有其它模式：line, shadow, cross
        crossStyle: {
          color: "#999" //十字准星颜色
        }
      }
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
      type: "category", //坐标轴类型：category：类目轴，value：数值轴
      boundaryGap: false,
      data: props.chartData.xAxisData || []
    },
    yAxis: {
      // 如果传入yAxisData则使用类目轴，否则使用数值轴自动计算
      type: props.chartData.yAxisData && props.chartData.yAxisData.length > 0 ? "category" : "value",//category：类目轴，value：数值轴
      show: true,
      // 只有类目轴才需要data属性
      ...(props.chartData.yAxisData && props.chartData.yAxisData.length > 0 ? { data: props.chartData.yAxisData } : {}),
      axisLine: {
        show: true //显示y轴线
      },
      axisTick: {
        show: true //显示y轴刻度
      },
      axisLabel: {
        show: true //显示y轴标签
      },
      splitLine: {
        show: true //显示y轴分割线
      }
    },
    series: (props.chartData.series || []).map((item) => ({
      name: item.name,
      type: "line",
      data: item.data,
      smooth: true,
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
