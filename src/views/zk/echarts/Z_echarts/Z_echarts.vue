<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 17:40:41
 * @Description: Z值图表组件
-->
<template>
  <div ref="chartDom" class="z-echarts-container"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from "vue";
import * as echarts from "echarts";

const props = defineProps({
  chartData: {
    type: Object,
    default: () => ({
      // 注意：不再使用 xAxisData，X 轴数据从 series.data 中提取
      yAxisData: null, // Y轴数据：null | 数字数组[1,2,3...] | 对象数组[{label:'-3SD',value:1,color:'red'}]
      series: [], // 折线数据：[{name:'质控物1',data:[{value,date,batch,...}],symbol:'circle'}]
      markLines: [], // 水平参考线：[{label:'-3SD',value:1,color:'red'}]
      echartsConfig: {} // 图表配置（包含 xAxisType: 'date'|'batch'）
    })
  }
});

const chartDom = ref(null);
let chartInstance = null;

// 预定义的符号数组，自动循环分配
const SYMBOLS = ['circle', 'triangle', 'diamond', 'rect', 'roundRect', 'pin', 'arrow'];

const initChart = () => {
  if (!chartDom.value) return;

  // 销毁已存在的实例
  if (chartInstance) {
    chartInstance.dispose();
  }

  chartInstance = echarts.init(chartDom.value);

  // 获取配置，提供默认值（使用与 LJ 图相同的配置项）
  const config = props.chartData.echartsConfig || {};
  // LJ 图配置项
  const xAxisType = config.xAxisType || 'date'; // X轴类型：'date'-日期 | 'batch'-批次号
  const showSplitLine = config.showSplitLine !== undefined ? config.showSplitLine : false;
  const showLine = config.showLine !== undefined ? config.showLine : true; // 是否显示折线
  const smooth = false; // Z图固定使用折线，不使用平滑曲线
  const showSymbol = config.showSymbol !== undefined ? config.showSymbol : true;
  const connectNulls = config.connectNulls !== undefined ? config.connectNulls : false;
  const showVerticalLine = config.showVerticalLine !== undefined ? config.showVerticalLine : false; // 质控竖线
  const verticalLineColor = config.verticalLineColor || '#2E7D32'; // 质控竖线颜色

  // 从 series.data 中提取 X 轴数据（使用第一个 series）
  let xAxisCategories = [];
  if (props.chartData.series && props.chartData.series.length > 0) {
    const firstSeries = props.chartData.series[0];
    if (firstSeries.data && Array.isArray(firstSeries.data)) {
      xAxisCategories = firstSeries.data.map((dataItem, index) => {
        if (dataItem === null || dataItem === undefined) {
          return index.toString(); // 空值使用索引
        }
        
        if (typeof dataItem === 'object') {
          // 根据 xAxisType 选择显示 date 或 batch
          if (xAxisType === 'batch') {
            return dataItem.batch !== undefined ? dataItem.batch : (index + 1);
          } else {
            // 默认使用 date
            return dataItem.date || (index + 1);
          }
        }
        
        // 简单数值类型，使用索引
        return index.toString();
      });
    }
  }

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
      type: "solid"//solid 实线 dashed 虚线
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
        type: "solid",//solid 实线，dashed 虚线
      }
    });
  }

  const option = {
    tooltip: {
      trigger: "axis", // 固定使用 axis 模式
      axisPointer: {
        type: "cross",
        crossStyle: {
          color: "#999"
        }
      },
      confine: true,
      formatter: (params) => {
        // axis 模式下 params 是数组
        if (!params || !Array.isArray(params) || params.length === 0) return "";
        
        // 构建 tooltip HTML
        let html = '<div style="text-align: left; line-height: 1.8;">';
        
        // 显示批次/X轴值
        if (params[0].name) {
          html += `<div style="margin-bottom: 8px; font-weight: 600;">批次: ${params[0].name}</div>`;
        }
        
        // 遍历所有系列
        params.forEach((param) => {
          if (!param.data && param.data !== 0) return;
          
          html += '<div style="margin-bottom: 5px; padding: 3px 0; border-bottom: 1px solid #eee;">';
          
          // 系列名称和颜色标记
          html += `<div style="margin-bottom: 3px;">
            <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${param.color}; margin-right: 5px;"></span>
            <strong>${param.seriesName}</strong>
          </div>`;
          
          // 如果数据是对象格式（包含额外信息）
          if (typeof param.data === 'object' && param.data !== null && param.data.value !== undefined) {
            const item = param.data;
            
            // 测量值（Y轴值）
            html += `<div style="padding-left: 15px;">测量值: <strong>${item.value}</strong></div>`;
            
            // 日期
            if (item.date) {
              html += `<div style="padding-left: 15px;">日期: ${item.date}</div>`;
            }
            
            // 操作者
            if (item.name) {
              html += `<div style="padding-left: 15px;">操作者: ${item.name}</div>`;
            }
            
            // 批号
            if (item.batch) {
              html += `<div style="padding-left: 15px;">批号: ${item.batch}</div>`;
            }
            
            // 质控状态
            if (item.status) {
              let statusColor = '#000';
              if (item.status.includes('失控')) statusColor = '#E53935';
              else if (item.status.includes('警告')) statusColor = '#FF9933';
              else if (item.status.includes('在控')) statusColor = '#6CB542';
              html += `<div style="padding-left: 15px;">状态: <strong style="color: ${statusColor};">${item.status}</strong></div>`;
            }
            
            // 备注
            if (item.remark) {
              html += `<div style="padding-left: 15px;">备注: ${item.remark}</div>`;
            }
            
          } else {
            // 简单数值格式
            html += `<div style="padding-left: 15px;">测量值: <strong>${param.data}</strong></div>`;
          }
          
          html += '</div>';
        });
        
        html += '</div>';
        return html;
      }
    },
    legend: {
      show: true, // 始终显示图例
      data: props.chartData.series?.map((s, index) => ({
        name: s.name,
        // legend图标与series的symbol匹配，自动分配
        icon: s.symbol || SYMBOLS[index % SYMBOLS.length]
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
      data: xAxisCategories, // 从 series.data 中提取的 X 轴数据
      axisLabel: {
        interval: 0,
        rotate: 0
      },
      splitLine: {
        show: showSplitLine,
        lineStyle: {
          color: '#999999', // 灰色实线
          type: 'solid'
        }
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
      // 折线 series（根据 showLine 控制）
      ...(showLine ? (props.chartData.series || []).map((item, index) => ({
        name: item.name,
        type: "line",
        // 数据处理：支持对象数组（{value, date, name, batch, status...}）和简单数组（[1, 2, 3]）
        data: (item.data || []).map((dataItem) => {
          // 如果是对象格式，直接返回（保留所有字段用于 tooltip）
          if (typeof dataItem === 'object' && dataItem !== null) {
            return dataItem;
          }
          // 如果是简单数值或 null，直接返回
          return dataItem;
        }),
        yAxisIndex: 0, // 所有系列都使用左侧Y轴
        smooth: smooth, // 应用平滑配置
        itemStyle: {
          color: item.color || "#5470c6"
        },
        lineStyle: {
          color: item.color || "#5470c6",
          width: 2
        },
        connectNulls: connectNulls, // 应用连接空值配置
        // 自动分配标记符号：如果后端没有传入，则按索引循环分配
        symbol: showSymbol ? (item.symbol || SYMBOLS[index % SYMBOLS.length]) : 'none',
        symbolSize: showSymbol ? 8 : 0,
        // 只在第一个系列上显示参考线（避免重复）
        markLine: index === 0 && markLineData.length > 0 ? {
          silent: true,
          symbol: "none",
          data: markLineData
        } : undefined
      })) : []),
      // 垂直线 series（根据 showVerticalLine 控制）
      ...(showVerticalLine && props.chartData.series && props.chartData.series.length > 0 
        ? props.chartData.series.flatMap((seriesItem, seriesIndex) => {
            const seriesData = seriesItem.data || [];
            return seriesData.map((dataItem, dataIndex) => {
              // 跳过 null 值
              if (dataItem === null || dataItem === undefined) return null;
              
              const yValue = typeof dataItem === 'object' ? dataItem.value : dataItem;
              if (yValue === null || yValue === undefined) return null;
              
              // 计算 Y 轴最小值（X 轴底部位置）
              const yMin = yAxisConfig.min || 0;
              
              return {
                name: `垂直线_${seriesIndex}_${dataIndex}`,
                type: "line",
                symbol: "none",
                lineStyle: {
                  color: verticalLineColor, // 使用配置的颜色
                  width: 1,
                  type: "solid"
                },
                data: [
                  [dataIndex, yMin],     // 从X轴底部开始
                  [dataIndex, yValue]    // 到数据点位置
                ],
                z: 1,  // 层级设为最低，在其他元素下方
                yAxisIndex: 0,
                silent: true  // 不响应鼠标事件
              };
            }).filter(item => item !== null);  // 过滤掉 null 值
          })
        : []),
      // 如果没有折线但有参考线，添加一个隐藏的 series 来显示 markLine
      ...(!showLine && markLineData.length > 0 ? [{
        name: "参考线",
        type: "line",
        data: [],  // 空数据
        yAxisIndex: 0,
        markLine: {
          silent: true,
          symbol: "none",
          data: markLineData
        }
      }] : [])
    ]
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

<style scoped lang="scss">
.z-echarts-container {
  width: 100%;
  height: 100%;
  min-width: 400px;
  min-height: 400px;
}
</style>
