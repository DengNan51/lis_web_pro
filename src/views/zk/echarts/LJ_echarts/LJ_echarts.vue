<template>
  <div class="lj-echarts-container">
    <div ref="LJ_echarts" class="lj-echarts-chart"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick } from "vue";
import * as echarts from "echarts";
import dayjs from "dayjs";
/**
 * LJ_echarts - Levey-Jennings 质控图组件
 *
 * 功能特性：
 * - 支持自定义 Y 轴数据或自动计算模式
 * - 支持极限值截断显示
 * - 支持隐藏特定 Y 轴刻度和参考线
 * - 支持正常点和排除点混合显示
 * - 折线段颜色根据质控状态自动着色
 */
const props = defineProps({
  // ========== 基础配置 ==========

  /** 质控物名称 */
  qcName: {
    type: String,
    default: "质控物1"
  },

  /** 靶值（Y 轴中间位置对应值） */
  target: {
    type: Number,
    required: true,
    default: 5.12
  },

  /** 标准差（用于计算 ±1SD、±2SD、±3SD） */
  sd: {
    type: Number,
    required: true,
    default: 0.256
  },

  // ========== 数据配置 ==========

  /**
   * 质控数据数组
   * 必填字段：dataId, value, date/batch
   * 可选字段：status, result, operator, remark
   *
   * status 说明：
   * - status !== 0：正常点（圆形，参与折线连接）
   * - status === 0：排除点（X 标记，不参与折线连接）
   */
  qcData: {
    type: Array,
    required: true,
    default: () => []
  },

  /**
   * X 轴日期数据
   * 使用接口返回的 xAxisData 作为完整日期轴
   */
  xAxisData: {
    type: Array,
    default: () => []
  },

  /**
   * X 轴批次数据
   * 使用接口返回的 batchXAxisData 作为完整批次轴
   */
  batchXAxisData: {
    type: Array,
    default: () => []
  },

  // ========== 规则配置（自动计算模式）==========

  /** 质控规则：定义 ±1SD、±2SD、±3SD 控制限 */
  rules: {
    type: Object,
    default: () => ({
      outOfControl: { upper: 3, lower: -3, enabled: true }, // ±3SD 失控线
      warning: { upper: 2, lower: -2, enabled: true }, // ±2SD 警告线
      attention: { upper: 1, lower: -1, enabled: true } // ±1SD 注意线
    })
  },

  /** 颜色配置：折线段和数据点颜色 */
  colors: {
    type: Object,
    default: () => ({
      outOfControl: "#E53935", // 失控红色
      warning: "#FF9933", // 警告橙色
      normal: "#6CB542", // 正常绿色
      target: "#6CB542", // 靶值线绿色
      attention: "#666" // 注意线灰色
    })
  },

  // ========== Y 轴配置（自定义模式） ==========

  /**
   * Y 轴刻度配置（可选）
   * 格式：[{ label, value, color, hidden }]
   * hidden=true 时不显示该刻度标签
   */
  yAxisData: {
    type: Array,
    default: null
  },

  /**
   * 右侧 Y 轴刻度配置（可选）
   * 格式：[{ label, value, color, hidden }]
   * hidden=true 时不显示该刻度标签
   */
  yAxisDataRight: {
    type: Array,
    default: null
  },

  /**
   * 水平参考线配置（可选）
   * 格式：[{ label, value, color, hidden }]
   * hidden=true 时不显示该参考线
   */
  markLines: {
    type: Array,
    default: null
  },

  // ========== 图表配置 ==========

  /** 图表显示行为配置 */
  echartsConfig: {
    type: Object,
    default: () => ({
      xAxisType: "date", // X 轴类型：'date' | 'batch'
      showDate: false, // 点标签显示日期
      showStatus: false, // 点标签显示状态
      showResult: true, // 点标签显示结果值
      showOperator: false, // 点标签显示操作者
      showSplitLine: false, // 显示实时分割线（深绿色竖线）
      showLine: true, // 显示折线
      showVerticalLine: false, // 显示垂直连线
      showPoints: true, // 显示排除点（X 标记）
      padZero: false, // 强制3位小数
      warningColor: "#FF9933", // 警告线颜色
      outOfControlColor: "#E53935", // 失控线颜色
      verticalLineColor: "#2E7D32", // 垂直连线颜色
      splitLineColor: "#2E7D32", // 实时分割线颜色（深绿色）
      hiddenTopLine: false // 是否隐藏封顶线（默认显示）
    })
  },

  // ========== 极限值配置 ==========

  /**
   * 极限最高值（可选）
   * 超出此值的点会被截断显示在极限线上
   * 点标签显示原始值，点位置在极限值
   */
  limitUp: {
    type: Number,
    default: null
  },

  /**
   * 极限最低值（可选）
   * 低于此值的点会被截断显示在极限线上
   * 点标签显示原始值，点位置在极限值
   */
  limitDown: {
    type: Number,
    default: null
  }
});

const LJ_echarts = ref(null);
let myChart = null;
let resizeObserver = null;

/**
 * 根据质控状态编码获取状态名称
 * @param {Object} item - 当前质控点数据
 * @returns {String} 状态名称
 */
const getQcStatusText = (item) => {
  if (item.qcStatusName) {
    return item.qcStatusName;
  }
  if (item.controlStatus) {
    return item.controlStatus;
  }
  if (item.qcStatus == "0") {
    return "在控";
  }
  if (item.qcStatus == "1") {
    return "警告";
  }
  if (item.qcStatus == "2") {
    return "失控";
  }
  return "";
};

/**
 * 获取 tooltip 中显示的失控规则
 * @param {Object} item - 当前质控点数据
 * @returns {String} 规则名称
 */
const getRuleText = (item) => {
  return item.ruleName || item.violatedRules || "";
};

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

  const { target, sd, qcName, qcData: data, rules, colors, echartsConfig, limitUp, limitDown } = props; //解构赋值获取props中的值
  console.log("极限值检查:", { limitUp, limitDown, hiddenTopLine: echartsConfig.hiddenTopLine });

  // 统一格式化 X 轴值，保证接口返回轴数据和点位匹配同一套规则
  const formatXAxisValue = (value, index) => {
    if (echartsConfig.xAxisType == "batch") {
      return value || `${index + 1}`;
    }
    if (!value) {
      return "";
    }
    return dayjs(value).format("YYYY-MM-DD");
  };

  // X 轴类目必须使用接口返回的完整轴数据，不能再从 qcData 反推
  const sourceXAxisData = echartsConfig.xAxisType == "batch" ? props.batchXAxisData : props.xAxisData;
  const formattedXAxisData = (sourceXAxisData || []).map((item, index) => formatXAxisValue(item, index)).filter((item) => item || item == 0);
  /**
   * 日期轴按天去重，保留原始顺序
   * 批次轴保持接口返回结果，不做去重
   */
  const xAxisCategories = echartsConfig.xAxisType == "batch" ? formattedXAxisData : formattedXAxisData.filter((item, index, list) => list.indexOf(item) == index);
  const xValueToIndexMap = new Map(); // X轴值 -> X轴索引的映射

  xAxisCategories.forEach((xValue, index) => {
    xValueToIndexMap.set(xValue, index);
  });

  // console.log("X轴类目（去重后）:", xAxisCategories);
  // console.log("X轴值映射:", xValueToIndexMap);

  // 按接口轴数据给所有点位匹配索引，保证 30 天轴和少量质控点能同时显示
  const allDataWithIndex = data.map((item, originalIndex) => {
    const rawXAxisValue = echartsConfig.xAxisType == "batch" ? item.batch : item.xData || item.date;
    const xValue = formatXAxisValue(rawXAxisValue, originalIndex);
    const xIndex = xValueToIndexMap.get(xValue);
    return {
      ...item,
      index: xIndex // 在去重后的 X 轴上的位置
    };
  });

  // 根据 status 字段分离正常数据点和不正常点
  // status !== 0: 正常质控点（圆形，参与折线）
  // status === 0: 不正常质控点（X标记，不参与折线）
  const normalData = allDataWithIndex.filter((item) => item.status !== 0);
  const excludedData = allDataWithIndex.filter((item) => item.status === 0);

  // console.log("正常点:", normalData);
  // console.log("不正常点:", excludedData);

  // 正常数据点（index 已设置）- 添加极限值截断处理
  const processedData = normalData.map((item) => {
    let clampedValue = item.value;
    // 如果设置了极限值，截断数据
    if (limitUp !== null && item.value > limitUp) {
      clampedValue = limitUp;
    }
    if (limitDown !== null && item.value < limitDown) {
      clampedValue = limitDown;
    }
    return {
      ...item,
      originalValue: item.value, // 保存原始值用于tooltip显示
      value: clampedValue // 使用截断后的值显示
    };
  });
  // console.log("processedData--------2222", processedData);
  // 不正常点（index 已设置）- 添加极限值截断处理
  const processedExcludedData = excludedData.map((item) => {
    let clampedValue = item.value;
    // 如果设置了极限值，截断数据
    if (limitUp !== null && item.value > limitUp) {
      clampedValue = limitUp;
    }
    if (limitDown !== null && item.value < limitDown) {
      clampedValue = limitDown;
    }
    return {
      ...item,
      originalValue: item.value, // 保存原始值用于tooltip显示
      value: clampedValue // 使用截断后的值显示
    };
  });

  // 根据动态规则计算SD值
  const sdValues = {
    outOfControlPlus: target + Math.abs(rules.outOfControl.upper) * sd, //失控线的上限
    outOfControlMinus: target + rules.outOfControl.lower * sd, //失控线的下限
    warningPlus: target + Math.abs(rules.warning.upper) * sd, //警告线的上限
    warningMinus: target + rules.warning.lower * sd, //警告线的下限
    attentionPlus: target + Math.abs(rules.attention.upper) * sd, //注意线的上限
    attentionMinus: target + rules.attention.lower * sd //注意线的下限
  };
  // console.log("sdValues--------33333333", sdValues);
  // 为了兼容性，保留原有变量名
  const sd3Plus = sdValues.outOfControlPlus; //失控线的上限
  const sd2Plus = sdValues.warningPlus; //警告线的上限
  const sd1Plus = sdValues.attentionPlus; //注意线的上限
  const sd1Minus = sdValues.attentionMinus; //注意线的下限
  const sd2Minus = sdValues.warningMinus; //警告线的下限
  const sd3Minus = sdValues.outOfControlMinus; //失控线的下限

  // 计算 Y 轴配置（支持外部传入或自动计算）
  let finalYMin, finalYMax, yInterval;
  let rightFinalYMin, rightFinalYMax, rightYInterval;
  // yInterval : Y轴间隔
  // finalYMin : Y轴最小值
  // finalYMax : Y轴最大值
  let useCustomYAxis = false; // 是否使用自定义 Y 轴

  /**
   * 根据刻度配置获取 Y 轴标签
   * @param {Array} axisData - Y轴刻度配置
   * @param {Number} value - 当前刻度值
   * @returns {String} 当前刻度显示文本
   */
  const getYAxisLabelByData = (axisData, value) => {
    if (!axisData || !Array.isArray(axisData)) {
      return "";
    }

    const item = axisData.find((d) => Math.abs(d.value - value) < 0.01 && !d.hidden);
    if (item) {
      return `${item.label}\n(${item.value})`;
    }

    return "";
  };

  if (props.yAxisData && Array.isArray(props.yAxisData) && props.yAxisData.length > 0) {
    // console.log("进入自定义Y轴判断------", props.yAxisData);
    // 使用外部传入的 Y 轴数据
    useCustomYAxis = true;

    // 从 yAxisData 中提取所有值并排序
    const values = props.yAxisData.map((item) => item.value).sort((a, b) => a - b);
    const minDataValue = values[0]; // 最小值，例如：3.948 (-3SD)
    const maxDataValue = values[values.length - 1]; // 最大值，例如：5.286 (+3SD)

    // 计算刻度间隔（yAxisData 相邻值的间隔，通常等于 SD）
    yInterval = values.length > 1 ? (maxDataValue - minDataValue) / (values.length - 1) : sd;
    console.log("yInterval 计算结果:", yInterval, "SD:", sd);

    // 设置 Y轴最小值：在最小数据值下方留一个刻度间隔
    // 这样可以确保 -3SD 不会紧贴底部
    finalYMin = minDataValue - yInterval;

    // 设置 Y轴最大值
    if (echartsConfig.hiddenTopLine && limitUp !== null) {
      // 隐藏封顶线时，Y轴最大值略高于 limitUp，留出微小空间确保线条可见
      // 留出 5% 的间隔，确保线条不会被裁剪
      finalYMax = limitUp + yInterval * 0.05;
    } else {
      // 显示封顶线时，在最大值或 limitUp 上方留一个完整刻度间隔
      // 确保 limitUp 线在可见范围内，需要在 limitUp 上方留空间
      let topValue = maxDataValue;
      if (limitUp !== null && limitUp > maxDataValue) {
        topValue = limitUp; // 如果 limitUp 更大，使用 limitUp
      }
      // 在顶部值上方留一个刻度间隔，确保 limitUp 线完全可见
      finalYMax = topValue + yInterval;
    }

    // console.log("自定义Y轴范围:", {
    //   finalYMin,
    //   finalYMax,
    //   yInterval,
    //   minDataValue,
    //   maxDataValue,
    //   limitUp,
    //   limitDown
    // });
  } else {
    // 自动计算 Y 轴（原有逻辑）
    let dataMin = target;
    let dataMax = target;
    if (data && data.length > 0) {
      dataMin = Math.min(...data.map((item) => item.value));
      dataMax = Math.max(...data.map((item) => item.value));
    }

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
    finalYMin = yMinAligned;
    finalYMax = yMaxAligned;

    // 5. 刻度间隔固定为1个SD
    yInterval = sd;

    // 6. 如果设置了极限值，调整Y轴范围以包含极限值
    if (limitUp !== null) {
      // 确保极限值线可见
      if (echartsConfig.hiddenTopLine) {
        // 隐藏封顶线时，在极限值上方留出微小空间（5%的间隔）
        finalYMax = Math.max(finalYMax, limitUp + sd * 0.001);
      } else {
        // 显示封顶线时，在极限值上方留0.5个SD
        finalYMax = Math.max(finalYMax, limitUp + sd * 0.001);
      }
    }
    if (limitDown !== null) {
      finalYMin = Math.min(finalYMin, limitDown - sd * 0.1);
    }
  }

  /**
   * 计算右侧 Y 轴范围
   * 右侧 Y 轴只按 yAxisDataRight 自己的数据展示
   */
  if (useCustomYAxis && props.yAxisDataRight && Array.isArray(props.yAxisDataRight) && props.yAxisDataRight.length > 0) {
    const rightValues = props.yAxisDataRight.map((item) => Number(item.value)).sort((a, b) => a - b);
    const rightMinDataValue = rightValues[0];
    const rightMaxDataValue = rightValues[rightValues.length - 1];
    rightYInterval = rightValues.length > 1 ? (rightMaxDataValue - rightMinDataValue) / (rightValues.length - 1) : yInterval;
    rightFinalYMin = rightMinDataValue - rightYInterval;
    rightFinalYMax = rightMaxDataValue + rightYInterval;
  } else {
    rightFinalYMin = finalYMin;
    rightFinalYMax = finalYMax;
    rightYInterval = yInterval;
  }

  // 准备 markLine 数据（如果使用外部 markLines）
  let markLineData = [];
  if (useCustomYAxis && props.markLines && Array.isArray(props.markLines)) {
    // 过滤掉 hidden 的项
    let visibleMarkLines = props.markLines.filter((line) => !line.hidden);
    // console.log("visibleMarkLines--------66666666", visibleMarkLines);
    // 如果隐藏封顶线，过滤掉最顶部和最底部的线（±3SD），因为它们会被 limitUp/limitDown 线替代
    // if (echartsConfig.hiddenTopLine) {
    //   if (limitUp !== null) {
    //     // 找出最大值的线（+3SD）
    //     // const maxValue = Math.max(...visibleMarkLines.map((line) => line.value));
    //     const maxValue = limitUp;
    //     console.log("maxValue--------77777777", maxValue);
    //     // 过滤掉最大值的线，保留其他线
    //     visibleMarkLines = visibleMarkLines.filter((line) => line.value !== maxValue);
    //   }
    //   if (limitDown !== null) {
    //     // 找出最小值的线（-3SD）
    //     // const minValue = Math.min(...visibleMarkLines.map((line) => line.value));
    //     const minValue = limitDown;
    //     console.log("minValue--------88888888", minValue);
    //     // 过滤掉最小值的线，保留其他线
    //     visibleMarkLines = visibleMarkLines.filter((line) => line.value !== minValue);
    //   }
    //   console.log("visibleMarkLines--------888888end", visibleMarkLines);
    // }
    let getMrkLineColor = function (line) {
      //如果label为-3SD +3SD 颜色就为outOfControlColor
      //如果为 -2SD +2SD 颜色就为warningColor
      //如果为 -1SD +1SD 颜色就为normalColor
      if (line.label === "-3SD" || line.label === "+3SD") {
        return echartsConfig.outOfControlColor;
      } else if (line.label === "-2SD" || line.label === "+2SD") {
        return echartsConfig.warningColor;
      } else if (line.label === "-1SD" || line.label === "+1SD") {
        return echartsConfig.normalColor || "#666666";
      } else {
        return line.color || "#333";
      }
    };
    markLineData = visibleMarkLines.map((line) => ({
      yAxis: line.value,
      label: {
        show: false // 不显示参考线标签，只显示Y轴刻度标签
      },
      lineStyle: {
        color: getMrkLineColor(line),
        width: line.label === "靶值" ? 1 : 1, // 靶值线加粗
        type: "solid"
      }
    }));
    console.log("markLineData--------99999999", markLineData);
    // 自动添加顶部封顶线（灰色）- 使用 finalYMax（已考虑极限值）
    // 根据 hiddenTopLine 参数控制是否显示封顶线
    if (!echartsConfig.hiddenTopLine) {
      markLineData.push({
        yAxis: finalYMax, // 使用已经计算好的 Y 轴最大值（包含极限值考虑）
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

    // 添加极限值线
    if (limitUp !== null && limitUp !== undefined) {
      console.log("添加极限最高值线 limitUp:", limitUp, "finalYMax:", finalYMax);
      markLineData.push({
        yAxis: limitUp,
        label: {
          show: false
        },
        lineStyle: {
          color: echartsConfig.hiddenTopLine ? "#999999" : "#E53935", // 隐藏封顶线时用灰色，否则用红色
          width: 1, // 增加线宽，使其更明显
          type: echartsConfig.hiddenTopLine ? "solid" : "dashed" // 隐藏封顶线时为实线
        }
      });
    } else {
      console.warn("limitUp 为空，不添加极限最高值线");
    }

    if (limitDown !== null && limitDown !== undefined) {
      console.log("添加极限最低值线 limitDown:", limitDown);
      markLineData.push({
        yAxis: limitDown,
        label: {
          show: false
        },
        lineStyle: {
          color: "#E53935", // 红色
          width: 1,
          type: "dashed" // 虚线表示极限
        }
      });
    } else {
      console.warn("limitDown 为空，不添加极限最低值线");
    }
  }
  //把markLineData根据值排序，升序
  markLineData.sort((a, b) => a.yAxis - b.yAxis);
  // console.log("markLineData 最终结果（已排序）:", markLineData);
  // console.log(
  //   "markLineData 详情:",
  //   markLineData.map((line) => ({
  //     yAxis: line.yAxis,
  //     color: line.lineStyle?.color,
  //     type: line.lineStyle?.type,
  //     width: line.lineStyle?.width
  //   }))
  // );
  // 准备线段series，每段线根据终点颜色变化（使用动态配置）
  const lineSegments = [];
  for (let i = 0; i < processedData.length - 1; i++) {
    const currentPoint = processedData[i]; //当前点
    const nextPoint = processedData[i + 1]; //下一个点

    // 根据是否使用自定义 Y 轴来判断区域
    let nextZone; //下一个区域
    if (useCustomYAxis && props.yAxisData) {
      // 使用外部 Y 轴数据时，根据数值在 Y 轴上的位置判断区域
      const yAxisValues = props.yAxisData.map((item) => item.value);
      const targetValue =
        yAxisValues.find((v) => {
          const item = props.yAxisData.find((d) => d.value === v);
          return item && item.label === "靶值";
        }) || yAxisValues[Math.floor(yAxisValues.length / 2)]; // 默认中间值

      const value = nextPoint.value;
      // 根据与靶值的偏离判断区域
      // if (value >= yAxisValues[yAxisValues.length - 1] || value <= yAxisValues[0]) {
      //   nextZone = "outOfControl"; // 超出最外层范围
      // } else if (value >= yAxisValues[yAxisValues.length - 2] || value <= yAxisValues[1]) {
      //   nextZone = "warning"; // 在次外层范围
      // } else {
      //   nextZone = "normal"; // 正常范围
      // }
      console.log("processedData-----------------", processedData, processedData[i]);
      //  qcStatus 0在控 1警告 2失控
      if (processedData[i + 1]?.qcStatus === "2") {
        nextZone = "outOfControl"; // 超出最外层范围 失控
      } else if (processedData[i + 1]?.qcStatus === "1") {
        nextZone = "warning"; // 在次外层范围 警告
      } else {
        nextZone = "normal"; // 正常范围 在控
      }
    } else {
      // 使用原有逻辑
      nextZone = getZone(nextPoint.value, target, sd, rules);
    }

    // 使用 mergedColors（需要在此之前定义）
    const tempColors = {
      ...colors,
      outOfControl: echartsConfig.outOfControlColor || colors.outOfControl,
      warning: echartsConfig.warningColor || colors.warning
    };
    const color = getColorByZone(nextZone, tempColors);

    // 创建一个只包含两个点的折线series
    // 使用每个点的 index 属性（在去重后的 X 轴上的位置）
    // 同一X轴有多个Y值时，使用红色虚线连接
    const isSameXAxisMultiY = currentPoint.index == nextPoint.index;
    lineSegments.push({
      type: "line",
      symbol: "none",
      lineStyle: {
        color: color,
        width: 2
        // color: isSameXAxisMultiY ? "#ff0000" : color,
        // width: 1,
        // type: isSameXAxisMultiY ? "dashed" : "solid"
      },
      data: [
        [currentPoint.index, currentPoint.value],
        [nextPoint.index, nextPoint.value]
      ],
      z: 5
    });
  }

  // 合并颜色配置：优先使用 echartsConfig 中的配置，否则使用 colors 的默认值
  const mergedColors = {
    ...colors,
    outOfControl: echartsConfig.outOfControlColor || colors.outOfControl,
    warning: echartsConfig.warningColor || colors.warning
  };

  // 准备数据点（使用动态配置）
  const pointsData = processedData.map((item, index) => {
    // 根据是否使用自定义 Y 轴来判断区域
    let zone;
    if (useCustomYAxis && props.yAxisData) {
      // 使用外部 Y 轴数据时，根据数值在 Y 轴上的位置判断区域
      const yAxisValues = props.yAxisData.map((v) => v.value);
      const value = item.value;

      // 根据与 Y 轴范围的关系判断区域
      // if (value >= yAxisValues[yAxisValues.length - 1] || value <= yAxisValues[0]) {
      //   zone = "outOfControl"; // 超出最外层范围（失控）
      // } else if (value >= yAxisValues[yAxisValues.length - 2] || value <= yAxisValues[1]) {
      //   zone = "warning"; // 在次外层范围（警告）
      // } else {
      //   zone = "normal"; // 正常范围
      // }
      // qcStatus 0在控 1警告 2失控
      if (processedData[index]?.qcStatus === "2") {
        zone = "outOfControl"; // 超出最外层范围（失控）
      } else if (processedData[index]?.qcStatus === "1") {
        zone = "warning"; // 在次外层范围（警告）
      } else {
        zone = "normal"; // 正常范围
      }
    } else {
      // 使用原有逻辑
      zone = getZone(item.value, target, sd, rules);
    }

    const color = getColorByZone(zone, mergedColors);
    return {
      value: [item.index, item.value], // 使用 item.index 作为 X 轴位置（去重后的位置）
      itemStyle: {
        color: color,
        borderColor: color,
        borderWidth: 1
      },
      label: {
        show: true,
        position: "top",
        formatter: () => {
          // 根据配置显示不同内容
          const parts = [];

          // 默认显示值 - 如果有原始值（被截断的情况），显示原始值
          // const displayValue = item.originalValue !== undefined ? item.originalValue : item.value;
          // const precision = echartsConfig.padZero ? 3 : displayValue % 1 === 0 ? 0 : 3;
          // parts.push(displayValue.toFixed(precision));

          // 质控日期
          if (echartsConfig.showDate && item.date) {
            parts.push(dayjs(item.date).format("YYYY-MM-DD"));
          }

          // 质控状态
          if (echartsConfig.showStatus && item.qcStatusName) {
            parts.push(item.qcStatusName);
          }

          // 质控结果
          if (echartsConfig.showResult && item.measuredValue !== undefined) {
            parts.push(item.measuredValue.toString());
          }

          // 操作者
          if (echartsConfig.showOperator && item.operator) {
            parts.push(item.operator);
          }
          //  parts.push('操作者：'+item.operator);
          //  parts.push(`操作者：${echartsConfig.showOperator}`);
          return parts.join("\n");
        },
        color: "#000",
        fontSize: 12,
        // backgroundColor: "rgba(255, 255, 255, 0.9)",
        padding: [2, 4],
        borderRadius: 2
      },
      // 存储完整数据用于tooltip
      rawData: item // 存储原始数据对象
    };
  });

  // ECharts 配置对象
  const option = {
    // ========== 标题配置 ==========
    title: {
      text: qcName, // 标题文本：质控物名称
      left: 10, // 标题距离容器左侧的距离（px）
      top: 10, // 标题距离容器顶部的距离（px）
      textStyle: {
        fontSize: 14, // 标题字体大小
        fontWeight: "normal" // 标题字体粗细
      }
    },

    // ========== 网格配置 ==========
    // 控制图表在容器中的位置和大小
    // grid: {
    //   left: "3%", // 网格距离容器左侧的距离（px），为左侧 Y 轴留空间
    //   right: "3%", // 网格距离容器右侧的距离（px），为右侧 Y 轴留空间
    //   top: echartsConfig.hiddenTopLine ? "10%" : "3%", // 隐藏封顶线时增加顶部空间，防止数据点标签被裁剪
    //   bottom: "3%", // 网格距离容器底部的距离（px），为 X 轴标签留空间
    //   containLabel: true // 网格区域是否包含坐标轴的刻度标签
    // },
    grid: {
      left: "4%",
      right: "4%",
      bottom: "15%", // 增加底部空间，为倾斜的 X 轴标签预留空间
      top: echartsConfig.hiddenTopLine ? "10%" : "6%", // 隐藏封顶线时增加顶部空间，防止数据点标签被裁剪
      containLabel: true
    },

    // ========== 提示框配置 ==========
    tooltip: {
      trigger: echartsConfig.showCrossLine ? "axis" : "item", // 触发类型：axis-坐标轴触发（十字线），item-数据项触发
      confine: true, // 是否将 tooltip 限制在图表区域内
      axisPointer: echartsConfig.showCrossLine
        ? {
            // 坐标轴指示器配置（十字辅助线）
            type: "cross" // 指示器类型：cross-十字准星指示器
          }
        : undefined,
      formatter: (params) => {
        // 提示框内容格式化函数
        // 如果是十字辅助线模式，参数是数组
        if (echartsConfig.showCrossLine && Array.isArray(params)) {
          const dataPoint = params.find((p) => p.seriesName === "数据点" || p.seriesName === "不显示的质控点");
          if (dataPoint && dataPoint.data && dataPoint.data.rawData) {
            params = dataPoint;
          } else {
            return "";
          }
        }

        // 处理数据点（正常点）和不显示的质控点（不正常点）
        if ((params.seriesName === "数据点" || params.seriesName === "不显示的质控点") && params.data && params.data.rawData) {
          const item = params.data.rawData;
          const qcName = item.qcName || props.qcName;
          const targetValue = item.targetValue;
          const stdDev = item.stdDev;
          const qcStatusText = getQcStatusText(item);
          const ruleText = getRuleText(item);
          const resultValue = item.measuredValue;
          const originalInstrumentResult = item.originalInstrumentResult;

          // 构建 tooltip HTML
          let html = '<div style="text-align: left; line-height: 1.8;">';

          // 数据类型标识
          if (params.seriesName === "不显示的质控点") {
            html += `<div style="color: #ff0000; font-weight: bold;">不正常质控点 ×</div>`;
          }

          // 质控物
          if (qcName) {
            html += `<div>质控物: <strong>${qcName}</strong></div>`;
          }

          // 靶值和标准差使用当前点位数据
          if (targetValue !== undefined || stdDev !== undefined) {
            html += `<div>靶值: <strong>${targetValue ?? ""}</strong>  标准差: <strong>${stdDev ?? ""}</strong></div>`;
          }

          // 检验日期（优先使用 date，其次使用 xData）
          const dateValue = item.date || item.instrumentTime || item.xData;
          if (dateValue) {
            html += `<div>检验日期: <strong>${dateValue}</strong></div>`;
          }

          // 批次
          if (item.batch !== undefined) {
            html += `<div>批次: <strong>${item.batch}</strong></div>`;
          }

          // 报告值
          if (resultValue !== undefined) {
            html += `<div>报告值: <strong>${resultValue}</strong></div>`;
          }

          // 仪器原始结果
          if (originalInstrumentResult !== undefined && originalInstrumentResult !== null && originalInstrumentResult !== "") {
            html += `<div>仪器原始结果: <strong>${originalInstrumentResult}</strong></div>`;
          }

          // 质控状态
          if (qcStatusText) {
            let statusColor = "#000";
            if (qcStatusText.includes("失控")) statusColor = "#E53935";
            else if (qcStatusText.includes("警告")) statusColor = "#FF9933";
            else if (qcStatusText.includes("在控")) statusColor = "#6CB542";
            html += `<div>质控状态: <strong style="color: ${statusColor};">${qcStatusText}</strong></div>`;
          }

          // 检验结果
          if (item.result !== undefined) {
            let statusColor = "#000";
            if (qcStatusText) {
              if (qcStatusText.includes("失控")) statusColor = "#E53935";
              else if (qcStatusText.includes("警告")) statusColor = "#FF9933";
              else if (qcStatusText.includes("在控")) statusColor = "#6CB542";
            }
            html += `<div>检验结果: <strong>${item.result}</strong>  失控判定: <strong style="color: ${statusColor};">${qcStatusText}</strong></div>`;
          }

          // 违反规则
          if (ruleText) {
            html += `<div>违反规则: ${ruleText}</div>`;
          }

          // 备注
          if (item.remark !== undefined && item.remark) {
            html += `<div>备注: ${item.remark}</div>`;
          }

          // 操作者
          if (item.operator) {
            html += `<div>操作者: <strong>${item.operator}</strong></div>`;
          }

          html += "</div>";
          return html;
        }
        return "";
      }
    },

    // ========== X 轴配置 ==========
    xAxis: {
      type: "category", // 坐标轴类型：category-类目轴，适用于离散的类目数据
      data: xAxisCategories, // X 轴类目数据：使用 xData（日期）或 batch（批次）
      boundaryGap: true, // 坐标轴两边是否留白：false-数据点在刻度线上，true-数据点在刻度中间

      // X 轴轴线配置
      axisLine: {
        show: true, // 是否显示坐标轴轴线
        lineStyle: {
          color: "#000", // 轴线颜色
          width: 1 // 轴线宽度（px）
        },
        onZero: props.limitDown > 0 //是否在0刻度线位置显示轴线 false-不显示 true-显示 auto-自动
      },

      // X 轴刻度配置
      axisTick: {
        show: false, // 是否显示坐标轴刻度
        lineStyle: {
          color: "#000", // 刻度线颜色
          width: 1 // 刻度线宽度（px）
        }
      },

      // X 轴刻度标签配置
      axisLabel: {
        color: "#000", // 刻度标签文字颜色
        fontSize: 12, // 刻度标签文字大小
        // rotate: echartsConfig.xAxisType === "date" ? 45 : 0, // 标签旋转角度：日期时旋转 45° 防止重叠
        interval: "0",
        formatter: (value) => {
          // 刻度标签内容格式化函数
          if (echartsConfig.xAxisType === "batch") {
            return value; // 批次模式：仅显示数字，不显示批次
          } else {
            // 日期模式：如果是日期时间格式，只显示日期部分
            // if (value && value.length > 10) {
            //   return value.substring(0, 10); // 截取 YYYY-MM-DD 部分
            // }
            // return value;
            return dayjs(value).format("D");
          }
        }
      },

      // X 轴分割线配置（垂直网格线）- 固定不显示
      splitLine: {
        show: false // 网格线固定不显示
      }
    },
    // ========== Y 轴配置 ==========
    yAxis: [
      // ---------- 左侧 Y 轴 ----------
      {
        type: "value", // 坐标轴类型：value-数值轴，适用于连续数据
        position: "left", // 坐标轴位置：左侧
        min: finalYMin, // 坐标轴刻度最小值：根据数据计算或使用外部配置
        max: finalYMax, // 坐标轴刻度最大值：根据数据计算或使用外部配置
        interval: yInterval, // 坐标轴刻度间隔：每隔多少显示一个刻度
        // Y 轴轴线配置
        axisLine: {
          show: true, // 是否显示坐标轴轴线
          lineStyle: {
            color: "#000", // 轴线颜色
            width: 1 // 轴线宽度（px）
          }
        },

        // Y 轴刻度配置
        axisTick: {
          show: false, // 是否显示坐标轴刻度
          lineStyle: {
            color: "#000", // 刻度线颜色
            width: 1 // 刻度线宽度（px）
          }
        },

        // Y 轴刻度标签配置
        axisLabel: {
          color: "#000", // 刻度标签文字颜色
          fontSize: 11, // 刻度标签文字大小
          formatter: (value) => {
            // 刻度标签内容格式化函数
            // 如果使用自定义 Y 轴数据，则根据 yAxisData 显示标签和数值
            if (useCustomYAxis && props.yAxisData) {
              return getYAxisLabelByData(props.yAxisData, value);
            }

            // 否则使用原有的自动计算逻辑
            const sdOffset = (value - target) / sd;
            const tolerance = 0.01;

            // 检查是否接近失控线
            if (Math.abs(sdOffset - rules.outOfControl.upper) < tolerance && rules.outOfControl.enabled) {
              return `+${Math.abs(rules.outOfControl.upper)}SD\n(${sdValues.outOfControlPlus.toFixed(3)})`;
            }
            if (Math.abs(sdOffset - rules.outOfControl.lower) < tolerance && rules.outOfControl.enabled) {
              return `${rules.outOfControl.lower}SD\n(${sdValues.outOfControlMinus.toFixed(3)})`;
            }

            // 检查是否接近警告线
            if (Math.abs(sdOffset - rules.warning.upper) < tolerance && rules.warning.enabled) {
              return `+${Math.abs(rules.warning.upper)}SD\n(${sdValues.warningPlus.toFixed(3)})`;
            }
            if (Math.abs(sdOffset - rules.warning.lower) < tolerance && rules.warning.enabled) {
              return `${rules.warning.lower}SD\n(${sdValues.warningMinus.toFixed(3)})`;
            }

            // 检查是否接近注意线
            if (Math.abs(sdOffset - rules.attention.upper) < tolerance && rules.attention.enabled) {
              return `+${Math.abs(rules.attention.upper)}SD\n(${sdValues.attentionPlus.toFixed(3)})`;
            }
            if (Math.abs(sdOffset - rules.attention.lower) < tolerance && rules.attention.enabled) {
              return `${rules.attention.lower}SD\n(${sdValues.attentionMinus.toFixed(3)})`;
            }

            // 检查是否是靶值
            if (Math.abs(sdOffset) < tolerance) {
              return `靶值\n(${target.toFixed(3)}`;
            }

            // 其他刻度不显示标签
            return "";
          }
        },

        // Y 轴分割线配置（水平网格线）- 固定不显示
        splitLine: {
          show: false // 网格线固定不显示
        }
      },

      // ---------- 右侧 Y 轴 ----------
      {
        type: "value", // 坐标轴类型：数值轴
        position: "right", // 坐标轴位置：右侧
        min: rightFinalYMin, // 坐标轴刻度最小值：按右侧数据独立计算
        max: rightFinalYMax, // 坐标轴刻度最大值：按右侧数据独立计算
        interval: rightYInterval, // 坐标轴刻度间隔：按右侧数据独立计算

        // Y 轴轴线配置
        axisLine: {
          show: true, // 是否显示坐标轴轴线
          lineStyle: {
            color: "#000", // 轴线颜色
            width: 1 // 轴线宽度（px）
          }
        },

        // Y 轴刻度配置
        axisTick: {
          show: false, // 是否显示坐标轴刻度
          lineStyle: {
            color: "#000", // 刻度线颜色
            width: 1 // 刻度线宽度（px）
          }
        },

        // Y 轴刻度标签配置
        axisLabel: {
          color: "#000", // 刻度标签文字颜色
          fontSize: 11,
          formatter: (value) => {
            // 如果使用自定义 Y 轴数据，则右侧优先显示 yAxisDataRight
            if (useCustomYAxis && props.yAxisDataRight) {
              return getYAxisLabelByData(props.yAxisDataRight, value);
            }

            // 否则使用原有的自动计算逻辑
            const sdOffset = (value - target) / sd;
            const tolerance = 0.01;

            // 检查是否接近失控线
            if (Math.abs(sdOffset - rules.outOfControl.upper) < tolerance && rules.outOfControl.enabled) {
              return `+${Math.abs(rules.outOfControl.upper)}SD\n(${sdValues.outOfControlPlus})`;
            }
            if (Math.abs(sdOffset - rules.outOfControl.lower) < tolerance && rules.outOfControl.enabled) {
              return `${rules.outOfControl.lower}SD\n(${sdValues.outOfControlMinus})`;
            }

            // 检查是否接近警告线
            if (Math.abs(sdOffset - rules.warning.upper) < tolerance && rules.warning.enabled) {
              return `+${Math.abs(rules.warning.upper)}SD\n(${sdValues.warningPlus})`;
            }
            if (Math.abs(sdOffset - rules.warning.lower) < tolerance && rules.warning.enabled) {
              return `${rules.warning.lower}SD\n(${sdValues.warningMinus})`;
            }

            // 检查是否接近注意线
            if (Math.abs(sdOffset - rules.attention.upper) < tolerance && rules.attention.enabled) {
              return `+${Math.abs(rules.attention.upper)}SD\n(${sdValues.attentionPlus})`;
            }
            if (Math.abs(sdOffset - rules.attention.lower) < tolerance && rules.attention.enabled) {
              return `${rules.attention.lower}SD\n(${sdValues.attentionMinus})`;
            }

            // 检查是否是靶值
            if (Math.abs(sdOffset) < tolerance) {
              return `靶值\n(${target})`;
            }

            return value;
          }
        },
        splitLine: {
          show: false // 右侧 Y 轴不显示分割线，避免重复
        }
      }
    ],

    // ========== 系列配置 ==========
    // series 是一个数组，每个元素代表一个系列（折线、散点等）
    series: [
      // ---------- Y 轴边界线（仅非自定义 Y 轴模式） ----------
      // 当不使用外部 Y 轴数据时，显示顶部和底部的灰色边界线
      ...(!useCustomYAxis
        ? [
            // Y轴顶部灰色边界线 - 根据 hiddenTopLine 参数控制是否显示
            ...(!echartsConfig.hiddenTopLine
              ? [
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
                    silent: true,
                    z: 0
                  }
                ]
              : []),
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
            }
          ]
        : []),
      // 如果不使用自定义Y轴，显示自动计算的参考线
      ...(!useCustomYAxis
        ? [
            // 失控上限线
            ...(rules.outOfControl.enabled
              ? [
                  {
                    name: `+${Math.abs(rules.outOfControl.upper)}SD参考线`,
                    type: "line",
                    symbol: "none",
                    lineStyle: {
                      color: echartsConfig.outOfControlColor || colors.outOfControl,
                      width: 1
                    },
                    data: [
                      [0, sd3Plus],
                      [xAxisCategories.length - 1, sd3Plus]
                    ],
                    yAxisIndex: 0
                  }
                ]
              : []),
            // 警告上限线
            ...(rules.warning.enabled
              ? [
                  {
                    name: `+${Math.abs(rules.warning.upper)}SD参考线`,
                    type: "line",
                    symbol: "none",
                    lineStyle: {
                      color: echartsConfig.warningColor || colors.warning,
                      width: 1
                    },
                    data: [
                      [0, sd2Plus],
                      [xAxisCategories.length - 1, sd2Plus]
                    ],
                    yAxisIndex: 0
                  }
                ]
              : []),
            // 注意上限线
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
                      [xAxisCategories.length - 1, sd1Plus]
                    ],
                    yAxisIndex: 0
                  }
                ]
              : []),
            // 靶值线
            {
              name: "靶值参考线",
              type: "line",
              symbol: "none",
              lineStyle: {
                color: colors.target,
                width: 1
              },
              data: [
                [0, target],
                [xAxisCategories.length - 1, target]
              ],
              yAxisIndex: 0
            },
            // 注意下限线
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
                      [xAxisCategories.length - 1, sd1Minus]
                    ],
                    yAxisIndex: 0
                  }
                ]
              : []),
            // 警告下限线
            ...(rules.warning.enabled
              ? [
                  {
                    name: `-${Math.abs(rules.warning.lower)}SD参考线`,
                    type: "line",
                    symbol: "none",
                    lineStyle: {
                      color: echartsConfig.warningColor || colors.warning,
                      width: 1
                    },
                    data: [
                      [0, sd2Minus],
                      [xAxisCategories.length - 1, sd2Minus]
                    ],
                    yAxisIndex: 0
                  }
                ]
              : []),
            // 失控下限线
            ...(rules.outOfControl.enabled
              ? [
                  {
                    name: `-${Math.abs(rules.outOfControl.lower)}SD参考线`,
                    type: "line",
                    symbol: "none",
                    lineStyle: {
                      color: echartsConfig.outOfControlColor || colors.outOfControl,
                      width: 1
                    },
                    data: [
                      [0, sd3Minus],
                      [xAxisCategories.length - 1, sd3Minus]
                    ],
                    yAxisIndex: 0
                  }
                ]
              : [])
          ]
        : []),
      // 添加所有线段（根据下一个点颜色）- 根据配置控制是否显示折线
      ...(echartsConfig.showLine ? lineSegments.map((seg) => ({ ...seg, yAxisIndex: 0 })) : []),
      // 实时分割线（深绿色竖线）- 在 showSplitLine==1 的数据点位置显示
      // 正常点的实时分割线
      ...(echartsConfig.showSplitLine
        ? processedData
            .filter((item) => item.showSplitLine == 1) // 只处理 showSplitLine==1 的点
            .map((item, idx) => {
              return {
                name: `实时分割线${idx}`,
                type: "line",
                symbol: "none",
                lineStyle: {
                  color: echartsConfig.splitLineColor || "#2E7D32", // 深绿色，可配置
                  width: 2,
                  type: "solid" // 实线
                },
                data: [
                  [item.index, finalYMin], // 从Y轴底部
                  [item.index, finalYMax] // 到Y轴顶部
                ],
                z: 4, // 层级：在折线段(z:5)之下，在参考线之上
                yAxisIndex: 0,
                silent: true, // 不响应鼠标事件
                animation: false // 不显示动画
              };
            })
        : []),
      // 不正常点（status=0）的实时分割线
      ...(echartsConfig.showSplitLine
        ? processedExcludedData
            .filter((item) => item.showSplitLine == 1) // 只处理 showSplitLine==1 的点
            .map((item, idx) => {
              return {
                name: `实时分割线(排除点)${idx}`,
                type: "line",
                symbol: "none",
                lineStyle: {
                  color: echartsConfig.splitLineColor || "#2E7D32", // 深绿色，可配置
                  width: 2,
                  type: "solid" // 实线
                },
                data: [
                  [item.index, finalYMin], // 从Y轴底部
                  [item.index, finalYMax] // 到Y轴顶部
                ],
                z: 4, // 层级：在折线段(z:5)之下，在参考线之上
                yAxisIndex: 0,
                silent: true, // 不响应鼠标事件
                animation: false // 不显示动画
              };
            })
        : []),
      // 实时分割线日期标签（批次模式下在分割线右侧、X轴上方显示日期）
      ...(echartsConfig.showSplitLine && echartsConfig.xAxisType === "batch"
        ? (() => {
            // 合并正常点和排除点中 showSplitLine==1 的数据
            const allSplitLineData = [...processedData.filter((item) => item.showSplitLine == 1), ...processedExcludedData.filter((item) => item.showSplitLine == 1)];

            // 过滤出有日期的数据点
            const dateLabels = allSplitLineData
              .filter((item) => item.date)
              .map((item) => {
                // 提取日期部分（YYYY-MM-DD）
                const dateStr = item.date.substring(0, 10);
                return {
                  value: [item.index, finalYMin], // X轴位置，Y轴底部
                  label: {
                    show: true,
                    formatter: dateStr,
                    position: "right", // 分割线右侧
                    offset: [0, -12], // 右侧5px，上方12px
                    color: "#666",
                    fontSize: 11,
                    fontWeight: "normal",
                    // backgroundColor: 'rgba(255, 255, 255, 0.8)',
                    padding: [1, 1],
                    borderRadius: 2
                  }
                };
              });

            return dateLabels.length > 0
              ? [
                  {
                    name: "分割线日期标签",
                    type: "scatter",
                    symbol: "circle",
                    symbolSize: 0, // 不显示符号
                    data: dateLabels,
                    z: 12, // 最上层
                    yAxisIndex: 0,
                    silent: true
                  }
                ]
              : [];
          })()
        : []),
      // 添加从正常数据点到X轴的垂直连线 - 根据配置控制是否显示
      ...(echartsConfig.showVerticalLine
        ? processedData.map((item, index) => {
            return {
              name: `垂直线${index}`,
              type: "line",
              symbol: "none",
              lineStyle: {
                color: echartsConfig.verticalLineColor || "#CCCCCC", // 使用配置的颜色，默认浅灰色
                width: 1,
                type: "dashed" // 实线样式solid 虚线dashed
              },
              data: [
                [item.index, finalYMin], // 从X轴底部开始，使用 item.index 而非数组索引
                [item.index, item.value] // 到数据点位置
              ],
              z: 6, // 层级高于折线段(z:5)，避免被遮挡
              yAxisIndex: 0,
              silent: true // 不响应鼠标事件
            };
          })
        : []),
      // 添加从 excludedQcData（X标记）到X轴的垂直连线 - 根据配置控制是否显示
      ...(echartsConfig.showVerticalLine && echartsConfig.showPoints
        ? processedExcludedData.map((item, idx) => {
            return {
              name: `排除点垂直线${idx}`,
              type: "line",
              symbol: "none",
              lineStyle: {
                // color: echartsConfig.verticalLineColor || "#CCCCCC", // 使用配置的颜色，默认浅灰色
                color: "red", // 使用配置的颜色，红色
                width: 1,
                type: "dashed" // 实线样式solid 虚线dashed
              },
              data: [
                [item.index, finalYMin], // 从X轴底部开始
                [item.index, item.value] // 到X标记位置
              ],
              z: 6, // 层级高于折线段(z:5)，避免被遮挡
              yAxisIndex: 0,
              silent: true // 不响应鼠标事件
            };
          })
        : []),
      // 数据点（在折线的拐点上）- 始终显示
      {
        name: "数据点",
        type: "scatter",
        symbolSize: 12, // 正常数据点始终显示
        data: pointsData,
        z: 10,
        yAxisIndex: 0,
        // 使用自定义Y轴时，通过 markLine 显示参考线
        markLine:
          useCustomYAxis && markLineData.length > 0
            ? {
                silent: true,
                symbol: "none",
                data: markLineData
              }
            : undefined
      },
      // 不显示的质控点（用叉叉标记）- 根据 showPoints 控制显示
      ...(echartsConfig.showPoints && processedExcludedData.length > 0
        ? (() => {
            const excludedPointsData = processedExcludedData.map((item) => {
              const xIndex = item.index !== undefined ? item.index : 0;
              return {
                value: [xIndex, item.value],
                rawData: item, // 保存原始数据用于 tooltip
                itemStyle: {
                  color: "#999999"
                }
              };
            });

            return [
              {
                name: "不显示的质控点",
                type: "scatter",
                symbol: "circle", // 使用圆形作为基础（实际不显示）
                symbolSize: 1, // 符号尺寸设为最小
                itemStyle: {
                  color: "transparent", // 透明，不显示符号本身
                  borderWidth: 0
                },
                label: {
                  show: true, // 显示标签
                  formatter: "×", // 使用 × 字符
                  fontSize: 18, // 字体大小
                  fontWeight: "bold", // 加粗
                  color: "#ff0000" // 红色
                },
                data: excludedPointsData,
                z: 11, // 层级高于普通数据点
                yAxisIndex: 0
              }
            ];
          })()
        : [])
    ]
  };

  console.log(option);
  myChart.setOption(option, true); // true表示不合并，直接替换
};

// 组件挂载时初始化图表
onMounted(() => {
  nextTick(() => {
    initOrUpdateChart();
    initResizeObserver();
  });

  // 响应式调整
  window.addEventListener("resize", handleResize);
});

// 监听props变化，更新图表
watch(
  () => [props.target, props.sd, props.qcData, props.xAxisData, props.batchXAxisData, props.qcName, props.yAxisData, props.yAxisDataRight, props.markLines, props.echartsConfig, props.limitUp, props.limitDown],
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

const initResizeObserver = () => {
  if (!LJ_echarts.value || typeof ResizeObserver === "undefined") return;

  resizeObserver?.disconnect();
  resizeObserver = new ResizeObserver(() => {
    handleResize();
  });
  resizeObserver.observe(LJ_echarts.value);
};

/**
 * 导出图表为图片
 * @param {Object} options - 导出配置
 * @param {String} options.type - 图片类型：'png' | 'jpeg'，默认 'png'
 * @param {Number} options.pixelRatio - 图片分辨率倍数，默认 1（可设置为 2 或 3 提高清晰度）
 * @param {String} options.backgroundColor - 背景色，默认 '#fff'
 * @returns {String} base64 格式的图片数据 URL
 */
const getChartImage = (options = {}) => {
  if (!myChart) {
    console.warn("图表实例未初始化");
    return null;
  }

  const { type = "png", pixelRatio = 1, backgroundColor = "#fff" } = options;

  return myChart.getDataURL({
    type: type,
    pixelRatio: pixelRatio,
    backgroundColor: backgroundColor
  });
};

// 暴露方法给父组件
defineExpose({
  getChartImage
});

// 组件卸载时清理
onUnmounted(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
  if (myChart) {
    myChart.dispose();
    myChart = null;
  }
  window.removeEventListener("resize", handleResize);
});
</script>

<style scoped>
.lj-echarts-container {
  width: 100%;
  height: 100%;
}

.lj-echarts-chart {
  width: 100%;
  height: 100%;
  border: 1px solid #e0e0e0;
}
.testColor {
  color: "#333";
}
</style>
