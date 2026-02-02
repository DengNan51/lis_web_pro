/**
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-30 16:30:00
 * @Description: 限值图 Mock 数据示例
 */

/**
 * 限值图（Limit Chart）示例数据
 * 
 * 功能说明：
 * - 用于显示检验项目的测量值随时间变化趋势
 * - 支持上下限虚线（limitUp/limitDown）
 * - 超出上限或低于下限的点自动变红色
 * - X轴三行显示：日期 + 仪器名称 + 数量
 * - Y轴显示格式：label(value)，如 A+(2.5)
 * - 刻度线显示在坐标轴内侧
 * 
 * 数据结构说明：
 * 1. title：图表标题（可选）
 * 2. limitUp：上限值（红色虚线）
 * 3. limitDown：下限值（红色虚线）
 * 4. yAxisData：Y轴刻度配置（对象数组格式）
 *    - label：刻度标签（如 'A+', 'A', 'B' 等）
 *    - value：刻度值（如 2.5, 3, 3.5 等）
 * 5. series：折线数据
 *    - name：系列名称（如检验项目名称）
 *    - color：折线颜色
 *    - data：数据点数组
 *      - date：日期（格式：YYYY-MM-DD）
 *      - value：测量值
 *      - yqName：仪器名称（可选）
 *      - count：数量（可选）
 * 6. echartsConfig：图表配置项
 *    - showLabel：是否显示数据标签，默认 true
 *    - showLegend：是否显示图例，默认 true
 */
export const limitChartData = {
  title:'限值图xxx',
  // 上限值（红色虚线）
  limitUp: 6.8,
  
  // 下限值（红色虚线）
  limitDown: 3.8,
  
  // Y轴刻度配置（从 0 到 10）
  yAxisData: [
    { label: 'A+', value: 2.5 },
    { label: 'A', value: 3 },
    { label: 'B', value: 3.5 },
    { label: 'C', value: 4 },
    { label: 'D', value: 4.5 },
    { label: 'E', value: 5 },
    { label: 'F', value: 5.5 },
    { label: 'G', value: 6 },
    { label: 'H', value: 6.5 },
    { label: 'I', value: 7 },
    { label: 'J', value: 10 }
  ],
  
  // 折线数据（支持多条折线）
  series: [
    {
      name: '检验项目势一 钙',
      color: '#5470c6', // 蓝色
      data: [
        { date: '2025-10-10', value: 6.2 ,yqName:'仪器名称9528',count:88},
        { date: '2025-10-08', value: 6.6 ,yqName:'仪器名称4564',count:77},
        { date: '2025-10-03', value: 8.2 ,yqName:'仪器名称515',count:66},
        { date: '2025-10-02', value: 6.0 ,yqName:'仪器名称514',count:55},
        { date: '2025-10-01', value: 9.0 ,yqName:'仪器名称54',count:457} // 超出上限，会变红色
      ]
    }
    // 可以添加更多系列
    // {
    //   name: '检验项目二',
    //   color: '#91cc75', // 绿色
    //   data: [
    //     { date: '2025-10-10', value: 5.5 },
    //     { date: '2025-10-08', value: 7.2 },
    //     { date: '2025-10-03', value: 4.8 },
    //     { date: '2025-10-02', value: 6.5 },
    //     { date: '2025-10-01', value: 8.5 }
    //   ]
    // }
  ],
  
  // 图表配置
  echartsConfig: {
    showLabel: true, // 显示数据标签
    showLegend: true // 显示图例
  }
};

/**
 * 后端数据格式说明
 */
export const dataStructureExample = `
// 后端返回的数据格式
{
  "title": "限值图示例",      // 图表标题（String，可选）
  "limitUp": 6.8,          // 上限值（Number）
  "limitDown": 3.8,        // 下限值（Number）
  "yAxisData": [           // Y轴刻度配置（Array）
    { "label": "A+", "value": 2.5 },
    { "label": "A", "value": 3 },
    { "label": "B", "value": 3.5 },
    ...
  ],
  "series": [              // 折线数据（Array）
    {
      "name": "检验项目势一 钙",  // 系列名称（String）
      "color": "#5470c6",          // 折线颜色（String，可选）
      "data": [                     // 数据点（Array）
        {
          "date": "2025-10-10",     // 日期（String，格式：YYYY-MM-DD）
          "value": 6.2,             // 测量值（Number）
          "yqName": "仪器名称9528",  // 仪器名称（String，可选）
          "count": 88                // 数量（Number，可选）
        },
        ...
      ]
    },
    ...
  ],
  "echartsConfig": {       // 图表配置（Object，可选）
    "showLabel": true,      // 是否显示数据标签（Boolean）
    "showLegend": true      // 是否显示图例（Boolean）
  }
}

// 字段说明：
// 1. title：图表标题，显示在图表顶部中央（可选）
// 2. limitUp：上限值，超出此值的点会显示为红色
// 3. limitDown：下限值，低于此值的点会显示为红色
// 4. yAxisData：Y轴刻度配置，定义 Y 轴的刻度标签和对应值
//    - label：刻度标签，显示格式为 "label(value)"，如 "A+(2.5)"
//    - value：刻度值，用于计算Y轴的范围和间隔
// 5. series：折线数据，可以包含多条折线
//    - name：系列名称，显示在图例中
//    - color：折线颜色（可选），如果不传则使用默认颜色
//    - data：数据点数组
//      - date：日期，X轴第一行显示
//      - value：测量值，Y轴显示的值
//      - yqName：仪器名称（可选），X轴第二行显示
//      - count：数量（可选），X轴第三行显示
// 6. echartsConfig：图表配置（可选）
//    - showLabel：是否显示数据标签
//    - showLegend：是否显示图例

// 重要说明：
// - X轴显示：三行显示（日期、仪器名称、数量）
// - Y轴显示：label(value) 格式，如 "A+(2.5)"、"B(3.5)"
// - 刻度线：显示在坐标轴内侧
// - 超限点：超出limitUp或低于limitDown的点自动变红色
`;

/**
 * 使用示例代码
 */
export const usageExample = `
<template>
  <div class="chart-container">
    <!-- 限值图组件 -->
    <LimitEchart :chart-data="limitChartData" />
  </div>
</template>

<script setup>
import { ref } from "vue";
import LimitEchart from "@/views/zk/echarts/Limit_echart.vue/Limit_echart.vue";

// 从后端获取数据
const limitChartData = ref({
  title: '限值图示例',  // 图表标题（可选）
  limitUp: 6.8,          // 上限值
  limitDown: 3.8,        // 下限值
  yAxisData: [           // Y轴刻度配置
    { label: 'A+', value: 2.5 },
    { label: 'A', value: 3 },
    { label: 'B', value: 3.5 },
    { label: 'C', value: 4 },
    { label: 'D', value: 4.5 },
    { label: 'E', value: 5 },
    { label: 'F', value: 5.5 },
    { label: 'G', value: 6 },
    { label: 'H', value: 6.5 },
    { label: 'I', value: 7 },
    { label: 'J', value: 10 }
  ],
  series: [              // 折线数据
    {
      name: '检验项目势一 钙',
      color: '#5470c6',
      data: [
        { 
          date: '2025-10-10', 
          value: 6.2,
          yqName: '仪器名称9528',  // X轴第二行显示
          count: 88                // X轴第三行显示
        },
        { 
          date: '2025-10-08', 
          value: 6.6,
          yqName: '仪器名称4564',
          count: 77
        },
        { 
          date: '2025-10-03', 
          value: 8.2,  // 超出上限，会变红色
          yqName: '仪器名称515',
          count: 66
        }
      ]
    }
  ],
  echartsConfig: {
    showLabel: true,     // 显示数据标签
    showLegend: true     // 显示图例
  }
});

// 从后端接口获取数据
const fetchChartData = async () => {
  try {
    const res = await api.getLimitChartData();
    if (res.code === 200) {
      limitChartData.value = res.data;
    }
  } catch (error) {
    console.error('获取图表数据失败:', error);
  }
};
</script>

<style scoped>
.chart-container {
  width: 100%;
  height: 500px;
}
</style>

// 功能特点：
// 1. Y轴显示格式：label(value)，如 "A+(2.5)"
// 2. X轴三行显示：日期、仪器名称、数量
// 3. 刻度线显示在坐标轴内侧
// 4. 超限点自动变红色
// 5. Tooltip显示详细信息（包括仪器名称、数量、超限提示）
`;
