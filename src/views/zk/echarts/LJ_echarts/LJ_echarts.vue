<template>
  <div>
    <div id="LJ_echarts" ref="LJ_echarts"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from "vue";
import * as echarts from "echarts";

/**
 * Props定义 - 后端传入的数据格式
 * @param {String} qcName - 质控物名称
 * @param {Number} target - 靶值
 * @param {Number} sd - 标准差
 * @param {Array} qcData - 质控数据点数组 [{ index: 序号, value: 测量值, date: 日期(可选) }]
 * @param {Object} rules - 质控规则配置（可选）
 * @param {Object} colors - 颜色配置（可选）
 */
const props = defineProps({
  // 质控物名称
  qcName: {
    type: String,
    default: "质控物1"
  },
  // 靶值
  target: {
    type: Number,
    required: true,
    default: 5.12
  },
  // 标准差
  sd: {
    type: Number,
    required: true,
    default: 0.256
  },
  // 质控数据点
  qcData: {
    type: Array,
    required: true,
    default: () => []
  },
  // 质控规则配置（动态）
  rules: {
    type: Object,
    default: () => ({
      // 失控规则（红色区域）
      outOfControl: {
        upper: 3, // 上限：target + 3*sd
        lower: -3, // 下限：target - 3*sd
        enabled: true //是否启用
      },
      // 警告规则（橙色区域）
      warning: {
        upper: 2, // 上限：target + 2*sd
        lower: -2, // 下限：target - 2*sd
        enabled: true
      },
      // 注意规则（灰色线）
      attention: {
        upper: 1,
        lower: -1,
        enabled: true
      }
    })
  },
  // 颜色配置（动态）
  colors: {
    type: Object,
    default: () => ({
      outOfControl: "#E53935", // 失控区域颜色（红色）
      warning: "#FF9933", // 警告区域颜色（橙色）
      normal: "#6CB542", // 正常区域颜色（绿色）
      target: "#6CB542", // 靶值线颜色（绿色）
      attention: "#666" // 注意线颜色（灰色）
    })
  }
});

const LJ_echarts = ref(null);
let myChart = null;

/**
 * 根据值判断所在区域（动态配置）
 * 逻辑：从最严格的规则开始检查
 * @param {Number} value - 测量值
 * @param {Number} target - 靶值
 * @param {Number} sd - 标准差
 * @param {Object} rules - 质控规则
 * @returns {String} 'normal', 'warning', 'outOfControl'
 */
const getZone = (value, target, sd, rules) => {
  const sdCount = Math.abs(value - target) / sd; //计算该值相对于靶值偏移了多少个SD eg:sdCount=5.101-5.12/0.256=0.078

  
  // 从最严格的规则开始检查
  // 1. 检查是否达到或超出失控线（大于等于边界值就算失控）
  if (rules.outOfControl.enabled) {
    const outOfControlLimit = Math.abs(rules.outOfControl.upper); //失控线的上限 Math.abs()取绝对值
    if (sdCount >= outOfControlLimit) {
      return "outOfControl";
    }
  }

  // 2. 检查是否达到或超出警告线
  if (rules.warning.enabled) {
    const warningLimit = Math.abs(rules.warning.upper);
    if (sdCount >= warningLimit) {
      return "warning";
    }
  }

  // 3. 检查是否达到或超出注意线
  if (rules.attention.enabled) {
    const attentionLimit = Math.abs(rules.attention.upper);
    if (sdCount >= attentionLimit) {
      return "attention";
    }
  }

  // 正常区域
  return "normal";
};

/**
 * 根据区域获取颜色（动态配置）
 * @param {String} zone - 区域名称 eg:'outOfControl', 'warning', 'normal', 'target', 'attention'
 * @param {Object} colors - 颜色配置 eg:{outOfControl: '#E53935', warning: '#FF9933', normal: '#6CB542', target: '#6CB542', attention: '#666'}
 * @returns {String} 颜色值
 */
const getColorByZone = (zone, colors) => {
  return colors[zone] || colors.normal;
};

/**
 * 初始化或更新图表
 */
const initOrUpdateChart = () => {
  if (!LJ_echarts.value) return;

  if (!myChart) {
    myChart = echarts.init(LJ_echarts.value);
  }

  const { target, sd, qcName, qcData: data, rules, colors } = props; //解构赋值获取props中的值

  // 根据动态规则计算SD值
  const sdValues = {
    outOfControlPlus: target + Math.abs(rules.outOfControl.upper) * sd,
    outOfControlMinus: target + rules.outOfControl.lower * sd,
    warningPlus: target + Math.abs(rules.warning.upper) * sd,
    warningMinus: target + rules.warning.lower * sd,
    attentionPlus: target + Math.abs(rules.attention.upper) * sd,
    attentionMinus: target + rules.attention.lower * sd
  };

  // 为了兼容性，保留原有变量名
  const sd3Plus = sdValues.outOfControlPlus;
  const sd2Plus = sdValues.warningPlus;
  const sd1Plus = sdValues.attentionPlus;
  const sd1Minus = sdValues.attentionMinus;
  const sd2Minus = sdValues.warningMinus;
  const sd3Minus = sdValues.outOfControlMinus;

  // 计算数据的实际范围，用于自适应Y轴
  let dataMin = target;
  let dataMax = target;
  if (data && data.length > 0) {
    dataMin = Math.min(...data.map((item) => item.value)); //Math.min()取最小值
    dataMax = Math.max(...data.map((item) => item.value)); //Math.max()取最大值
  }

  // 计算Y轴范围和刻度
  // 确保Y轴刻度精确对应SD值位置

  // 1. 确定Y轴需要显示的范围（取数据范围和规则范围的最大值）
  const ruleMin = sdValues.outOfControlMinus; // 最外层规则的下限
  const ruleMax = sdValues.outOfControlPlus; // 最外层规则的上限

  // 2. Y轴范围：取数据范围和规则范围中较大的，并留0.5个SD的余量
  const yMin = Math.min(dataMin, ruleMin) - 0.5 * sd;
  const yMax = Math.max(dataMax, ruleMax) + 0.5 * sd;

  // 3. 将Y轴边界对齐到SD刻度（向下/向上取整到最近的SD倍数）
  const yMinAligned = Math.floor(yMin / sd) * sd + (target % sd);
  const yMaxAligned = Math.ceil(yMax / sd) * sd + (target % sd);

  // 4. 使用对齐后的值（确保刻度从靶值开始，以SD为间隔）
  const finalYMin = yMinAligned;
  const finalYMax = yMaxAligned;

  // 5. 刻度间隔固定为1个SD
  const yInterval = sd;

  // 准备X轴数据（从0开始到10）
  const xAxisData = [];
  for (let i = 0; i <= 10; i++) {
    xAxisData.push(i);
  }

  // 准备线段series，每段线根据终点颜色变化（使用动态配置）
  const lineSegments = [];
  for (let i = 0; i < data.length - 1; i++) {
    const currentPoint = data[i];
    const nextPoint = data[i + 1];
    const nextZone = getZone(nextPoint.value, target, sd, rules);
    const color = getColorByZone(nextZone, colors);

    // 创建一个只包含两个点的折线series
    lineSegments.push({
      type: "line",
      symbol: "none",
      lineStyle: {
        color: color,
        width: 3
      },
      data: [
        [currentPoint.index, currentPoint.value],
        [nextPoint.index, nextPoint.value]
      ],
      z: 5
    });
  }

  // 准备数据点（使用动态配置）
  const pointsData = data.map((item) => {
    const zone = getZone(item.value, target, sd, rules);
    const color = getColorByZone(zone, colors);
    return {
      value: [item.index, item.value],
      itemStyle: {
        color: color,
        borderColor: color,
        borderWidth: 2
      },
      label: {
        show: true,
        position: "top",
        formatter: () => item.value.toFixed(3),
        color: "#000",
        fontSize: 11,
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        padding: [2, 4],
        borderRadius: 2
      },
      // 存储额外信息用于tooltip
      date: item.date || "",
      index: item.index
    };
  });

  const option = {
    title: {
      text: qcName,
      left: 10,
      top: 10,
      textStyle: {
        fontSize: 14,
        fontWeight: "normal"
      }
    },
    grid: {
      left: 100,
      right: 100,
      top: 60,
      bottom: 60,
      containLabel: true
    },
    tooltip: {
      trigger: "item",
      formatter: (params) => {
        if (params.seriesName === "数据点" && params.data) {
          const { value, date, index } = params.data;
          let html = `序号: ${index}<br/>测量值: ${value[1].toFixed(3)}`;
          if (date) {
            html += `<br/>日期: ${date}`;
          }
          // 判断所在区域（使用动态配置）
          const zone = getZone(value[1], target, sd, rules);
          const zoneTextMap = {
            normal: "正常",
            warning: "警告",
            outOfControl: "失控"
          };
          const zoneColorMap = {
            normal: colors.normal,
            warning: colors.warning,
            outOfControl: colors.outOfControl
          };
          const zoneText = zoneTextMap[zone] || "未知";
          const zoneColor = zoneColorMap[zone] || "#000";
          html += `<br/>状态: <span style="color: ${zoneColor}; font-weight: bold;">${zoneText}</span>`;
          return html;
        }
        return "";
      }
    },
    xAxis: {
      type: "value",
      min: 0,
      max: 10,
      interval: 1,
      axisLine: {
        lineStyle: {
          color: "#000",
          width: 2
        }
      },
      axisTick: {
        show: true,
        lineStyle: {
          color: "#000",
          width: 2
        }
      },
      axisLabel: {
        color: "#000",
        fontSize: 12
      },
      splitLine: {
        show: false
      }
    },
    yAxis: [
      // 左侧Y轴
      {
        type: "value",
        position: "left",
        min: finalYMin,
        max: finalYMax,
        interval: yInterval,
        axisLine: {
          show: true,
          lineStyle: {
            color: "#000",
            width: 2
          }
        },
        axisTick: {
          show: true,
          lineStyle: {
            color: "#000",
            width: 2
          }
        },
        axisLabel: {
          color: "#000",
          fontSize: 11,
          formatter: (value) => {
            // 计算该刻度值相对于靶值偏移了多少个SD
            const sdOffset = (value - target) / sd;
            const tolerance = 0.01; // 容差

            // 检查是否接近失控线
            if (Math.abs(sdOffset - rules.outOfControl.upper) < tolerance && rules.outOfControl.enabled) {
              return `+${Math.abs(rules.outOfControl.upper)}SD\n${sdValues.outOfControlPlus.toFixed(3)}`;
            }
            if (Math.abs(sdOffset - rules.outOfControl.lower) < tolerance && rules.outOfControl.enabled) {
              return `${rules.outOfControl.lower}SD\n${sdValues.outOfControlMinus.toFixed(3)}`;
            }

            // 检查是否接近警告线
            if (Math.abs(sdOffset - rules.warning.upper) < tolerance && rules.warning.enabled) {
              return `+${Math.abs(rules.warning.upper)}SD\n${sdValues.warningPlus.toFixed(3)}`;
            }
            if (Math.abs(sdOffset - rules.warning.lower) < tolerance && rules.warning.enabled) {
              return `${rules.warning.lower}SD\n${sdValues.warningMinus.toFixed(3)}`;
            }

            // 检查是否接近注意线
            if (Math.abs(sdOffset - rules.attention.upper) < tolerance && rules.attention.enabled) {
              return `+${Math.abs(rules.attention.upper)}SD\n${sdValues.attentionPlus.toFixed(3)}`;
            }
            if (Math.abs(sdOffset - rules.attention.lower) < tolerance && rules.attention.enabled) {
              return `${rules.attention.lower}SD\n${sdValues.attentionMinus.toFixed(3)}`;
            }

            // 检查是否是靶值
            if (Math.abs(sdOffset) < tolerance) {
              return `靶值\n${target.toFixed(3)}`;
            }

            // 其他刻度只显示数值
            return value.toFixed(3);
          }
        },
        splitLine: {
          show: false
        }
      },
      // 右侧Y轴
      {
        type: "value",
        position: "right",
        min: finalYMin,
        max: finalYMax,
        interval: yInterval,
        axisLine: {
          show: true,
          lineStyle: {
            color: "#000",
            width: 2
          }
        },
        axisTick: {
          show: true,
          lineStyle: {
            color: "#000",
            width: 2
          }
        },
        axisLabel: {
          color: "#000",
          fontSize: 11,
          formatter: (value) => {
            // 计算该刻度值相对于靶值偏移了多少个SD
            const sdOffset = (value - target) / sd;
            const tolerance = 0.01;

            // 检查是否接近失控线
            if (Math.abs(sdOffset - rules.outOfControl.upper) < tolerance && rules.outOfControl.enabled) {
              return `+${Math.abs(rules.outOfControl.upper)}SD\n${sdValues.outOfControlPlus.toFixed(3)}`;
            }
            if (Math.abs(sdOffset - rules.outOfControl.lower) < tolerance && rules.outOfControl.enabled) {
              return `${rules.outOfControl.lower}SD\n${sdValues.outOfControlMinus.toFixed(3)}`;
            }

            // 检查是否接近警告线
            if (Math.abs(sdOffset - rules.warning.upper) < tolerance && rules.warning.enabled) {
              return `+${Math.abs(rules.warning.upper)}SD\n${sdValues.warningPlus.toFixed(3)}`;
            }
            if (Math.abs(sdOffset - rules.warning.lower) < tolerance && rules.warning.enabled) {
              return `${rules.warning.lower}SD\n${sdValues.warningMinus.toFixed(3)}`;
            }

            // 检查是否接近注意线
            if (Math.abs(sdOffset - rules.attention.upper) < tolerance && rules.attention.enabled) {
              return `+${Math.abs(rules.attention.upper)}SD\n${sdValues.attentionPlus.toFixed(3)}`;
            }
            if (Math.abs(sdOffset - rules.attention.lower) < tolerance && rules.attention.enabled) {
              return `${rules.attention.lower}SD\n${sdValues.attentionMinus.toFixed(3)}`;
            }

            // 检查是否是靶值
            if (Math.abs(sdOffset) < tolerance) {
              return `靶值\n${target.toFixed(3)}`;
            }

            return value.toFixed(3);
          }
        },
        splitLine: {
          show: false
        }
      }
    ],
    series: [
      // Y轴顶部灰色边界线
      {
        name: "Y轴上边界",
        type: "line",
        symbol: "none",
        lineStyle: {
          color: "#CCCCCC",
          width: 1,
          type: "solid"
        },
        data: [
          [0, finalYMax],
          [10, finalYMax]
        ],
        yAxisIndex: 0,
        silent: true, // 不响应鼠标事件
        z: 0 // 置于底层
      },
      // Y轴底部灰色边界线
      {
        name: "Y轴下边界",
        type: "line",
        symbol: "none",
        lineStyle: {
          color: "#CCCCCC",
          width: 1,
          type: "solid"
        },
        data: [
          [0, finalYMin],
          [10, finalYMin]
        ],
        yAxisIndex: 0,
        silent: true,
        z: 0
      },
      // 失控上限线（动态颜色）
      ...(rules.outOfControl.enabled
        ? [
            {
              name: `+${Math.abs(rules.outOfControl.upper)}SD参考线`,
              type: "line",
              symbol: "none",
              lineStyle: {
                color: colors.outOfControl,
                width: 2
              },
              data: [
                [0, sd3Plus],
                [10, sd3Plus]
              ],
              yAxisIndex: 0
            }
          ]
        : []),
      // 警告上限线（动态颜色）
      ...(rules.warning.enabled
        ? [
            {
              name: `+${Math.abs(rules.warning.upper)}SD参考线`,
              type: "line",
              symbol: "none",
              lineStyle: {
                color: colors.warning,
                width: 2
              },
              data: [
                [0, sd2Plus],
                [10, sd2Plus]
              ],
              yAxisIndex: 0
            }
          ]
        : []),
      // 注意上限线（动态颜色）
      ...(rules.attention.enabled
        ? [
            {
              name: `+${Math.abs(rules.attention.upper)}SD参考线`,
              type: "line",
              symbol: "none",
              lineStyle: {
                color: colors.attention,
                width: 1
              },
              data: [
                [0, sd1Plus],
                [10, sd1Plus]
              ],
              yAxisIndex: 0
            }
          ]
        : []),
      // 靶值线（动态颜色）
      {
        name: "靶值参考线",
        type: "line",
        symbol: "none",
        lineStyle: {
          color: colors.target,
          width: 2
        },
        data: [
          [0, target],
          [10, target]
        ],
        yAxisIndex: 0
      },
      // 注意下限线（动态颜色）
      ...(rules.attention.enabled
        ? [
            {
              name: `-${Math.abs(rules.attention.lower)}SD参考线`,
              type: "line",
              symbol: "none",
              lineStyle: {
                color: colors.attention,
                width: 1
              },
              data: [
                [0, sd1Minus],
                [10, sd1Minus]
              ],
              yAxisIndex: 0
            }
          ]
        : []),
      // 警告下限线（动态颜色）
      ...(rules.warning.enabled
        ? [
            {
              name: `-${Math.abs(rules.warning.lower)}SD参考线`,
              type: "line",
              symbol: "none",
              lineStyle: {
                color: colors.warning,
                width: 2
              },
              data: [
                [0, sd2Minus],
                [10, sd2Minus]
              ],
              yAxisIndex: 0
            }
          ]
        : []),
      // 失控下限线（动态颜色）
      ...(rules.outOfControl.enabled
        ? [
            {
              name: `-${Math.abs(rules.outOfControl.lower)}SD参考线`,
              type: "line",
              symbol: "none",
              lineStyle: {
                color: colors.outOfControl,
                width: 2
              },
              data: [
                [0, sd3Minus],
                [10, sd3Minus]
              ],
              yAxisIndex: 0
            }
          ]
        : []),
      // 添加所有线段（根据下一个点颜色）
      ...lineSegments.map((seg) => ({ ...seg, yAxisIndex: 0 })),
      // 数据点（在折线的拐点上）
      {
        name: "数据点",
        type: "scatter",
        symbolSize: 14,
        data: pointsData,
        z: 10,
        yAxisIndex: 0
      }
    ]
  };

  myChart.setOption(option, true); // true表示不合并，直接替换
};

// 组件挂载时初始化图表
onMounted(() => {
  initOrUpdateChart();

  // 响应式调整
  window.addEventListener("resize", handleResize);
});

// 监听props变化，更新图表
watch(
  () => [props.target, props.sd, props.qcData, props.qcName],
  () => {
    initOrUpdateChart();
  },
  { deep: true }
);

// 窗口大小变化处理
const handleResize = () => {
  if (myChart) {
    myChart.resize();
  }
};

// 组件卸载时清理
onUnmounted(() => {
  if (myChart) {
    myChart.dispose();
    myChart = null;
  }
  window.removeEventListener("resize", handleResize);
});
</script>

<style scoped>
#LJ_echarts {
  width: 1200px;
  height: 600px;
  border: 1px solid #e0e0e0;
}
</style>
