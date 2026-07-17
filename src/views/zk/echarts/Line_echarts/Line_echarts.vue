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
      // 注意：不再使用 xAxisData，X 轴数据从 series.data 中提取
      series: [], // 折线数据：[{name:'系列1',data:[{value,date,batch,user}]}]
      echartsConfig: {} // 图表配置（包含 xAxisType: 'date'|'batch'）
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

  // 获取配置，提供默认值
  const config = props.chartData.echartsConfig || {};
  const xAxisType = config.xAxisType || 'date'; // X轴类型：'date'-日期 | 'batch'-批次号
  const showLegend = config.showLegend !== undefined ? config.showLegend : true;
  const showSplitLine = config.showSplitLine !== undefined ? config.showSplitLine : true;
  const smooth = config.smooth !== undefined ? config.smooth : false;
  const showSymbol = config.showSymbol !== undefined ? config.showSymbol : true;
  const showArea = config.showArea !== undefined ? config.showArea : false;
  const showCrossLine = config.showCrossLine !== undefined ? config.showCrossLine : true;
  const connectNulls = config.connectNulls !== undefined ? config.connectNulls : false;
  const splitLineColor = config.splitLineColor || '#e0e0e0';

  // 从 series.data 中提取 X 轴数据（使用第一个 series）
  // let xAxisCategories = [];
  // if (props.chartData.series && props.chartData.series.length > 0) {
  //   const firstSeries = props.chartData.series[0];
  //   if (firstSeries.data && Array.isArray(firstSeries.data)) {
  //     xAxisCategories = firstSeries.data.map((dataItem, index) => {
  //       if (dataItem === null || dataItem === undefined) {
  //         return index.toString(); // 空值使用索引
  //       }
        
  //       if (typeof dataItem === 'object') {
  //         // 根据 xAxisType 选择显示 date 或 batch
  //         if (xAxisType === 'batch') {
  //           return dataItem.batch !== undefined ? dataItem.batch : (index + 1);
  //         } else {
  //           // 默认使用 date
  //           return dataItem.date || (index + 1);
  //         }
  //       }
        
  //       // 简单数值类型，使用索引
  //       return index.toString();
  //     });
  //   }
  // }

  const option = {
    tooltip: {
      trigger: showCrossLine ? "axis" : "item", // 触发类型
      axisPointer: showCrossLine ? {
        type: "cross", // 十字准星
        crossStyle: {
          color: "#999"
        }
      } : undefined,
      enterable: true, // 允许鼠标移入 tooltip 内部进行滚动和交互
      confine: false, // 不限制在图表区域内，避免高 tooltip 在 canvas 内出现滚动条
      appendToBody: true // 挂载到 body，避免父容器 overflow 裁剪 tooltip
    },
    legend: {
      show: showLegend,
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
      data: props.chartData.xAxisData, // 从 series.data 中提取的 X 轴数据
      splitLine: {
        show: showSplitLine,
        lineStyle: {
          color: splitLineColor,
          type: 'solid'
        }
      }
    },
    yAxis: {
      type: props.chartData.yAxisData && props.chartData.yAxisData.length > 0 ? "category" : "value",
      show: true,
      ...(props.chartData.yAxisData && props.chartData.yAxisData.length > 0 ? { data: props.chartData.yAxisData } : {}),
      axisLine: {
        show: true
      },
      axisTick: {
        show: true
      },
      axisLabel: {
        show: true
      },
      splitLine: {
        show: showSplitLine,
        lineStyle: {
          color: splitLineColor,
          type: 'solid'
        }
      }
    },
    series: (props.chartData.series || []).map((item) => ({
      name: item.name,
      type: "line",
      // 数据处理：支持对象数组（{value, date, batch, user}）和简单数组（[1, 2, 3]）
      data: (item.data || []).map((dataItem) => {
        // 如果是对象格式，提取 value 字段
        if (typeof dataItem === 'object' && dataItem !== null && dataItem.value !== undefined) {
          return dataItem.value;
        }
        // 如果是简单数值或 null，直接返回
        return dataItem;
      }),
      smooth: smooth,
      symbol: showSymbol ? 'circle' : 'none',
      symbolSize: showSymbol ? 6 : 0,
      connectNulls: connectNulls,
      areaStyle: showArea ? {} : undefined,
      itemStyle: {
        color: item.color
      },
      lineStyle: {
        color: item.color,
        width: 2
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
