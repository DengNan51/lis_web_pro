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
 * @param {Array} yAxisData - Y轴数据（可选）：null | 对象数组[{label:'-3SD',value:5.0,color:'red'}]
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
  },
  // Y轴数据配置（可选）- 如果传入则使用外部数据，否则根据 target、sd、rules 自动计算
  yAxisData: {
    type: Array,
    default: null // null | 对象数组[{label:'-3SD', value:4.6, color:'#E53935'}]
  },
  // 水平参考线配置（可选）- 与 yAxisData 配合使用
  markLines: {
    type: Array,
    default: null // null | 对象数组[{label:'-3SD', value:1, color:'#ff0000'}]
  },
  // 图表配置
  echartsConfig: {
    type: Object,
    default: () => ({
      xAxisType: 'date',           // X轴显示方式：batch-批次, date-日期
      showDate: false,             // 质控点显示--质控日期
      showStatus: false,           // 质控点显示--质控状态
      showResult: true,            // 质控点显示--质控结果
      showOperator: false,         // 质控点显示--操作者
      showCrossLine: false,        // 质控点显示--质控竖线（十字辅助线）
      showSplitLine: true,         // 显示质控实时分割线
      showLine: true,              // 显示质控图（折线）
      showPoints: true,            // 显示质控点
      padZero: false,              // 质控数据精度不够是否补0
      warningColor: '#FF9933',     // 警告线颜色
      outOfControlColor: '#E53935' // 失控线颜色
    })
  },
  // 详细信息字段（用于 tooltip 显示）
  instrument: {
    type: String,
    default: ''
  },
  qcBatch: {
    type: String,
    default: ''
  },
  qcExpiry: {
    type: String,
    default: ''
  },
  testItem: {
    type: String,
    default: ''
  },
  reagent: {
    type: String,
    default: ''
  },
  reagentBatch: {
    type: String,
    default: ''
  },
  calibrator: {
    type: String,
    default: ''
  },
  calibratorBatch: {
    type: String,
    default: ''
  },
  testMethod: {
    type: String,
    default: ''
  },
  resultUnit: {
    type: String,
    default: ''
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

  const { target, sd, qcName, qcData: data, rules, colors, echartsConfig } = props; //解构赋值获取props中的值
  
  // 根据配置提取 X 轴数据
  const xAxisCategories = data.map((item, index) => {
    if (echartsConfig.xAxisType === 'batch') {
      // 使用批次
      return item.batch || (index + 1);
    } else {
      // 使用日期（默认）
      return item.xData || item.index || (index + 1);
    }
  });
  
  // 为每个数据点生成 index（如果没有）
  const processedData = data.map((item, index) => ({
    ...item,
    index: item.index !== undefined ? item.index : index
  }));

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

  // 计算 Y 轴配置（支持外部传入或自动计算）
  let finalYMin, finalYMax, yInterval;
  let useCustomYAxis = false; // 是否使用自定义 Y 轴

  if (props.yAxisData && Array.isArray(props.yAxisData) && props.yAxisData.length > 0) {
    // 使用外部传入的 Y 轴数据（参考 Z_echarts 实现）
    useCustomYAxis = true;
    const values = props.yAxisData.map((item) => item.value);
    const minValue = Math.min(...values); // 1
    const maxValue = Math.max(...values); // 7
    yInterval = values.length > 1 ? (maxValue - minValue) / (values.length - 1) : sd; // 1
    finalYMin = 0; // X 轴在底部（-3SD 下方）
    finalYMax = maxValue + yInterval; // 封顶线位置（Y=8）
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
  }

  // 准备X轴数据（从0开始到10）
  const xAxisData = [];
  for (let i = 0; i <= 10; i++) {
    xAxisData.push(i);
  }

  // 准备 markLine 数据（如果使用外部 markLines）
  let markLineData = [];
  if (useCustomYAxis && props.markLines && Array.isArray(props.markLines)) {
    markLineData = props.markLines.map((line) => ({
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
    const values = props.yAxisData.map((item) => item.value);
    const maxValue = Math.max(...values); // 7
    const minValue = Math.min(...values); // 1
    const intervalValue = values.length > 1 ? (maxValue - minValue) / (values.length - 1) : 1; // 1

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

  // 准备线段series，每段线根据终点颜色变化（使用动态配置）
  const lineSegments = [];
  for (let i = 0; i < processedData.length - 1; i++) {
    const currentPoint = processedData[i];
    const nextPoint = processedData[i + 1];
    
    // 根据是否使用自定义 Y 轴来判断区域
    let nextZone;
    if (useCustomYAxis && props.yAxisData) {
      // 使用外部 Y 轴数据时，根据数值在 Y 轴上的位置判断区域
      const yAxisValues = props.yAxisData.map(item => item.value);
      const targetValue = yAxisValues.find(v => {
        const item = props.yAxisData.find(d => d.value === v);
        return item && item.label === "靶值";
      }) || yAxisValues[Math.floor(yAxisValues.length / 2)]; // 默认中间值
      
      const value = nextPoint.value;
      // 根据与靶值的偏离判断区域
      if (value >= yAxisValues[yAxisValues.length - 1] || value <= yAxisValues[0]) {
        nextZone = "outOfControl"; // 超出最外层范围
      } else if (value >= yAxisValues[yAxisValues.length - 2] || value <= yAxisValues[1]) {
        nextZone = "warning"; // 在次外层范围
      } else {
        nextZone = "normal"; // 正常范围
      }
    } else {
      // 使用原有逻辑
      nextZone = getZone(nextPoint.value, target, sd, rules);
    }
    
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
        [i, currentPoint.value],
        [i + 1, nextPoint.value]
      ],
      z: 5
    });
  }

  // 准备数据点（使用动态配置）
  const pointsData = processedData.map((item, index) => {
    // 根据是否使用自定义 Y 轴来判断区域
    let zone;
    if (useCustomYAxis && props.yAxisData) {
      // 使用外部 Y 轴数据时，根据数值在 Y 轴上的位置判断区域
      const yAxisValues = props.yAxisData.map(v => v.value);
      const value = item.value;
      
      // 根据与 Y 轴范围的关系判断区域
      if (value >= yAxisValues[yAxisValues.length - 1] || value <= yAxisValues[0]) {
        zone = "outOfControl"; // 超出最外层范围（失控）
      } else if (value >= yAxisValues[yAxisValues.length - 2] || value <= yAxisValues[1]) {
        zone = "warning"; // 在次外层范围（警告）
      } else {
        zone = "normal"; // 正常范围
      }
    } else {
      // 使用原有逻辑
      zone = getZone(item.value, target, sd, rules);
    }
    
    const color = getColorByZone(zone, colors);
    return {
      value: [index, item.value],  // 使用索引作为 X 轴位置
      itemStyle: {
        color: color,
        borderColor: color,
        borderWidth: 2
      },
      label: {
        show: true,
        position: "top",
        formatter: () => {
          // 根据配置显示不同内容
          const parts = [];
          
          // 默认显示值
          const precision = echartsConfig.padZero ? 3 : (item.value % 1 === 0 ? 0 : 3);
          parts.push(item.value.toFixed(precision));
          
          // 质控日期
          if (echartsConfig.showDate && item.xData) {
            parts.push(item.xData.substring(0, 10));
          }
          
          // 质控状态
          if (echartsConfig.showStatus && item.controlStatus) {
            parts.push(item.controlStatus);
          }
          
          // 质控结果
          if (echartsConfig.showResult && item.result !== undefined) {
            parts.push(item.result.toString());
          }
          
          // 操作者
          if (echartsConfig.showOperator && item.operator) {
            parts.push(item.operator);
          }
          
          return parts.join('\n');
        },
        color: "#000",
        fontSize: 11,
        backgroundColor: "rgba(255, 255, 255, 0.9)",
        padding: [2, 4],
        borderRadius: 2
      },
      // 存储完整数据用于tooltip
      rawData: item  // 存储原始数据对象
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
      trigger: echartsConfig.showCrossLine ? "axis" : "item",
      confine: true,
      axisPointer: echartsConfig.showCrossLine ? {
        type: "cross"
      } : undefined,
      formatter: (params) => {
        // 如果是十字辅助线模式，参数是数组
        if (echartsConfig.showCrossLine && Array.isArray(params)) {
          const dataPoint = params.find(p => p.seriesName === '数据点');
          if (dataPoint && dataPoint.data && dataPoint.data.rawData) {
            params = dataPoint;
          } else {
            return '';
          }
        }
        if (params.seriesName === "数据点" && params.data && params.data.rawData) {
          const item = params.data.rawData;
          
          // 构建 tooltip HTML
          let html = '<div style="text-align: left; line-height: 1.8;">';
          
          // 检验仪器
          if (props.instrument) {
            html += `<div>检验仪器: <strong>${props.instrument}</strong></div>`;
          }
          
          // 质控物
          if (props.qcName) {
            html += `<div>质控物: <strong>${props.qcName}</strong></div>`;
          }
          
          // 质控物批号
          if (props.qcBatch) {
            let batchInfo = `质控物批号: <strong>${props.qcBatch}</strong>`;
            if (props.qcExpiry) {
              batchInfo += ` 【${props.qcExpiry}】`;
            }
            html += `<div>${batchInfo}</div>`;
          }
          
          // 检验项目
          if (props.testItem) {
            html += `<div>检验项目: <strong>${props.testItem}</strong></div>`;
          }
          
          // 试剂
          if (props.reagent || props.reagentBatch) {
            html += `<div>试剂: ${props.reagent || ''}</div>`;
            if (props.reagentBatch) {
              html += `<div>试剂批号: ${props.reagentBatch}</div>`;
            }
          } else {
            html += `<div>试剂: </div><div>试剂批号: </div>`;
          }
          
          // 校准液
          if (props.calibrator || props.calibratorBatch) {
            html += `<div>校准液: ${props.calibrator || ''}</div>`;
            if (props.calibratorBatch) {
              html += `<div>校准液批号: ${props.calibratorBatch}</div>`;
            }
          } else {
            html += `<div>校准液: </div><div>校准液批号: </div>`;
          }
          
          // 靶值和标准差
          html += `<div>靶值: <strong>${props.target}</strong>  标准差: <strong>${props.sd}</strong></div>`;
          
          // 检验日期
          if (item.xData) {
            html += `<div>检验日期: <strong>${item.xData}</strong></div>`;
          }
          
          // 批次
          if (item.batch !== undefined) {
            html += `<div>批次: <strong>${item.batch}</strong></div>`;
          }
          
          // 检验结果
          if (item.result !== undefined) {
            let statusColor = '#000';
            if (item.controlStatus) {
              if (item.controlStatus.includes('失控')) statusColor = '#E53935';
              else if (item.controlStatus.includes('警告')) statusColor = '#FF9933';
              else if (item.controlStatus.includes('在控')) statusColor = '#6CB542';
            }
            html += `<div>检验结果: <strong>${item.result}</strong>  失控判定: <strong style="color: ${statusColor};">${item.controlStatus || ''}</strong></div>`;
          }
          
          // 违反规则
          if (item.violatedRules !== undefined) {
            html += `<div>违反规则: ${item.violatedRules || ''}</div>`;
          }
          
          // 原始结果
          if (item.originalResult !== undefined) {
            html += `<div>原始结果: ${item.originalResult || ''}</div>`;
          }
          
          // 检验方法
          if (props.testMethod) {
            html += `<div>检验方法: ${props.testMethod}</div>`;
          }
          
          // 结果单位
          if (props.resultUnit) {
            html += `<div>结果单位: ${props.resultUnit}</div>`;
          }
          
          // 备注
          if (item.remark !== undefined) {
            html += `<div>备注: ${item.remark || ''}</div>`;
          }
          
          // 操作者
          if (item.operator) {
            html += `<div>操作者: <strong>${item.operator}</strong></div>`;
          }
          
          html += '</div>';
          return html;
        }
        return "";
      }
    },
    xAxis: {
      type: "category",
      data: xAxisCategories,  // 使用 xData 作为类目
      boundaryGap: false,  // 折线图不留边界间隙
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
        fontSize: 12,
        rotate: echartsConfig.xAxisType === 'date' ? 45 : 0,  // 日期时旋转标签
        formatter: (value) => {
          if (echartsConfig.xAxisType === 'batch') {
            return '批次 ' + value;
          } else {
            // 如果是日期时间格式，只显示日期部分
            if (value && value.length > 10) {
              return value.substring(0, 10);
            }
            return value;
          }
        }
      },
      splitLine: {
        show: echartsConfig.showSplitLine,  // 根据配置显示分割线
        lineStyle: {
          color: '#e0e0e0',
          type: 'dashed'
        }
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
            // 如果使用自定义 Y 轴数据，则根据 yAxisData 显示标签和数值
            if (useCustomYAxis && props.yAxisData) {
              const item = props.yAxisData.find((d) => Math.abs(d.value - value) < 0.01);
              return item ? `${item.label}\n${item.value.toFixed(3)}` : "";
            }

            // 否则使用原有的自动计算逻辑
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

            // 其他刻度只显示数值
            return value.toFixed(3);
          }
        },
        splitLine: {
          show: echartsConfig.showSplitLine,  // 根据配置显示分割线
          lineStyle: {
            color: '#e0e0e0',
            type: 'dashed'
          }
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
            // 如果使用自定义 Y 轴数据，则根据 yAxisData 显示标签和数值
            if (useCustomYAxis && props.yAxisData) {
              const item = props.yAxisData.find((d) => Math.abs(d.value - value) < 0.01);
              return item ? `${item.label}\n${item.value.toFixed(3)}` : "";
            }

            // 否则使用原有的自动计算逻辑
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
          show: false  // 右侧 Y 轴不显示分割线，避免重复
        }
      }
    ],
    series: [
      // 如果不使用自定义Y轴，显示Y轴边界线
      ...(!useCustomYAxis
        ? [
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
              silent: true,
              z: 0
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
            // 警告上限线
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
                      [10, sd1Plus]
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
                width: 2
              },
              data: [
                [0, target],
                [10, target]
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
                      [10, sd1Minus]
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
            // 失控下限线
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
              : [])
          ]
        : []),
      // 添加所有线段（根据下一个点颜色）- 根据配置控制是否显示折线
      ...(echartsConfig.showLine ? lineSegments.map((seg) => ({ ...seg, yAxisIndex: 0 })) : []),
      // 数据点（在折线的拐点上）- 始终显示以保留标签，通过 symbolSize 控制点的显示
      {
        name: "数据点",
        type: "scatter",
        symbolSize: echartsConfig.showPoints ? 14 : 0,  // showPoints=false 时设为0隐藏点，但保留标签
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
  () => [props.target, props.sd, props.qcData, props.qcName, props.yAxisData, props.markLines, props.echartsConfig],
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
