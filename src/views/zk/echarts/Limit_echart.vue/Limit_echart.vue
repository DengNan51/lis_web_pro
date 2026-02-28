<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-30 16:30:00
 * @Description: 限值图组件（Limit Chart）
 * 
 * 功能特性：
 * - 支持动态 X 轴（日期）和 Y 轴（数值）
 * - 支持多条折线显示
 * - 支持上下限虚线（limitUp/limitDown）
 * - 超出上限或低于下限的点自动变红色
 * - 数据标签显示在点上方
 * 
 * 使用示例：
 * <LimitEchart :chart-data="limitChartData" />
-->
<template>
  <div ref="chartDom" class="limit-echarts-container"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from "vue";
import * as echarts from "echarts";
import dayjs from "dayjs";

/**
 * 组件 Props
 * @property {Object} chartData - 图表数据配置对象
 * @property {String} chartData.title - 图表标题（可选）
 * @property {Number} chartData.limitUp - 上限值（虚线）
 * @property {Number} chartData.limitDown - 下限值（虚线）
 * @property {Array} chartData.yAxisData - Y轴刻度配置，格式：[{label:'A+', value:2.5}, {label:'A', value:3}, ...]
 * @property {Array} chartData.series - 折线数据，格式：[{name:'检验项目势一 钙', data:[{date:'2025-10-10', value:6.2, yqName:'仪器名称', count:88}], color:'#5470c6'}]
 * @property {Object} chartData.echartsConfig - 图表显示配置
 * @property {Boolean} chartData.echartsConfig.showLabel - 是否显示数据标签，默认 true
 * @property {Boolean} chartData.echartsConfig.showLegend - 是否显示图例，默认 true
 */
const props = defineProps({
  chartData: {
    type: Object,
    default: () => ({
      title: "",
      limitUp: null,
      limitDown: null,
      yAxisData: [],
      series: [],
      echartsConfig: {}
    })
  }
});

// 图表DOM引用
const chartDom = ref(null);
// ECharts实例
let chartInstance = null;

/**
 * 初始化或更新图表
 * 功能说明：
 * 1. 读取配置参数（showLabel、showLegend）
 * 2. 读取限值配置（limitUp、limitDown）
 * 3. 提取并组合X轴数据（date + 仪器名称 + count）
 * 4. 构建Y轴配置（自动计算刻度间隔，显示格式为 label(value)）
 * 5. 构建水平参考线（上下限虚线）
 * 6. 处理数据点（超限点自动变红）
 * 7. 组装ECharts配置对象并渲染
 */
const initChart = () => {
  // 检查DOM是否存在
  if (!chartDom.value) return;

  // 销毁已存在的实例，避免内存泄漏
  if (chartInstance) {
    chartInstance.dispose();
  }

  // 初始化ECharts实例
  chartInstance = echarts.init(chartDom.value);

  // ========== 1. 读取配置参数 ==========
  // 从 echartsConfig 中读取图表显示配置
  const config = props.chartData.echartsConfig || {};
  // 是否显示数据点上方的数值标签，默认显示
  const showLabel = config.showLabel !== undefined ? config.showLabel : true;
  // 是否显示图例，默认显示
  const showLegend = config.showLegend !== undefined ? config.showLegend : true;

  // ========== 2. 读取限值配置 ==========
  // 上限值：超过此值的点会变红色
  const limitUp = props.chartData.limitUp;
  // 下限值：低于此值的点会变红色
  const limitDown = props.chartData.limitDown;

  // ========== 3. 提取 X 轴数据（date + 仪器名称 + count） ==========
  // X轴分类数据：将日期、仪器名称、数量组合成一个字符串
  // 格式："2025-10-10 仪器名称9528 88"
  // 后续会在axisLabel.formatter中将其分三行显示
  let xAxisCategories = [];
  if (props.chartData.series && props.chartData.series.length > 0) {
    // 从第一个系列中提取X轴数据（假设所有系列的X轴数据相同）
    const firstSeries = props.chartData.series[0];
    if (firstSeries.data && Array.isArray(firstSeries.data)) {
      xAxisCategories = firstSeries.data.map((dataItem) => {
        // 提取日期、仪器名称、数量
        const date = dataItem.date || "";
        const yqName = dataItem.yqName || "";
        const count = dataItem.count !== undefined ? dataItem.count : "";
        // 用空格连接，后续会用split分割
        return `${date} ${yqName} ${count}`.trim();
      });
    }
  }

  // ========== 4. 构建 Y 轴配置 ==========
  // Y轴配置对象
  let yAxisConfig = {};
  // 从props中获取Y轴刻度数据
  const yAxisData = props.chartData.yAxisData;

  // 如果提供了自定义Y轴数据
  if (yAxisData && Array.isArray(yAxisData) && yAxisData.length > 0) {
    // 提取所有刻度值
    const values = yAxisData.map((item) => item.value);
    // 计算Y轴最小值和最大值
    const minValue = Math.min(...values);
    const maxValue = Math.max(...values);

    // 计算刻度间隔，确保所有yAxisData中的刻度都显示
    // 例如：yAxisData = [2.5, 3, 3.5, 4...]，最小间隔是0.5
    let interval;
    if (values.length > 1) {
      // 对值进行升序排序
      const sortedValues = [...values].sort((a, b) => a - b);
      // 计算相邻刻度之间的间隔
      const intervals = [];
      for (let i = 1; i < sortedValues.length; i++) {
        intervals.push(sortedValues[i] - sortedValues[i - 1]);
      }
      // 使用最小间隔作为Y轴刻度间隔
      interval = Math.min(...intervals);
    } else {
      // 只有一个刻度时，默认间隔为1
      interval = 1;
    }

    yAxisConfig = {
      type: "value", // 数值轴
      min: minValue, // Y轴最小值
      max: maxValue, // Y轴最大值
      interval: interval, // 刻度间隔（如0.5），确保所有yAxisData的值都显示
      axisLabel: {
        // 自定义Y轴标签显示格式
        formatter: (value) => {
          // 根据刻度值查找对应的label
          // 使用Math.abs判断，允许0.01的误差
          const item = yAxisData.find((d) => Math.abs(d.value - value) < 0.01);
          if (item && item.label) {
            // 显示格式："A+(2.5)" 或 "B(3.5)"
            // return `${item.label}(${item.value})`;
            return `${item.value}`;
          }
          // 如果找不到对应的label，返回空字符串
          return "";
        },
        interval: 0 // 显示所有刻度标签，不跳过任何标签
      },
      axisLine: {
        show: true, // 显示Y轴轴线
        lineStyle: {
          color: "#333" // 轴线颜色
        }
      },
      axisTick: {
        show: true, // 显示刻度线
        inside: true // 刻度线显示在内侧
      },
      splitLine: {
        show: false, // 不显示网格分割线（横向虚线）
        lineStyle: {
          color: "#e0e0e0",
          type: "solid"
        }
      }
    };
  } else {
    // 如果没有提供yAxisData，使用默认配置
    // ECharts会自动计算Y轴范围和刻度
    yAxisConfig = {
      type: "value", // 数值轴
      axisLine: {
        show: true // 显示轴线
      },
      axisTick: {
        show: true, // 显示刻度线
        inside: true // 刻度线显示在内侧
      }
    };
  }

  // ========== 5. 构建水平参考线（limitUp 和 limitDown 虚线）==========
  // markLine用于在图表上绘制参考线
  const markLineData = [];

  // 如果设置了上限值，添加上限参考线
  if (limitUp !== null && limitUp !== undefined) {
    markLineData.push({
      yAxis: limitUp, // 在Y轴的limitUp位置画线
      label: {
        show: false // 不显示线条标签
      },
      lineStyle: {
        color: "#ff0000", // 红色
        width: 1, // 线宽
        type: "dashed" // 虚线样式
      }
    });
  }

  // 如果设置了下限值，添加下限参考线
  if (limitDown !== null && limitDown !== undefined) {
    markLineData.push({
      yAxis: limitDown, // 在Y轴的limitDown位置画线
      label: {
        show: false // 不显示线条标签
      },
      lineStyle: {
        color: "#ff0000", // 红色
        width: 1, // 线宽
        type: "dashed" // 虚线样式
      }
    });
  }

  // ========== 6. 处理数据并构建 series ==========
  // 遍历每个系列（折线），构建ECharts series配置
  const seriesData = (props.chartData.series || []).map((seriesItem, seriesIndex) => {
    // 处理每个系列的数据点
    const processedData = (seriesItem.data || []).map((dataItem, dataIndex) => {
      const value = dataItem.value; // 当前数据点的值
      let itemColor = seriesItem.color || "#5470c6"; // 数据点颜色，默认蓝色

      // 判断是否超出限值，超限的点变为红色
      if (limitUp !== null && value > limitUp) {
        itemColor = "#ff0000"; // 超出上限，变红色
      } else if (limitDown !== null && value < limitDown) {
        itemColor = "#ff0000"; // 低于下限，变红色
      }

      return {
        value: [dataIndex, value], // [X轴索引, Y轴值]
        itemStyle: {
          color: itemColor // 设置数据点颜色
        },
        rawData: dataItem // 保存原始数据（包括date、yqName、count），用于tooltip显示
      };
    });

    // 返回单个系列的配置对象
    return {
      name: seriesItem.name, // 系列名称（如"检验项目势一 钙"）
      type: "line", // 图表类型：折线图
      data: processedData, // 处理后的数据点数组
      symbol: "circle", // 数据点标记形状：圆形
      symbolSize: 8, // 数据点大小
      lineStyle: {
        color: seriesItem.color || "#5470c6", // 折线颜色
        width: 2 // 折线宽度
      },
      label: {
        show: showLabel, // 是否显示数据标签
        position: "top", // 标签位置：数据点上方
        formatter: (params) => {
          // 自定义标签显示内容
          if (params.data && params.data.rawData) {
            const rawValue = params.data.rawData.value;
            return rawValue !== undefined ? rawValue.toString() : "";
          }
          return "";
        },
        color: "#000", // 标签文字颜色
        fontSize: 12, // 标签字体大小
        padding: [2, 4], // 标签内边距
        borderRadius: 2 // 标签圆角
      },
      // 只在第一个系列上添加 markLine（避免重复绘制参考线）
      ...(seriesIndex === 0 && markLineData.length > 0
        ? {
            markLine: {
              silent: true, // 不响应鼠标事件
              symbol: "none", // 不显示端点标记
              data: markLineData // 参考线数据（上下限虚线）
            }
          }
        : {})
    };
  });

  // ========== 7. ECharts 配置对象 ==========
  const option = {
    // 标题配置
    title: {
      show: !!props.chartData.title, // 如果有标题才显示
      text: props.chartData.title || "", // 标题文字
      left: "left", // 居中显示
      top: 10, // 距离顶部10px
      textStyle: {
        fontSize: 16, // 字体大小
        fontWeight: 600, // 字体粗细
        color: "#2c3e50" // 字体颜色
      }
    },
    // 提示框配置
    tooltip: {
      trigger: "axis", // 触发类型：坐标轴触发（鼠标移到X轴任意位置都会显示）
      confine: true, // 限制提示框在图表区域内
      axisPointer: {
        type: "cross" // 十字准星指示器
      },
      // 自定义提示框内容
      formatter: (params) => {
        // params是数组，包含当前X轴位置的所有系列数据
        if (!params || !Array.isArray(params) || params.length === 0) return "";

        let html = '<div style="text-align: left; line-height: 1.8;">';

        // 显示 X 轴信息（日期 + 仪器名称 + count）
        if (params[0].name) {
          html += `<div style="margin-bottom: 8px; font-weight: 600;">${params[0].name}</div>`;
        }

        // 遍历所有系列，显示每个系列在当前X轴位置的数据
        params.forEach((param) => {
          if (!param.data) return;

          html += '<div style="margin-bottom: 5px; padding: 3px 0;">';

          // 系列名称和颜色标记（圆点）
          html += `<div style="margin-bottom: 3px;">
            <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${param.color}; margin-right: 5px;"></span>
            <strong>${param.seriesName || ""}</strong>
          </div>`;

          // 显示详细数据
          if (param.data && param.data.rawData) {
            const rawData = param.data.rawData;
            // 测量值
            html += `<div style="padding-left: 15px;">测量值: <strong>${rawData.value || ""}</strong></div>`;

            // 仪器名称
            if (rawData.yqName) {
              html += `<div style="padding-left: 15px;">仪器名称: ${rawData.yqName}</div>`;
            }
            // Count
            if (rawData.count !== undefined) {
              html += `<div style="padding-left: 15px;">Count: ${rawData.count}</div>`;
            }

            // 判断是否超限，显示警告信息
            if (limitUp !== null && rawData.value > limitUp) {
              html += `<div style="padding-left: 15px; color: #ff0000;">⚠️ 超出上限 (${limitUp})</div>`;
            } else if (limitDown !== null && rawData.value < limitDown) {
              html += `<div style="padding-left: 15px; color: #ff0000;">⚠️ 低于下限 (${limitDown})</div>`;
            }
          }

          html += "</div>";
        });

        html += "</div>";
        return html;
      }
    },
    // 图例配置
    legend: {
      show: showLegend, // 是否显示图例
      data: (props.chartData.series || []).map((s) => s.name), // 图例项：系列名称数组
      top: 10, // 距离顶部10px
      right: 10 // 距离左侧10px
    },
    // 网格配置（图表绘图区域）
    grid: {
      left: "3%", // 左侧留白
      right: "4%", // 右侧留白
      bottom: "15%", // 底部留白，增加空间容纳三行X轴标签
      top: props.chartData.title ? "20%" : "15%", // 顶部留白，如果有标题则增加空间
      containLabel: true // 包含坐标轴标签在网格内
    },
    // X轴配置
    xAxis: {
      type: "category", // 类目轴
      boundaryGap: true, // X轴标签对齐到刻度线上（false：标签在刻度上，true：标签在两个刻度之间）
      data: xAxisCategories, // X轴数据（"日期 仪器名称 数量"格式的字符串数组）
      axisLine: {
        show: true, // 显示轴线
        lineStyle: {
          color: "#333" // 轴线颜色
        }
      },
      axisTick: {
        show: true, // 显示刻度线
        inside: true // 刻度线显示在内侧
      },
      axisLabel: {
        // 自定义X轴标签显示格式
        formatter: (value) => {
          // 将"日期 仪器名称 数量"格式的字符串拆分为三行显示
          // 例如："2025-10-10 仪器名称9528 88"
          // 显示为：
          // 2025-10-10
          // 仪器名称9528
          // 88
          const parts = value.split(" ");
          if (parts.length >= 3) {
            const date = parts[0] || ""; // 日期
            const yqName = parts[1] || ""; // 仪器名称
            const count = parts[2] || ""; // 数量
            return `${date}\n${yqName}\n${count}`; // 用换行符\n分隔
          }
          return value;
        },
        interval: 0, // 显示所有标签，不跳过
        rotate: 0 // 不旋转标签（使用换行代替旋转）
      },
      splitLine: {
        show: false // 不显示网格分割线（竖向虚线）
      }
    },
    // Y轴配置（使用上面构建的yAxisConfig）
    yAxis: yAxisConfig,
    // 系列数据（所有折线的配置）
    series: seriesData
  };

  // 应用配置到图表实例
  chartInstance.setOption(option);
};

/**
 * 监听数据变化，重新渲染图表
 * 说明：
 * - 使用watch监听props.chartData的变化
 * - 深度监听（deep: true），可以监听到对象内部属性的变化
 * - 数据变化时调用initChart重新渲染图表
 */
watch(
  () => props.chartData,
  () => {
    nextTick(() => {
      initChart();
    });
  },
  { deep: true } // 深度监听
);

/**
 * 组件挂载后初始化图表
 * 说明：
 * - 在DOM挂载后初始化ECharts实例
 * - 监听窗口大小变化事件，实现图表自适应
 */
onMounted(() => {
  nextTick(() => {
    initChart(); // 初始化图表
  });

  // 监听窗口大小变化，实现图表自适应
  window.addEventListener("resize", handleResize);
});

/**
 * 组件卸载前清理
 * 说明：
 * - 销毁ECharts实例，释放内存
 * - 移除窗口resize监听器，避免内存泄漏
 */
onBeforeUnmount(() => {
  if (chartInstance) {
    chartInstance.dispose(); // 销毁图表实例
    chartInstance = null;
  }
  window.removeEventListener("resize", handleResize); // 移除监听器
});

/**
 * 处理窗口大小变化
 * 说明：
 * - 当浏览器窗口大小改变时，调用resize方法重新计算图表尺寸
 * - 确保图表始终填满容器
 */
const handleResize = () => {
  if (chartInstance) {
    chartInstance.resize(); // 重新计算图表尺寸
  }
};
</script>

<style scoped lang="scss">
.limit-echarts-container {
  width: 100%;
  height: 100%;
  min-height: 400px;
}
</style>
