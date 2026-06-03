<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 17:40:41
 * @Description: Z值质控图组件（Z-Score Chart）
 * 
 * 功能特性：
 * - 支持 Z 值标准化显示（-3SD ~ +3SD）
 * - 支持极限值截断显示（limitUp/limitDown）
 * - 支持不正常点标记（status=0 显示红色×，不参与折线连接）
 * - 支持质控点标签显示（日期、状态、结果、操作者）
 * - 支持 X 轴标签自动倾斜（防止重叠）
 * - 支持质控竖线和实时分割线
 * - 支持封顶线隐藏（hiddenTopLine）
 * - 所有参考线（markLines）为实线
 * - 固定使用折线连接（不支持平滑曲线）
 * 
 * 使用示例：
 * <Z_echarts :chart-data="zChartData" />
 * 
 * 详细配置请查看 index.vue 文件
-->
<template>
  <div ref="chartDom" class="z-echarts-container"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from "vue";
import * as echarts from "echarts";
import dayjs from "dayjs";
/**
 * 组件 Props
 * @property {Object} chartData - 图表数据配置对象
 * @property {Number} chartData.limitUp - 极限最高值，超出此值的数据会被截断显示
 * @property {Number} chartData.limitDown - 极限最低值，低于此值的数据会被截断显示
 * @property {Array} chartData.yAxisData - Y轴刻度配置，格式：[{label:'-3SD', value:-21.429, color:'#ff0000', hidden:false}]（value为实际SD值）
 * @property {Array} chartData.series - 折线数据，格式：[{name:'质控物1', data:[{value, date, batch, status, name, controlStatus}], color:'#333'}]（value为实际测量值）
 * @property {Array} chartData.markLines - 水平参考线配置，格式：[{label:'+3SD', value:55.725, color:'#ff0000', hidden:false}]（value为实际SD值）
 * @property {Object} chartData.echartsConfig - 图表显示配置
 * @property {String} chartData.echartsConfig.xAxisType - X轴显示方式：'date'(日期) | 'batch'(批次号)
 * @property {Boolean} chartData.echartsConfig.showLine - 是否显示折线，默认 true
 * @property {Boolean} chartData.echartsConfig.showSymbol - 是否显示数据点符号，默认 true
 * @property {Boolean} chartData.echartsConfig.showPoints - 是否显示质控点（包括×标记），默认 true
 * @property {Boolean} chartData.echartsConfig.showVerticalLine - 是否显示质控竖线，默认 false
 * @property {Boolean} chartData.echartsConfig.showSplitLine - 是否显示实时分割线，默认 false
 * @property {Boolean} chartData.echartsConfig.hiddenTopLine - 是否隐藏封顶线，默认 false
 * @property {Boolean} chartData.echartsConfig.showDate - 质控点标签是否显示日期，默认 false
 * @property {Boolean} chartData.echartsConfig.showStatus - 质控点标签是否显示状态，默认 false
 * @property {Boolean} chartData.echartsConfig.showResult - 质控点标签是否显示结果，默认 true
 * @property {Boolean} chartData.echartsConfig.showOperator - 质控点标签是否显示操作者，默认 false
 * @property {Boolean} chartData.echartsConfig.padZero - 数据精度不够是否补0，默认 false
 * @property {String} chartData.echartsConfig.verticalLineColor - 质控竖线颜色，默认 '#cccccc'
 * @property {String} chartData.echartsConfig.warningColor - 警告线颜色（±2SD），默认 '#FF9933'
 * @property {String} chartData.echartsConfig.outOfControlColor - 失控线颜色（±3SD），默认 '#E53935'
 * @property {String} chartData.echartsConfig.splitLineColor - 实时分割线颜色，默认 '#2E7D32'
 */
const props = defineProps({
  chartData: {
    type: Object,
    default: () => ({
      limitUp: null, // 极限最高值
      limitDown: null, // 极限最低值
      yAxisData: [], // Y轴刻度：[{label:'-3SD', value:2, color:'#ff0000', hidden:false}]
      series: [], // 折线数据：[{name:'质控物1', data:[...], color:'#333'}]
      markLines: [], // 水平参考线：[{label:'+3SD', value:8, color:'#ff0000', hidden:false}]
      echartsConfig: {} // 图表配置
    })
  }
});

const chartDom = ref(null);
let chartInstance = null;
let resizeObserver = null;

/** 质控状态编码转中文：0在控 1警告 2失控 */
const getQcStatusLabel = (qcStatus) => {
  if (qcStatus == "2") return "失控";
  if (qcStatus == "1") return "警告";
  if (qcStatus == "0") return "在控";
  return "";
};

const handleLegendSelectChanged = (params) => {
  if (!chartInstance) return;
  // params.selected 包含所有系列的选中状态，例如 { '质控物1': true, '质控物2': false }
  const currentOption = chartInstance.getOption();
  const series = currentOption.series;

  // 遍历所有系列，找到不正常点散点图并设置其显示状态
  series.forEach((s) => {
    if (s._parentSeriesName && params.selected[s._parentSeriesName] !== undefined) {
      // 根据父系列的选中状态来显示/隐藏不正常点
      const shouldShow = params.selected[s._parentSeriesName];
      chartInstance.dispatchAction({
        type: shouldShow ? "legendSelect" : "legendUnSelect",
        name: s.name
      });
    }
  });
};

// let xAxisData = [
//   { pc: "1-1", date: "2025-01-01 00:10:00" },

//   { pc: "1-2", date: "2025-01-01 00:20:00" }, //a: 1-2   b:2-3
//   // { pc: "1-3", date: "2025-01-01 00:20:00" },//a: 1-2   b:2-3

//   { pc: "1-3", date: "2025-01-01 00:30:00" },
//   { pc: "1-4", date: "2025-01-02 00:10:00" },
//   { pc: "1-5", date: "2025-01-02 00:20:00" },
//   { pc: "1-6", date: "2025-01-02 00:30:00" },
//   { pc: "1-7", date: "2025-01-03 00:24:00" },
//   { pc: "1-8", date: "2025-01-06 00:30:00" },
//   { pc: "1-9", date: "2025-01-08 00:30:00" },
//   { pc: "1-10", date: "2025-01-08 00:59:00" },
//   { pc: "1-xx", date: "2025-01-09 00:30:00" }
// ];

// 预定义的符号数组，自动循环分配
const SYMBOLS = ["circle", "triangle", "diamond", "rect", "roundRect", "pin", "arrow"];

/**
 * 初始化或更新图表
 *
 * 主要流程：
 * 1. 读取配置参数（xAxisType、showLine、showSymbol、showPoints 等）
 * 2. 分离正常点和不正常点（status !== 0 和 status === 0）
 * 3. 提取 X 轴分类数据（日期或批次号）
 * 4. 构建 Y 轴配置（支持对象数组格式自定义刻度）
 * 5. 构建水平参考线（markLines + 极限值线 + 封顶线）
 * 6. 构建 series 数据：
 *    - 折线 series（只包含正常点）
 *    - 散点 series（不正常点显示×标记）
 *    - 垂直线 series（质控竖线）
 *    - 实时分割线 series
 * 7. 应用图表配置并渲染
 */
const initChart = () => {
  if (!chartDom.value) return;

  // 只初始化一次，后续通过 setOption 进行更新
  if (!chartInstance) {
    chartInstance = echarts.init(chartDom.value);
    // 只绑定一次，避免每次更新都重复 off/on
    chartInstance.on("legendselectchanged", handleLegendSelectChanged);
  }

  // ========== 1. 读取图表配置参数 ==========
  const config = props.chartData.echartsConfig || {};
  // LJ 图配置项
  const xAxisType = config.xAxisType || "date"; // X轴类型：'date'-日期 | 'batch'-批次号
  const showSplitLine = config.showSplitLine !== undefined ? config.showSplitLine : false;
  const showLine = config.showLine !== undefined ? config.showLine : true; // 是否显示折线
  const smooth = false; // Z图固定使用折线，不使用平滑曲线
  const showSymbol = config.showSymbol !== undefined ? config.showSymbol : true; // 显示数据点符号
  const showPoints = config.showPoints !== undefined ? config.showPoints : true; // 显示质控点（LJ配置项）
  const connectNulls = config.connectNulls !== undefined ? config.connectNulls : true;
  const showVerticalLine = config.showVerticalLine !== undefined ? config.showVerticalLine : false; // 质控竖线
  const verticalLineColor = config.verticalLineColor || "#cccccc"; // 质控竖线颜色
  const hiddenTopLine = config.hiddenTopLine !== undefined ? config.hiddenTopLine : true; // 是否隐藏封顶线
  const warningColor = config.warningColor || "#FF9933"; // 警告线颜色
  const outOfControlColor = config.outOfControlColor || "#E53935"; // 失控线颜色
  const splitLineColor = config.splitLineColor || "#2E7D32"; // 实时分割线颜色
  // 标签显示配置项（参考 LJ 图）
  const showDate = config.showDate !== undefined ? config.showDate : false; // 显示日期
  const showStatus = config.showStatus !== undefined ? config.showStatus : false; // 显示状态
  const showResult = config.showResult !== undefined ? config.showResult : true; // 显示结果
  const showOperator = config.showOperator !== undefined ? config.showOperator : false; // 显示操作者
  const padZero = config.padZero !== undefined ? config.padZero : false; // 数据精度不够是否补0
  const useStatusColor = config.useStatusColor !== undefined ? config.useStatusColor : false; // true: 按质控状态着色 false: 按接口颜色着色

  // ========== 读取极限值配置 ==========
  // 从 chartData 顶层读取极限值（不再从 echartsConfig 中读取）
  const limitUp = props.chartData.limitUp !== undefined ? props.chartData.limitUp : null; // 极限最高值
  const limitDown = props.chartData.limitDown !== undefined ? props.chartData.limitDown : null; // 极限最低值

  // ========== 格式化日期分类 ==========
  const formatDateCategory = (value) => {
    if (!value) return "";
    return dayjs(value).format("YYYY-MM-DD");
  };

  const dateXAxisCategories = xAxisType === "date" ? Array.from(new Set((props.chartData?.xAxisData || []).map((item) => formatDateCategory(item)).filter(Boolean))) : [];

  const dateIndexMap = {};
  dateXAxisCategories.forEach((date, index) => {
    dateIndexMap[date] = index;
  });

  // ========== 2. 分离正常点和不正常点（根据 status 字段）==========
  /**
   * 正常点：status !== 0，显示为折线上的点
   * 不正常点：status === 0，显示为红色 × 标记
   * 为每个系列分别处理正常点和不正常点
   */
  const seriesProcessedData = [];
  const sourceSeries = props.chartData.series || [];
  // 按“是否使用”判定：status == 0 视为不正常点
  const isExcludedByStatus = (dataItem) => {
    if (!dataItem || typeof dataItem !== "object") return false;
    return dataItem.status == 0;
  };

  for (let seriesIndex = 0; seriesIndex < sourceSeries.length; seriesIndex++) {
    const series = sourceSeries[seriesIndex];
    // 找到同名系列
    const sameNameSeries = seriesProcessedData.find((item) => item.seriesName == series.name);
    // 同名系列复用同一个 symbol，没有同名时再取当前 symbol 或默认 symbol
    const resolvedSymbol = sameNameSeries ? sameNameSeries.symbol : series.symbol || SYMBOLS[seriesProcessedData.length % SYMBOLS.length];
    // const resolvedSymbol = series.symbol || SYMBOLS[seriesProcessedData.length % SYMBOLS.length];

    const processedNormalData = (series.normalData || []).map((dataItem, index) => {
      if (dataItem && typeof dataItem === "object") {
        const itemDate = formatDateCategory(dataItem.date);
        const fallbackDate = formatDateCategory(props.chartData?.xAxisData?.[index]);
        const xIndex = dateIndexMap[itemDate] ?? dateIndexMap[fallbackDate] ?? index;
        return { ...dataItem, index: xIndex };
      }
      return dataItem;
    });

    const processedExcludedData = (series.excludedData || []).map((dataItem, index) => {
      if (dataItem && typeof dataItem === "object") {
        const itemDate = formatDateCategory(dataItem.date);
        const fallbackDate = formatDateCategory(props.chartData?.xAxisData?.[index]);
        const xIndex = dateIndexMap[itemDate] ?? dateIndexMap[fallbackDate] ?? index;
        return { ...dataItem, index: xIndex };
      }
      return dataItem;
    });

    const processedBatchData = (series.data || []).map((dataItem, index) => {
      if (dataItem && typeof dataItem === "object") {
        return { ...dataItem, index };
      }
      return dataItem;
    });
    // 批次轴下也要拆分不正常点，避免不正常点被折线连接且 excludedData 为空
    const batchNormalData = processedBatchData.map((dataItem) => {
      if (!dataItem || typeof dataItem !== "object") return dataItem;
      if (isExcludedByStatus(dataItem)) return null;
      return dataItem;
    });
    const batchExcludedData = processedBatchData.map((dataItem) => {
      if (!dataItem || typeof dataItem !== "object") return null;
      if (isExcludedByStatus(dataItem)) return dataItem;
      return null;
    });

    const displayNormalData = [];
    const duplicateNormalData = [];
    const seenDateIndexes = new Set();
    const currentNormalData = xAxisType === "date" ? processedNormalData : batchNormalData;

    currentNormalData.forEach((dataItem) => {
      if (!dataItem || typeof dataItem !== "object") {
        displayNormalData.push(dataItem);
        return;
      }

      if (xAxisType !== "date") {
        displayNormalData.push(dataItem);
        return;
      }

      if (!seenDateIndexes.has(dataItem.index)) {
        seenDateIndexes.add(dataItem.index);
        displayNormalData.push(dataItem);
      } else {
        duplicateNormalData.push(dataItem);
      }
    });

    seriesProcessedData.push({
      seriesName: series.name, //系列名称
      color: series.color, //系列颜色
      symbol: resolvedSymbol, // 同名系列复用同一个符号
      normalData: displayNormalData, //正常点（已添加 index）
      duplicateNormalData, // 重复日期点，单独散点显示
      excludedData: props.chartData?.echartsConfig?.xAxisType === "date" ? processedExcludedData : batchExcludedData //不正常点（已添加 index）
    });
  }

  console.log("seriesProcessedData----每个系列的正常点和不正常点", seriesProcessedData);

  // ========== 3. 提取 X 轴分类数据 ==========
  /**
   * 从 series.data 中提取 X 轴数据（使用第一个 series，包含所有数据点）
   * 根据 xAxisType 配置选择显示：
   * - 'date'：显示日期（取 date 字段的前10位，格式 YYYY-MM-DD）
   * - 'batch'：显示批次号（使用 batch 字段）
   */
  let xAxisCategories = props.chartData?.echartsConfig?.xAxisType === "date" ? dateXAxisCategories : props.chartData?.batchXAxisData;
  let yAxisConfig = {};
  const yAxisData = props.chartData.yAxisData;

  if (yAxisData && Array.isArray(yAxisData) && yAxisData.length > 0) {
    // 判断是对象数组还是普通数组
    if (typeof yAxisData[0] === "object" && yAxisData[0].label !== undefined) {
      // 对象数组模式：[{label:'-3SD', value:2, color:'#ff0000'}, ...]
      const labels = yAxisData.map((item) => item.label);
      const values = yAxisData.map((item) => item.value);

      // 计算Y轴范围：确保 X 轴在图表底部
      const minValue = Math.min(...values); // 例如：-21.429
      const maxValue = Math.max(...values); // 例如：55.725
      const intervalValue = values.length > 1 ? (maxValue - minValue) / (values.length - 1) : 1; //间隔刻度

      // 计算 Y 轴最小值：在最小刻度值下方留一个刻度空间，让 X 轴显示在底部
      const finalYMin = minValue - intervalValue;

      // 计算 Y 轴最大值（参考 LJ_echarts 逻辑）
      let finalYMax;
      // 如果隐藏封顶线且有极限值，Y轴最大值就是极限值；否则在最大值上方留一个刻度
      if (hiddenTopLine && limitUp !== null && limitUp >= maxValue) {
        finalYMax = limitUp; // 隐藏封顶线时，Y轴最大值就是极限值（极限值线成为封顶线）
      } else {
        // 显示封顶线时：封顶线在最大值上方一个刻度
        // 如果有 limitUp 且 limitUp >= maxValue，封顶线应该在 limitUp 之上
        if (limitUp !== null && limitUp >= maxValue) {
          finalYMax = limitUp + intervalValue; // 封顶线在极限值之上
        } else {
          finalYMax = maxValue + intervalValue; // 封顶线在最大值上方留一个刻度
        }
      }

      yAxisConfig = {
        type: "value",
        min: finalYMin, // X轴在底部（最小刻度下方一个刻度位置）
        max: finalYMax, // 根据 hiddenTopLine 动态设置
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

  // 构建水平参考线配置（支持颜色配置）
  const markLineData = (props.chartData.markLines || []).map((line) => {
    // 根据标签选择颜色：优先使用 echartsConfig 配置，否则使用 markLines 中的颜色
    let lineColor = line.color || "#333";
    if (line.label.includes("3SD")) {
      lineColor = outOfControlColor;
    } else if (line.label.includes("2SD")) {
      lineColor = warningColor;
    }

    return {
      yAxis: line.value,
      label: {
        show: false // 不显示参考线标签，只显示Y轴刻度标签
      },
      lineStyle: {
        color: lineColor,
        width: line.label === "靶值" ? 1 : 1,
        type: "solid" // 所有 markLines 参考线都为实线
      }
    };
  });

  // 添加极限值线（如果配置了极限值）
  if (limitUp !== null) {
    markLineData.push({
      yAxis: limitUp,
      label: {
        show: false
      },
      lineStyle: {
        color: "#666666", // 深灰色
        width: 1,
        type: hiddenTopLine ? "solid" : "dashed" // 隐藏封顶线时，极限最高值线为实线（成为封顶线）
      }
    });
  }
  if (limitDown !== null) {
    markLineData.push({
      yAxis: limitDown,
      label: {
        show: false
      },
      lineStyle: {
        color: "#666666", // 深灰色
        width: 1,
        type: "dashed" // 极限最低值始终为虚线
      }
    });
  }

  // 自动添加顶部封顶线（灰色）- 使用 finalYMax（已考虑极限值）
  // 根据 hiddenTopLine 参数控制是否显示封顶线
  if (!hiddenTopLine && yAxisConfig.max !== undefined) {
    markLineData.push({
      yAxis: yAxisConfig.max, // 使用已经计算好的 Y 轴最大值（包含极限值考虑）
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

  // 颜色映射函数：根据 qcStatus 返回对应颜色
  const getColorByStatus = (qcStatus) => {
    if (qcStatus == "2") return outOfControlColor; // 失控 - 红色
    if (qcStatus == "1") return warningColor; // 警告 - 橙色
    return null; // 在控 - 绿色
  };

  // 统一管理颜色来源，避免散点、折线段、结束线各自使用不同规则
  const getSeriesBaseColor = (seriesColor) => {
    return seriesColor || "#5470c6";
  };

  const getPointColor = (dataItem, seriesColor) => {
    if (useStatusColor) {
      return getColorByStatus(dataItem.qcStatus) || getSeriesBaseColor(seriesColor);
    }

    return dataItem.color || getSeriesBaseColor(seriesColor);
  };

  const getLineColor = (dataItem, seriesColor) => {
    if (useStatusColor) {
      return getColorByStatus(dataItem.qcStatus) || getSeriesBaseColor(seriesColor);
    }

    return seriesColor || dataItem.color || "#5470c6";
  };

  // 统一提取点的 y 值（兼容 value/measuredValue 两种结构）
  const getPointYValue = (point) => {
    if (!point) return undefined;
    if (point.measuredValue !== undefined) return Number(point.measuredValue);
    if (Array.isArray(point.value)) return Number(point.value[1]);
    if (point.value !== undefined) return Number(point.value);
    return undefined;
  };

  // 统一提取点的 x 轴索引（兼容 index/value[0]）
  const getPointXIndex = (point) => {
    if (!point) return undefined;
    if (point.index !== undefined) return Number(point.index);
    if (Array.isArray(point.value)) return Number(point.value[0]);
    return undefined;
  };

  // 按当前 hovered 点坐标聚合同坐标重复点，确保 tooltip 能同时展示
  const collectSamePositionPoints = (currentPoint, currentSeriesName) => {
    const xIndex = getPointXIndex(currentPoint);
    const yValue = getPointYValue(currentPoint);
    if (xIndex === undefined || yValue === undefined) return [];

    const result = [];
    const yTolerance = 1; // 设置允许的 Y 轴误差范围

    seriesProcessedData.forEach((seriesItem) => {
      if (seriesItem.seriesName == "_markLineCarrier_") return;

      const allPoints = [...(seriesItem.normalData || []), ...(seriesItem.excludedData || [])];
      allPoints.forEach((pointItem) => {
        const pointX = getPointXIndex(pointItem);
        const pointY = getPointYValue(pointItem);
        if (pointX === undefined || pointY === undefined) return;
        if (pointX == xIndex && Math.abs(pointY - yValue) <= yTolerance) {
          result.push({
            seriesName: seriesItem.seriesName,
            item: pointItem
          });
        }
      });
    });

    // 当前系列优先展示在最上方，便于和鼠标指向保持一致
    return result.sort((a, b) => {
      if (a.seriesName == currentSeriesName && b.seriesName != currentSeriesName) return -1;
      if (a.seriesName != currentSeriesName && b.seriesName == currentSeriesName) return 1;
      return 0;
    });
  };

  // 生成散点图里的单个点数据
  const createScatterPoint = (dataItem, seriesColor) => {
    let processedValue = dataItem.value;
    let originalValue = dataItem.value;

    if (limitUp !== null && dataItem.value > limitUp) {
      processedValue = limitUp;
    }
    if (limitDown !== null && dataItem.value < limitDown) {
      processedValue = limitDown;
    }

    const pointColor = getPointColor(dataItem, seriesColor);

    return {
      value: [dataItem.index, processedValue],
      rawData: {
        ...dataItem,
        value: processedValue,
        originalValue: originalValue !== processedValue ? originalValue : undefined
      },
      itemStyle: {
        color: pointColor,
        borderColor: "#fff",
        borderWidth: 2
      },
      label: {
        show: true,
        position: "top",
        distance: 0,
        formatter: () => {
          const parts = [];

          if (showDate && dataItem.date) {
            parts.push(dayjs(dataItem.date).format("YYYY-MM-DD"));
          }
          if (showStatus && dataItem.qcStatusName) {
            parts.push(dataItem.qcStatusName);
          }
          if (showResult && dataItem.measuredValue !== undefined) {
            parts.push(dataItem.measuredValue);
          }
          if (showOperator && dataItem.operator) {
            parts.push(dataItem.operator);
          }
          return parts.join("\n");
        },
        color: "#000",
        fontSize: 12,
        padding: [1, 1],
        borderRadius: 2
      }
    };
  };

  const option = {
    tooltip: {
      // trigger: "axis", // 固定使用 axis 模式
      // axisPointer: {
      //   type: "cross",
      //   crossStyle: {
      //     color: "#999"
      //   }
      // },
      // confine: true,
      trigger: "item", // 触发类型：axis-坐标轴触发（十字线），item-数据项触发
      enterable: true, // 允许鼠标移入 tooltip 内部进行滚动和交互
      confine: false, // 是否将 tooltip 限制在图表区域内
      appendToBody: true, // 挂载到 body，避免父容器 overflow 裁剪 tooltip
      extraCssText: "z-index: 99;",
      // hideDelay: 0,
      // transitionDuration: 100,
      axisPointer: undefined,
      formatter: (param) => {
        const item = param?.data?.rawData || param?.data;
        if (!item) return "";
        const getText = (value) => {
          return value == null ? "" : String(value);
        };
        const qcStatus = getText(getQcStatusLabel(item.qcStatus));

        let html = '<div style="text-align:left;line-height:1.8;">';
        const samePositionPoints = collectSamePositionPoints(item, param.seriesName);

        if (samePositionPoints.length > 1) {
          html += `<div style="margin-bottom:8px;font-weight:600;">重复点(${samePositionPoints.length})</div>`;
          samePositionPoints.forEach((pointInfo) => {
            const pointItem = pointInfo.item;
            const qcStatus = getText(getQcStatusLabel(pointItem.qcStatus));
            html += `<div style="margin-top:4px;padding-top:4px;border-top:1px solid #f0f0f0;">`;
            html += `<div>系列: <strong>${getText(pointInfo.seriesName)}</strong></div>`;
            html += `<div>检验仪器: <strong>${getText(pointItem.instrumentName)}</strong></div>`;
            html += `<div>质控物: <strong>${getText(pointItem.qcName)}</strong></div>`;
            html += `<div>质控物批号: <strong>${getText(pointItem.batchName)}</strong></div>`;
            html += `<div>检验项目: <strong>${getText(pointItem.itemName)}</strong></div>`;
            html += `<div>试剂: <strong>${getText(pointItem.reagentName)}</strong></div>`;
            html += `<div>试剂批号: <strong>${getText(pointItem.reagentBatchNo)}</strong></div>`;
            html += `<div>校准液: <strong>${getText(pointItem.calibratorName)}</strong></div>`;
            html += `<div>校准液批号: <strong>${getText(pointItem.calibratorBatchNo)}</strong></div>`;
            html += `<div>靶值: <strong>${getText(pointItem.targetValue)}</strong></div>`;
            html += `<div>标准差: <strong>${getText(pointItem.stdDev)}</strong></div>`;
            html += `<div>检验日期: <strong>${getText(pointItem.instrumentTime)}</strong></div>`;
            html += `<div>批次: <strong>${getText(pointItem.batch)}</strong></div>`;
            html += `<div>检验结果: <strong>${getText(pointItem.measuredValue)}</strong></div>`;
            let statusColor = "#000";
            if (qcStatus == "失控") statusColor = "#E53935";
            else if (qcStatus == "警告") statusColor = "#FF9933";
            else if (qcStatus == "在控") statusColor = "#6CB542";
            html += `<div>失控判定: <strong style="color: ${statusColor};">${qcStatus}</strong></div>`;
            html += `<div>违反规则: <strong>${getText(pointItem.ruleName || pointItem.ruleIds)}</strong></div>`;
            html += `<div>原始结果: <strong>${getText(pointItem.originalInstrumentResult)}</strong></div>`;
            html += `<div>检验方法: <strong>${getText(pointItem.testMethod)}</strong></div>`;
            html += `<div>结果单位: <strong>${getText(pointItem.resultUnit)}</strong></div>`;
            html += `<div>备注: <strong>${getText(pointItem.remark)}</strong></div>`;
            html += `<div>操作者: <strong>${getText(pointItem.operator)}</strong></div>`;
            html += `</div>`;
          });
        } else {
          html += `<div style="margin-bottom:8px;font-weight:600;">${getText(param.seriesName)}</div>`;
          html += `<div>检验仪器: <strong>${getText(item.instrumentName)}</strong></div>`;
          html += `<div>质控物: <strong>${getText(item.qcName)}</strong></div>`;
          html += `<div>质控物批号: <strong>${getText(item.batchName)}</strong></div>`;
          html += `<div>检验项目: <strong>${getText(item.itemName)}</strong></div>`;
          html += `<div>试剂: <strong>${getText(item.reagentName)}</strong></div>`;
          html += `<div>试剂批号: <strong>${getText(item.reagentBatchNo)}</strong></div>`;
          html += `<div>校准液: <strong>${getText(item.calibratorName)}</strong></div>`;
          html += `<div>校准液批号: <strong>${getText(item.calibratorBatchNo)}</strong></div>`;
          html += `<div>靶值: <strong>${getText(item.targetValue)}</strong></div>`;
          html += `<div>标准差: <strong>${getText(item.stdDev)}</strong></div>`;
          html += `<div>检验日期: <strong>${getText(item.instrumentTime)}</strong></div>`;
          html += `<div>批次: <strong>${getText(item.batch)}</strong></div>`;
          html += `<div>检验结果: <strong>${getText(item.measuredValue)}</strong></div>`;
          let statusColor = "#000";
          if (qcStatus == "失控") statusColor = "#E53935";
          else if (qcStatus == "警告") statusColor = "#FF9933";
          else if (qcStatus == "在控") statusColor = "#6CB542";
          html += `<div>失控判定: <strong style="color: ${statusColor};">${qcStatus}</strong></div>`;
          html += `<div>违反规则: <strong>${getText(item.ruleName || item.ruleIds)}</strong></div>`;
          html += `<div>原始结果: <strong>${getText(item.originalInstrumentResult)}</strong></div>`;
          html += `<div>检验方法: <strong>${getText(item.testMethod)}</strong></div>`;
          html += `<div>结果单位: <strong>${getText(item.resultUnit)}</strong></div>`;
          html += `<div>备注: <strong>${getText(item.remark)}</strong></div>`;
          html += `<div>操作者: <strong>${getText(item.operator)}</strong></div>`;
        }

        html += "</div>";
        return html;
      }
    },
    legend: {
      show: true, // 始终显示图例
      data:
        seriesProcessedData
          ?.filter((s) => s.seriesName !== "_markLineCarrier_") // 过滤掉隐藏的 markLine 承载系列
          .map((s) => ({
            name: s.seriesName,
            // legend 和折线拐点统一复用预处理阶段固化的 symbol
            icon: s.symbol
          })) || [],
      top: 0,
    },
    grid: {
      left: "4%",
      right: "4%",
      bottom: "15%", // 增加底部空间，为倾斜的 X 轴标签预留空间
      top: hiddenTopLine ? "10%" : "6%", // 隐藏封顶线时增加顶部空间，防止数据点标签被裁剪
      containLabel: true
    },
    xAxis: {
      type: "category",
      boundaryGap: true,
      data: xAxisCategories, // 从 series.data 中提取的 X 轴数据
      axisLine: {
        show: true,
        lineStyle: {
          color: "#333"
        },
        onZero: props.limitDown > 0
      },
      axisTick: {
        show: false //隐藏x轴刻度
      },
      axisLabel: {
        // rotate: 45, // 标签倾斜 45 度，避免数据过多时重叠
        interval: "0", // 自动计算间隔，避免标签重叠 还有其他属性  auto:自动计算 0:展示全部
        fontSize: 11,
        formatter: (value) => {
          return props.chartData?.echartsConfig?.xAxisType === "date" ? dayjs(value).format("D") : value;
        }
      },
      splitLine: {
        show: false // X轴不显示分割线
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
    series: [
      // 独立的隐藏系列，专门用于显示水平参考线（markLine）
      // 不参与数据展示和图例，确保 series 为空或第一个系列被隐藏时，参考线仍然显示
      ...(markLineData.length > 0
        ? [
            {
              name: "_markLineCarrier_", // 特殊名称，不显示在图例中
              type: "line",
              data: [], // 无数据点
              silent: true, // 不响应鼠标事件
              legendHoverLink: false,
              symbol: "none",
              lineStyle: {
                opacity: 0 // 完全透明，不显示线条
              },
              markLine: {
                silent: true,
                symbol: "none",
                data: markLineData
              },
              yAxisIndex: 0,
              z: -1 // 最底层
            }
          ]
        : []),
      // 折线分段 series（根据下一个点的 qcStatus 着色）
      ...(showLine
        ? seriesProcessedData.flatMap((processedItem, seriesIndex) => {
            // 过滤掉 null 值，获取有效数据点
            const validData = processedItem.normalData
              .map((dataItem, originalIndex) => {
                if (dataItem === null || dataItem === undefined) return null;
                if (typeof dataItem !== "object") return null;

                let processedValue = dataItem.value;
                let originalValue = dataItem.value;

                // 极限值截断处理
                if (limitUp !== null && dataItem.value > limitUp) {
                  processedValue = limitUp;
                }
                if (limitDown !== null && dataItem.value < limitDown) {
                  processedValue = limitDown;
                }

                return {
                  ...dataItem,
                  originalIndex,
                  value: processedValue,
                  originalValue: originalValue !== processedValue ? originalValue : undefined,
                  color: processedItem.color
                };
              })
              .filter((item) => item !== null);

            // 生成折线段数组
            const lineSegments = [];
            for (let i = 0; i < validData.length - 1; i++) {
              const currentPoint = validData[i];
              const nextPoint = validData[i + 1];

              // 根据下一个点的 qcStatus 确定颜色
              const segmentColor = getLineColor(nextPoint, processedItem.color);

              lineSegments.push({
                name: `_lineSegment_${processedItem.seriesName}`, // 添加前缀以在 tooltip 中过滤
                type: "line",
                symbol: "none", // 折线段不显示符号
                lineStyle: {
                  color: segmentColor,
                  width: 2
                },
                data: [
                  [currentPoint.index, currentPoint.value],
                  [nextPoint.index, nextPoint.value]
                ],
                yAxisIndex: 0,
                smooth: smooth,
                z: 5, // 折线段层级
                silent: false
              });
            }

            // 计算同一X轴下多Y值连接线：主点+重复点一起参与，按Y值排序后用红色虚线连接
            const duplicateValidData = processedItem.duplicateNormalData
              .filter((dataItem) => dataItem !== null && dataItem !== undefined)
              .map((dataItem) => {
                let processedValue = dataItem.value;
                const originalValue = dataItem.value;
                if (limitUp !== null && dataItem.value > limitUp) {
                  processedValue = limitUp;
                }
                if (limitDown !== null && dataItem.value < limitDown) {
                  processedValue = limitDown;
                }
                return {
                  ...dataItem,
                  value: processedValue,
                  originalValue: originalValue !== processedValue ? originalValue : undefined,
                  color: dataItem.color
                };
              });
            const sameXLineData = [...validData, ...duplicateValidData];
            const sameXPointMap = {};
            sameXLineData.forEach((dataItem) => {
              const xIndex = dataItem.index;
              if (!sameXPointMap[xIndex]) {
                sameXPointMap[xIndex] = [];
              }
              sameXPointMap[xIndex].push(dataItem);
            });
            const duplicateXDashedSegments = [];
            Object.keys(sameXPointMap).forEach((xKey) => {
              const pointList = sameXPointMap[xKey];
              if (!pointList || pointList.length < 2) return;

              const sortedPointList = [...pointList].sort((a, b) => a.value - b.value);
              for (let i = 0; i < sortedPointList.length - 1; i++) {
                const startPoint = sortedPointList[i];
                const endPoint = sortedPointList[i + 1];
                duplicateXDashedSegments.push({
                  name: `_duplicateXLine_${processedItem.seriesName}`,
                  type: "line",
                  symbol: "none",
                  lineStyle: {
                    color: "#ff0000",
                    width: 1,
                    type: "dashed"
                  },
                  data: [
                    [startPoint.index, startPoint.value],
                    [endPoint.index, endPoint.value]
                  ],
                  yAxisIndex: 0,
                  z: 6,
                  silent: true
                });
              }
            });

            // 拐点 series（根据下一个点的 qcStatus 着色）
            const seriesBaseColor = getSeriesBaseColor(processedItem.color);
            const pointsSeries = {
              name: processedItem.seriesName,
              type: "scatter",
              data: validData.map((dataItem) => createScatterPoint(dataItem, processedItem.color)),
              yAxisIndex: 0,
              // 图例颜色优先使用接口返回的 series.color，不跟随单点状态色变化
              itemStyle: {
                color: seriesBaseColor
              },
              symbol: showSymbol ? processedItem.symbol : "none",
              symbolSize: showSymbol ? 12 : 0,
              showSymbol: showSymbol,
              showAllSymbol: true,
              sampling: "none",
              z: 10 // 拐点层级高于折线段
            };

            const duplicatePointData = processedItem.duplicateNormalData.map((dataItem) => createScatterPoint(dataItem, processedItem.color));

            const duplicatePointsSeries = duplicatePointData.length
              ? {
                  name: processedItem.seriesName,
                  type: "scatter",
                  legendHoverLink: false,
                  _parentSeriesName: processedItem.seriesName,
                  data: duplicatePointData,
                  yAxisIndex: 0,
                  symbol: showSymbol ? processedItem.symbol : "none",
                  symbolSize: showSymbol ? 12 : 0,
                  showSymbol: showSymbol,
                  showAllSymbol: true,
                  sampling: "none",
                  z: 10
                }
              : null;

            const lineEndMarkerSeries =
              validData.length > 0
                ? {
                    name: `折线结束标记_${processedItem.seriesName}`,
                    type: "line",
                    symbol: "none",
                    legendHoverLink: false,
                    lineStyle: {
                      color: getLineColor(validData[validData.length - 1], processedItem.color),
                      width: 1,
                      type: "solid"
                    },
                    data: [
                      [validData[validData.length - 1].index, yAxisConfig.min],
                      [validData[validData.length - 1].index, yAxisConfig.max]
                    ],
                    yAxisIndex: 0,
                    z: 3,
                    silent: true
                  }
                : null;

            // 返回：折线段数组 + 拐点 series + 重复点散点 series + 结束标记竖线
            // return [...lineSegments, pointsSeries, duplicatePointsSeries, lineEndMarkerSeries];
            return [...lineSegments, ...duplicateXDashedSegments, pointsSeries, duplicatePointsSeries];
          })
        : []),
      // 不正常点（status=0）的 X 标记显示 - 根据 showPoints 控制显示/隐藏
      // 为每个系列分别创建不正常点散点图
      ...(showPoints
        ? seriesProcessedData.flatMap((processedItem, seriesIndex) => {
            // 如果该系列没有不正常点，返回空数组
            if (processedItem.excludedData.length === 0) return [];
            return [
              {
                name: `${processedItem.seriesName}-不正常点`,
                type: "scatter",
                // 不在图例中显示不正常点（通过监听 legend 事件来控制显示/隐藏）
                legendHoverLink: false,
                // 添加自定义属性，用于关联到对应的折线系列
                _parentSeriesName: processedItem.seriesName,
                symbol: "circle", // 使用圆形作为基础（实际不显示）
                symbolSize: 1, // 符号尺寸设为最小
                itemStyle: {
                  color: "transparent", // 透明，不显示符号本身
                  borderWidth: 0
                },
                label: {
                  show: true, // 显示标签
                  fontSize: 18, // 字体大小
                  fontWeight: "bold", // 加粗
                  color: "#ff0000", // 红色
                  formatter: () => {
                    // 不正常点只显示 × 符号
                    return "×";
                  }
                },
                data: processedItem.excludedData
                  .filter((dataItem) => dataItem !== null && dataItem !== undefined) // 过滤掉 null 值
                  .map((dataItem) => {
                    let processedValue = dataItem.value;
                    let originalValue = dataItem.value;

                    // 极限值截断处理
                    if (limitUp !== null && dataItem.value > limitUp) {
                      processedValue = limitUp;
                    }
                    if (limitDown !== null && dataItem.value < limitDown) {
                      processedValue = limitDown;
                    }

                    return {
                      value: [dataItem.index, processedValue],
                      rawData: {
                        ...dataItem,
                        value: processedValue,
                        originalValue: originalValue !== processedValue ? originalValue : undefined
                      }
                    };
                  }),
                z: 11, // 层级高于普通数据点
                yAxisIndex: 0
              }
            ];
          })
        : []),
      // 垂直线 series（正常点，根据 showVerticalLine 控制）
      ...(showVerticalLine && props.chartData.series && props.chartData.series.length > 0
        ? props.chartData.series.flatMap((seriesItem, seriesIndex) => {
            // props.chartData?.echartsConfig?.xAxisType === "date" 分为两种情况 normalData：正常数据     excludedData：不正常点 打岔的   ： data:质控
            const seriesData = props.chartData?.echartsConfig?.xAxisType === "date" ? seriesItem.normalData || [] : seriesItem.data || [];
            return seriesData
              .map((dataItem, dataIndex) => {
                // 跳过 null 值
                if (dataItem === null || dataItem === undefined) return null;

                // 跳过不正常点（status=0），不正常点的垂直线单独处理
                if (typeof dataItem === "object" && dataItem.status === 0) {
                  return null;
                }

                const yValue = typeof dataItem === "object" ? dataItem.value : dataItem;
                if (yValue === null || yValue === undefined) return null;

                // 计算 Y 轴最小值（X 轴底部位置）
                const yMin = yAxisConfig.min !== undefined ? yAxisConfig.min : 0;
                const itemDate = formatDateCategory(dataItem?.date);
                const fallbackDate = formatDateCategory(props.chartData?.xAxisData?.[dataIndex]);
                const xIndex = xAxisType === "date" ? (dateIndexMap[itemDate] ?? dateIndexMap[fallbackDate] ?? dataIndex) : dataIndex;

                return {
                  name: `垂直线_${seriesIndex}_${dataIndex}`,
                  type: "line",
                  symbol: "none",
                  lineStyle: {
                    color: verticalLineColor, // 使用配置的颜色
                    width: 1,
                    type: "dashed" //虚线
                  },
                  data: [
                    [xIndex, yMin], // 从X轴底部开始
                    [xIndex, yValue] // 到数据点位置
                  ],
                  z: 1, // 层级设为最低，在其他元素下方
                  yAxisIndex: 0,
                  silent: true // 不响应鼠标事件
                };
              })
              .filter((item) => item !== null); // 过滤掉 null 值
          })
        : []),
      // 不正常点（排除点）的垂直引线 - 根据 showVerticalLine 和 showPoints 控制
      ...(showVerticalLine && showPoints
        ? seriesProcessedData.flatMap((processedItem, seriesIndex) => {
            // 如果该系列没有不正常点，返回空数组
            if (processedItem.excludedData.length === 0) return [];

            // 计算 Y 轴最小值（X 轴底部位置）
            const yMin = yAxisConfig.min !== undefined ? yAxisConfig.min : 0;

            return processedItem.excludedData
              .filter((dataItem) => dataItem !== null && dataItem !== undefined)
              .map((dataItem, dataIndex) => {
                let processedValue = dataItem.value;

                // 极限值截断处理
                if (limitUp !== null && dataItem.value > limitUp) {
                  processedValue = limitUp;
                }
                if (limitDown !== null && dataItem.value < limitDown) {
                  processedValue = limitDown;
                }

                return {
                  name: `排除点垂直线_${seriesIndex}_${dataIndex}`,
                  type: "line",
                  symbol: "none",
                  lineStyle: {
                    color: "#ff0000", // 红色
                    width: 1,
                    type: "dashed" // 虚线
                  },
                  data: [
                    [dataItem.index, yMin], // 从X轴底部开始
                    [dataItem.index, processedValue] // 到X标记位置
                  ],
                  z: 6, // 层级高于折线段(z:5)，避免被遮挡
                  yAxisIndex: 0,
                  silent: true // 不响应鼠标事件
                };
              });
          })
        : []),
      // 实时分割线 series（深绿色竖线，根据数据点的 showSplitLine 属性控制）
      ...(config.showSplitLine && props.chartData.series && props.chartData.series.length > 0
        ? props.chartData.series.flatMap((seriesItem, seriesIndex) => {
            const seriesData = props.chartData?.echartsConfig?.xAxisType === "date" ? seriesItem.normalData || [] : seriesItem.data || [];
            return seriesData
              .map((dataItem, dataIndex) => {
                // 只处理有 showSplitLine=true 的数据点
                if (!dataItem || typeof dataItem !== "object" || !dataItem.showSplitLine) return null;

                const yValue = dataItem.value;
                if (yValue === null || yValue === undefined) return null;

                // 计算 Y 轴最大值和最小值
                const yMin = yAxisConfig.min !== undefined ? yAxisConfig.min : 0;
                const yMax = yAxisConfig.max !== undefined ? yAxisConfig.max : 10;
                const itemDate = formatDateCategory(dataItem?.date);
                const fallbackDate = formatDateCategory(props.chartData?.xAxisData?.[dataIndex]);
                const xIndex = xAxisType === "date" ? (dateIndexMap[itemDate] ?? dateIndexMap[fallbackDate] ?? dataIndex) : dataIndex;

                return {
                  name: `实时分割线_${seriesIndex}_${dataIndex}`,
                  myLineType: "ssfgx",
                  type: "line",
                  symbol: "none",
                  lineStyle: {
                    color: splitLineColor, // 使用配置的实时分割线颜色
                    width: 2,
                    type: "solid"
                  },
                  data: [
                    [xIndex, yMin], // 从Y轴底部开始
                    [xIndex, yMax] // 到Y轴顶部
                  ],
                  z: 4, // 层级在参考线上方，折线下方
                  yAxisIndex: 0,
                  silent: true // 不响应鼠标事件
                };
              })
              .filter((item) => item !== null);
          })
        : []),
      // 实时分割线日期标签（批次模式专用）
      ...(config.showSplitLine && xAxisType === "batch" && props.chartData.series && props.chartData.series.length > 0
        ? (() => {
            // 合并所有系列中 showSplitLine=true 的数据
            const allSplitLineData = [];
            props.chartData.series.forEach((seriesItem) => {
              const seriesData = seriesItem.data || [];
              seriesData.forEach((dataItem, dataIndex) => {
                if (dataItem && typeof dataItem === "object" && dataItem.showSplitLine && dataItem.date) {
                  allSplitLineData.push({
                    index: dataIndex,
                    date: dataItem.date
                  });
                }
              });
            });

            // 去重（同一位置可能有多个系列的数据点）
            const uniqueData = allSplitLineData.filter((item, index, self) => index === self.findIndex((t) => t.index === item.index));

            // 生成日期标签
            const dateLabels = uniqueData.map((item) => {
              const dateStr = item.date.substring(0, 10); // 提取 YYYY-MM-DD
              return {
                value: [item.index, yAxisConfig.min !== undefined ? yAxisConfig.min : 0],
                label: {
                  show: true,
                  formatter: dateStr,
                  position: "right", // 分割线右侧
                  offset: [5, -12], // 右侧5px，上方12px
                  color: "#666",
                  fontSize: 11,
                  // backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  padding: [2, 4],
                  borderRadius: 2
                }
              };
            });

            return dateLabels.length > 0
              ? [
                  {
                    name: "分割线日期标签",
                    type: "scatter",
                    symbolSize: 0,
                    data: dateLabels,
                    z: 12,
                    yAxisIndex: 0,
                    silent: true
                  }
                ]
              : [];
          })()
        : []),
      // 如果没有折线但有参考线，添加一个隐藏的 series 来显示 markLine
      ...(!showLine && markLineData.length > 0
        ? [
            {
              name: "参考线",
              type: "line",
              data: [], // 空数据
              yAxisIndex: 0,
              markLine: {
                silent: true,
                symbol: "none",
                data: markLineData
              }
            }
          ]
        : [])
    ]
  };

  // 不合并，直接替换，避免旧状态/旧 series 残留
  chartInstance.setOption(option, true);
};

const handleResize = () => {
  chartInstance?.resize();
};

const initResizeObserver = () => {
  if (!chartDom.value || typeof ResizeObserver === "undefined") return;

  resizeObserver?.disconnect();
  resizeObserver = new ResizeObserver(() => {
    handleResize();
  });
  resizeObserver.observe(chartDom.value);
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
    initResizeObserver();
  });

  // 只绑定一次 resize，避免 watch 更新时重复绑定
  window.addEventListener("resize", handleResize);
});

/**
 * 导出图表为图片
 * @param {Object} options - 导出配置
 * @param {String} options.type - 图片类型：'png' | 'jpeg'，默认 'png'
 * @param {Number} options.pixelRatio - 图片分辨率倍数，默认 1（可设置为 2 或 3 提高清晰度）
 * @param {String} options.backgroundColor - 背景色，默认 '#fff'
 * @returns {String} base64 格式的图片数据 URL
 */
const getChartImage = (options = {}) => {
  if (!chartInstance) {
    console.warn("图表实例未初始化");
    return null;
  }

  const { type = "png", pixelRatio = 1, backgroundColor = "#fff" } = options;

  return chartInstance.getDataURL({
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
onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
  window.removeEventListener("resize", handleResize);
  if (chartInstance) {
    chartInstance.dispose();
    chartInstance = null;
  }
});
</script>

<style scoped lang="scss">
.z-echarts-container {
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 400px;
  border: 1px solid #e0e0e0;
}
</style>
