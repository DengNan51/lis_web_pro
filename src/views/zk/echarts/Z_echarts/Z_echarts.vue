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
      xAxisData: [], // X轴数据
      yAxisData: null, // Y轴数据：null | 数字数组[1,2,3...] | 对象数组[{label:'-3SD',value:1,color:'red'}]
      series: [], // 折线数据：[{name:'质控物1',data:[...],symbol:'circle'}]
      markLines: [] // 水平参考线：[{label:'-3SD',value:1,color:'red'}]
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

  // 处理Y轴数据
  let yAxisConfig = {};
  const yAxisData = props.chartData.yAxisData;

  if (yAxisData && Array.isArray(yAxisData) && yAxisData.length > 0) {
    // 判断是对象数组还是普通数组
    if (typeof yAxisData[0] === "object" && yAxisData[0].label !== undefined) {
      // 对象数组：[{label:'-3SD', value:1, color:'red'}, ...]
      const labels = yAxisData.map((item) => item.label);
      const values = yAxisData.map((item) => item.value);

      // 计算Y轴范围：Y轴从0开始（X轴在-3SD下方），顶部到封顶线位置
      const minValue = Math.min(...values);  // 1
      const maxValue = Math.max(...values);  // 7
      const intervalValue = values.length > 1 ? (maxValue - minValue) / (values.length - 1) : 1;
      
      yAxisConfig = {
        type: "value",
        min: 0, // X轴在底部，Y轴从0开始（-3SD下方）
        max: maxValue + intervalValue, // 顶部到封顶线位置（Y=8），不再留空
        interval: intervalValue,
        axisLabel: {
          formatter: (value) => {
            // 根据数值找到对应的标签
            const item = yAxisData.find((d) => Math.abs(d.value - value) < 0.01);
            return item ? item.label : ""; // 显示所有标签，包括靶值
          }
        },
        axisLine: {
          show: true, // 显示Y轴线
          lineStyle: {
            color: "#333"
          }
        },
        axisTick: {
          show: false // 隐藏刻度线，避免在参考线位置出现多余的刻度标记
        },
        splitLine: {
          show: false // 隐藏默认网格线，使用自定义参考线
        }
      };
    } else {
      // 普通数字数组：[1, 2, 3, 4, ...]
      yAxisConfig = {
        type: "value",
        min: Math.min(...yAxisData),
        max: Math.max(...yAxisData),
        axisLabel: {
          formatter: "{value}"
        },
        axisLine: {
          show: true
        },
        axisTick: {
          show: false
        }
      };
    }
  } else {
    // 默认配置
    yAxisConfig = {
      type: "value",
      axisLabel: {
        formatter: "{value}"
      },
      axisLine: {
        show: true
      },
      axisTick: {
        show: false
      }
    };
  }

  // 构建水平参考线配置
  const markLineData = (props.chartData.markLines || []).map((line) => ({
    yAxis: line.value,
    label: {
      show: false // 不显示参考线标签，只显示Y轴刻度标签
    },
    lineStyle: {
      color: line.color || "#333",
      width: line.label === "靶值" ? 2 : 1, // 靶值线加粗
      type: "solid"
    }
  }));

  // 自动添加顶部封顶线（灰色）
  if (yAxisData && Array.isArray(yAxisData) && yAxisData.length > 0 && typeof yAxisData[0] === "object") {
    const values = yAxisData.map((item) => item.value);
    const maxValue = Math.max(...values);  // 7
    const minValue = Math.min(...values);  // 1
    const intervalValue = values.length > 1 ? (maxValue - minValue) / (values.length - 1) : 1;  // 1
    
    markLineData.push({
      yAxis: maxValue + intervalValue, // 在最大值大一个刻度位置（Y=8）
      label: {
        show: false
      },
      lineStyle: {
        color: "#999999", // 灰色
        width: 1,
        type: "solid"
      }
    });
  }

  const option = {
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "cross"
      }
    },
    legend: {
      data: props.chartData.series?.map((s) => ({
        name: s.name,
        icon: s.symbol || "circle" // legend图标与series的symbol匹配
      })) || [],
      top: 10
    },
    grid: {
      left: "4%",
      right: "4%",
      bottom: "2%",
      top: "6%",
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
        ...yAxisConfig,
        position: "left"
      },
      {
        type: "value",
        position: "right",
        min: yAxisConfig.min,
        max: yAxisConfig.max,
        interval: yAxisConfig.interval,
        axisLine: {
          show: true,
          lineStyle: {
            color: "#333"
          }
        },
        axisTick: {
          show: false // 隐藏刻度线
        },
        axisLabel: {
          show: true,
          formatter: (value) => {
            // 右侧Y轴也显示相同的标签（包括靶值）
            if (yAxisData && Array.isArray(yAxisData) && yAxisData.length > 0 && typeof yAxisData[0] === "object") {
              const item = yAxisData.find((d) => Math.abs(d.value - value) < 0.01);
              return item ? item.label : "";
            }
            return value;
          }
        },
        splitLine: {
          show: false
        }
      }
    ],
    series: (props.chartData.series || []).map((item, index) => ({
      name: item.name,
      type: "line",
      data: item.data,
      yAxisIndex: 0, // 所有系列都使用左侧Y轴
      itemStyle: {
        color: item.color || "#5470c6"
      },
      lineStyle: {
        color: item.color || "#5470c6",
        width: 2
      },
      connectNulls: false, // 不连接空值
      symbol: item.symbol || "circle", // 支持自定义标记符号：circle, triangle, diamond, rect等
      symbolSize: 8,
      // 只在第一个系列上显示参考线（避免重复）
      markLine: index === 0 && markLineData.length > 0 ? {
        silent: true,
        symbol: "none",
        data: markLineData
      } : undefined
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
