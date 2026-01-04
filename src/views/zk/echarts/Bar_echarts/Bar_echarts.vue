<!-- 柱状图组件 - 质控状态统计 -->
<template>
  <div ref="bar_echarts" class="bar-echarts-container" :style="{width:props.width,height:props.height}"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from "vue";
import * as echarts from "echarts";

/**
 * Props定义 - 只保留核心数据
 * @param {String} title - 图表标题
 * @param {Array} xAxisData - X轴数据（仪器名称或时间）
 * @param {Array} series - 系列数据 [{ name, data }]
 */
const props = defineProps({
  // 图表标题
  title: {
    type: String,
    default: "质控状态统计"
  },
  // X轴数据
  xAxisData: {
    type: Array,
    required: true,
    default: () => []
  },
  // 系列数据
  series: {
    type: Array,
    required: true,
    default: () => []
  },
    width: {
    type: String,
    default: ""
  },
    height: {
    type: String,
    default: ""
  },
});

const emit = defineEmits(["click"]);

const bar_echarts = ref(null);
let myChart = null;
let resizeTimer = null;

/**
 * 初始化或更新图表
 */
const initOrUpdateChart = () => {
  if (!bar_echarts.value) return;

  if (!myChart) {
    myChart = echarts.init(bar_echarts.value);
  }

  // ============================================
  // 图表配置 - 所有样式和配置都在这里统一修改
  // ============================================
  const option = {
    // 标题配置
    title: {
      text: props.title,
      left: '3%',
      top: '3%',
      textStyle: {
        fontSize: 16,
        fontWeight: "600",
        color: "#2c3e50"
      }
    },
    
    // 颜色方案（固定配置）
    color: ["#67C23A", "#F56C6C", "#E6A23C", "#909399", "#C0C4CC"],
    
    // 图例配置
    legend: {
      show: true,
      top: '3%',
      right: '3%',
      itemWidth: 20,
      itemHeight: 14,
      textStyle: {
        fontSize: 12,
        color: "#606266"
      }
    },
    
    // 提示框配置
    tooltip: {
      trigger: "axis",
      axisPointer: {
        type: "shadow"
      },
      backgroundColor: "rgba(50, 50, 50, 0.9)",
      borderColor: "#333",
      borderWidth: 1,
      textStyle: {
        color: "#fff",
        fontSize: 12
      },
      formatter: (params) => {
        if (!params || params.length === 0) return "";
        
        let result = `<div style="padding: 5px;">
          <div style="font-weight: bold; margin-bottom: 8px; font-size: 13px;">${params[0].axisValue}</div>`;

        let total = 0;
        let hasExtraInfo = false;
        let extraInfo = {};
        
        params.forEach((item) => {
          const dataValue = item.data;
          const displayValue = typeof dataValue === 'object' && dataValue !== null ? dataValue.value : dataValue;
          total += displayValue || 0;
          
          result += `
            <div style="display: flex; align-items: center; margin: 3px 0;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${item.color}; margin-right: 5px;"></span>
              <span style="flex: 1;">${item.seriesName}:</span>
              <span style="font-weight: bold; margin-left: 10px;">${displayValue || 0}</span>
            </div>`;
          
          // 收集额外信息（从第一个有数据的对象中获取）
          if (!hasExtraInfo && typeof dataValue === 'object' && dataValue !== null) {
            if (dataValue.date) extraInfo.date = dataValue.date;
            if (dataValue.operator) extraInfo.operator = dataValue.operator;
            if (dataValue.remark) extraInfo.remark = dataValue.remark;
            if (Object.keys(extraInfo).length > 0) hasExtraInfo = true;
          }
        });

        result += `
          <div style="border-top: 1px solid #666; margin-top: 5px; padding-top: 5px; font-weight: bold;">
            总计: ${total}
          </div>`;
        
        // 显示额外信息
        if (hasExtraInfo) {
          result += `<div style="border-top: 1px solid #666; margin-top: 5px; padding-top: 5px; font-size: 11px;">`;
          if (extraInfo.date) {
            result += `<div style="margin: 2px 0;">日期: ${extraInfo.date}</div>`;
          }
          if (extraInfo.operator) {
            result += `<div style="margin: 2px 0;">操作者: ${extraInfo.operator}</div>`;
          }
          if (extraInfo.remark) {
            result += `<div style="margin: 2px 0;">备注: ${extraInfo.remark}</div>`;
          }
          result += `</div>`;
        }
        
        result += `</div>`;
        return result;
      }
    },
    
    // 网格配置
    grid: {
      left: '5%',
      right: '5%',
      top: '25%',
      bottom: '6%',
      // containLabel: true
    },
    
    // X轴配置
    xAxis: {
      type: "category",
      data: props.xAxisData,
      axisTick: {
        show: false
      },
      axisLine: {
        lineStyle: {
          color: "#333",
          width: 1
        }
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12,
        interval: 0,
        rotate: props.xAxisData.length > 6 ? 30 : 0
      }
    },
    
    // Y轴配置
    yAxis: {
      type: "value",
      name: "次数",
      nameTextStyle: {
        color: "#606266",
        fontSize: 12,
        padding: [0, 0, 0, -10]
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: "#333",
          width: 1
        }
      },
      axisTick: {
        show: true,
        lineStyle: {
          color: "#333",
          width: 1
        }
      },
      axisLabel: {
        color: "#606266",
        fontSize: 12
      },
      splitLine: {
        lineStyle: {
          color: "#E4E7ED",
          type: "dashed"
        }
      },
      minInterval: 1
    },
    
    // 系列配置
    series: props.series.map((item) => ({
      name: item.name,
      type: "bar",
      // 数据处理：支持对象数组（{value, date, operator, remark...}）和简单数组（[1, 2, 3]）
      data: (item.data || []).map((dataItem) => {
        // 如果是对象格式，直接返回（保留所有字段用于 tooltip）
        if (typeof dataItem === 'object' && dataItem !== null) {
          return dataItem;
        }
        // 如果是简单数值，直接返回
        return dataItem;
      }),
      barMaxWidth: 40,
      label: {
        show: false, // 如需显示数据标签，改为true
        position: "top",
        fontSize: 11,
        color: "#606266"
      },
      emphasis: {
        focus: "series",
        itemStyle: {
          shadowBlur: 10,
          shadowColor: "rgba(0, 0, 0, 0.3)"
        }
      },
      itemStyle: {
        borderRadius: [4, 4, 0, 0]
      }
    }))
  };

  myChart.setOption(option, true);
  
  // 点击事件
  myChart.off("click");
  myChart.on("click", (params) => {
    emit("click", params);
  });
};

// 窗口大小变化处理（防抖）
const handleResize = () => {
  if (resizeTimer) {
    clearTimeout(resizeTimer);
  }
  resizeTimer = setTimeout(() => {
    if (myChart) {
      myChart.resize();
    }
  }, 100);
};

// 组件挂载
onMounted(() => {
  nextTick(() => {
    initOrUpdateChart();
  });
  window.addEventListener("resize", handleResize);
});

// 监听数据变化
watch(
  () => [props.title, props.xAxisData, props.series],
  () => {
    initOrUpdateChart();
  },
  { deep: true }
);

// 组件卸载
onUnmounted(() => {
  if (resizeTimer) {
    clearTimeout(resizeTimer);
  }
  if (myChart) {
    myChart.dispose();
    myChart = null;
  }
  window.removeEventListener("resize", handleResize);
});
</script>

<style scoped>
/* 图表容器尺寸 */
.bar-echarts-container {
  width: 100%;
  height: 100%;
  /* min-width: 400px;
  min-height: 500px; */
}
</style>
