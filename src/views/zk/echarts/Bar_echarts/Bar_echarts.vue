<!-- 柱状图组件 - 质控状态统计 -->
<template>
  <div ref="bar_echarts" class="bar-echarts-container" :style="{ width: props.width, height: props.height }"></div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from "vue";
import * as echarts from "echarts";

/**
 * Props定义 - 只保留核心数据
 * @param {String} title - 图表标题
 * @param {Array} xAxisData - X轴数据（可选，实际会从 series 中提取仪器名称）
 * @param {Array} series - 系列数据，格式：
 *   [
 *     {
 *       name: "仪器一",
 *       yqId: "1",
 *       data: [
 *         { label: "在控", value: 120, date: "2025-01", operator: "张三", remark: "运行正常" },
 *         { label: "失控", value: 5, ... },
 *         { label: "警告", value: 10, ... },
 *         { label: "未做质控", value: 2, ... }
 *       ]
 *     },
 *     ...
 *   ]
 * @param {Number} defaultIndex - 默认选中的仪器索引（从0开始），默认为0
 *
 * 功能说明：
 * - 自动将仪器分组数据转换为状态分组数据（X轴：仪器名称，Legend：状态名称）
 * - 根据 defaultIndex 默认选中对应的仪器，背景高亮显示
 * - 点击其他仪器会切换高亮目标
 * - 点击已选中的仪器不会取消高亮（始终保持一个仪器选中）
 *
 * Events:
 * @event click - 点击柱子时触发
 *   - params: ECharts 原始 params 对象 + yqdata（选中仪器的完整数据）
 *   - params.yqdata: { name, yqId, data: [...] }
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
  // 默认选中的仪器索引（从0开始）
  defaultIndex: {
    type: Number,
    default: 0
  }
});

const emit = defineEmits(["click"]);

const bar_echarts = ref(null);
let myChart = null;
let resizeTimer = null;

// 当前高亮的仪器索引（X轴索引），使用 ref 使其响应式
const currentHighlightedIndex = ref(props.defaultIndex); // 使用传入的 defaultIndex 或默认第一个

/**
 * 数据转换：将仪器分组的数据转换为状态分组的数据
 * 输入：series = [{ name: "仪器一", data: [{ label: "在控", value: 120 }, ...] }, ...]
 * 输出：{ xAxisData: ["仪器一", "仪器二", ...], series: [{ name: "在控", data: [120, 5, ...] }, ...] }
 */
const transformData = () => {
  // 从原始 series 中提取仪器名称作为 X 轴数据
  const xAxisData = props.series.map(item => item.name);
  
  // 获取所有状态标签（从第一个仪器的数据中提取）
  const statusLabels = props.series[0]?.data?.map(d => d.label) || [];
  
  // 按状态重组数据
  const transformedSeries = statusLabels.map((label, labelIndex) => {
    return {
      name: label, // 状态名称（在控、失控、警告、未做质控）
      type: "bar",
      data: props.series.map(instrument => {
        const dataItem = instrument.data[labelIndex];
        return dataItem || 0;
      }),
      barMaxWidth: 40,
      label: {
        show: false,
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
    };
  });
  
  return { xAxisData, series: transformedSeries };
};

/**
 * 初始化或更新图表
 */
const initOrUpdateChart = () => {
  if (!bar_echarts.value) return;

  if (!myChart) {
    myChart = echarts.init(bar_echarts.value);
  }
  
  // 转换数据
  const { xAxisData, series } = transformData();

  // ============================================
  // 图表配置 - 所有样式和配置都在这里统一修改
  // ============================================
  const option = {
    // 标题配置
    title: {
      text: props.title,
      left: "3%",
      top: "3%",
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
      top: "3%",
      right: "3%",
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
        type: "none" // 阴影指示器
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
          const displayValue = typeof dataValue === "object" && dataValue !== null ? dataValue.value : dataValue;
          total += displayValue || 0;

          result += `
            <div style="display: flex; align-items: center; margin: 3px 0;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${item.color}; margin-right: 5px;"></span>
              <span style="flex: 1;">${item.seriesName}:</span>
              <span style="font-weight: bold; margin-left: 10px;">${displayValue || 0}</span>
            </div>`;

          // 收集额外信息（从第一个有数据的对象中获取）
          if (!hasExtraInfo && typeof dataValue === "object" && dataValue !== null) {
            if (dataValue.date) extraInfo.date = dataValue.date;
            if (dataValue.operator) extraInfo.operator = dataValue.operator;
            if (dataValue.remark) extraInfo.remark = dataValue.remark;
            if (Object.keys(extraInfo).length > 0) hasExtraInfo = true;
          }
        });

        // result += `
        //   <div style="border-top: 1px solid #666; margin-top: 5px; padding-top: 5px; font-weight: bold;">
        //     总计: ${total}
        //   </div>`;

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
      left: "5%",
      right: "5%",
      top: "25%",
      bottom: "6%"
      // containLabel: true
    },

    // X轴配置
    xAxis: {
      type: "category",
      data: xAxisData, // 使用转换后的数据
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
        // rotate: xAxisData.length > 6 ? 30 : 0
      }
    },

    // Y轴配置
    yAxis: {
      type: "value",
      name: "项目数",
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

    // 系列配置 - 使用转换后的数据
    series: series
  };

  myChart.setOption(option, true);

  // 清除之前的 graphic 元素
  myChart.setOption({
    graphic: {
      $action: "replace",
      elements: []
    }
  });

  // 如果有选中的仪器，绘制背景矩形
  if (currentHighlightedIndex.value !== null) {
    // 延迟一帧，确保图表已经渲染完成
    nextTick(() => {

      //绘制背景矩形
      const grid = myChart.getModel().getComponent("grid", 0);

      // 获取网格区域信息
      const gridRect = grid.coordinateSystem.getRect();
      const gridLeft = gridRect.x;
      const gridTop = gridRect.y;
      const gridWidth = gridRect.width;
      const gridHeight = gridRect.height;

      // 计算每个分类的宽度
      const categoryCount = xAxisData.length;
      const categoryWidth = gridWidth / categoryCount;

      // 计算选中仪器的背景矩形位置
      const highlightIndex = currentHighlightedIndex.value;
      const rectX = gridLeft + highlightIndex * categoryWidth;
      const rectY = gridTop;
      const rectWidth = categoryWidth;
      const rectHeight = gridHeight;

      // 设置 graphic 元素
      myChart.setOption({
        graphic: {
          $action: "replace",
          elements: [
            {
              type: "rect",
              z: 0, // 层级 0，在柱子下方
              shape: {
                x: rectX,
                y: rectY,
                width: rectWidth,
                height: rectHeight
              },
              style: {
                fill: "rgba(0, 0, 0, 0.08)" // 灰色背景
              },
              silent: true // 不响应鼠标事件
            }
          ]
        }
      });
    });
  }

  // 点击事件处理
  myChart.off("click"); // 先移除之前的点击事件
  myChart.on("click", (params) => {
    // 如果点击的是柱子（有 dataIndex）
    if (params.componentType === "series" && params.dataIndex !== undefined) {
      const clickedIndex = params.dataIndex; // X轴索引（代表哪个仪器）

      // 只切换到新的仪器，不取消高亮
      if (currentHighlightedIndex.value !== clickedIndex) {
        currentHighlightedIndex.value = clickedIndex;
        // 重新渲染图表以应用背景高亮
        initOrUpdateChart();
      }
      
      // 获取选中仪器的完整数据
      const selectedInstrument = props.series[clickedIndex];
      
      // 扩展 params 对象，添加选中仪器的数据
      const extendedParams = {
        ...params,
        yqdata: selectedInstrument // 添加仪器完整数据
      };
      
      // 触发 click 事件，传递扩展后的 params
      emit("click", extendedParams);
    }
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
      //重新绘制背景矩形
      initOrUpdateChart();
    }
  }, 200);
};

// 组件挂载
onMounted(() => {
  nextTick(() => {
    initOrUpdateChart();
    // 延迟一帧确保初始背景矩形能正确绘制
    setTimeout(() => {
      if (currentHighlightedIndex.value !== null && myChart) {
        initOrUpdateChart();
      }
    }, 100);
  });
  window.addEventListener("resize", handleResize);
});

// 监听数据变化
watch(
  () => [props.title, props.xAxisData, props.series],
  () => {
    currentHighlightedIndex.value = props.defaultIndex; // 数据变化时重置为默认仪器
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
