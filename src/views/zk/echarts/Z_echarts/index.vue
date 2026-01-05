<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-01-04
 * @Description: Z值质控图演示
-->
<template>
  <div class="z-demo-container">
    <div class="header">
      <h2>📉 Z值质控图演示</h2>
      <el-button type="primary" @click="openConfig">图表配置</el-button>
    </div>
    
    <!-- 图表展示 -->
    <div class="chart-wrapper">
      <Z_echarts :chart-data="chartData1" />
    </div>
    
    <!-- 数据说明 -->
    <div class="data-info">
      <el-collapse v-model="activeNames">
        <el-collapse-item title="📊 后端数据格式说明" name="1">
          <pre>{{ dataStructureExample }}</pre>
        </el-collapse-item>
        
        <el-collapse-item title="📝 当前Mock数据" name="2">
          <pre>{{ JSON.stringify(chartData1, null, 2) }}</pre>
        </el-collapse-item>
        
        <el-collapse-item title="💡 使用示例代码" name="3">
          <pre>{{ usageExample }}</pre>
        </el-collapse-item>
      </el-collapse>
    </div>
    <!-- 配置信息 -->
    <DialogEchartsConfig ref="dialogConfigRef" config-type="lj" title="Z值质控图配置" @save="handleSaveConfig"/>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Z_echarts from './Z_echarts.vue'
import DialogEchartsConfig from '../DialogEchartsConfig/DialogEchartsConfig.vue'
import { zChartData } from './mockData'

const dialogConfigRef = ref(null)

// 折叠面板激活项
const activeNames = ref(['1'])

// 打开配置弹框
const openConfig = () => {
  // 确保有 echartsConfig 对象
  if (!chartData1.value.echartsConfig) {
    chartData1.value.echartsConfig = {}
  }
  dialogConfigRef.value.open(chartData1.value.echartsConfig)
}

// 保存配置
const handleSaveConfig = (config) => {
  chartData1.value.echartsConfig = { ...config }
  console.log('配置已保存:', config)
}

// 示例数据：多质控物对比（从 mockData.js 导入）
const chartData1 = ref(zChartData)

/**
 * 数据结构示例说明
 */
const dataStructureExample = `
═══════════════════════════════════════════════
  后端API返回数据格式规范（Z值质控图）
═══════════════════════════════════════════════

📦 完整数据结构：
{
  // 注意：不再使用 xAxisData，X 轴数据从 series.data 中提取
  
  "yAxisData": [                           // Y轴数据配置（必填）
    { "label": "-3SD", "value": 1, "color": "#ff0000" },
    { "label": "-2SD", "value": 2, "color": "#ff9900" },
    { "label": "-1SD", "value": 3, "color": "#666666" },
    { "label": "靶值", "value": 4, "color": "#00cc00" },
    { "label": "+1SD", "value": 5, "color": "#666666" },
    { "label": "+2SD", "value": 6, "color": "#ff9900" },
    { "label": "+3SD", "value": 7, "color": "#ff0000" }
  ],
  
  "markLines": [                           // 水平参考线配置（必填）
    { "label": "+3SD", "value": 7, "color": "#ff0000" },
    { "label": "+2SD", "value": 6, "color": "#ff9900" },
    { "label": "+1SD", "value": 5, "color": "#999999" },
    { "label": "靶值", "value": 4, "color": "#00cc00" },
    { "label": "-1SD", "value": 3, "color": "#999999" },
    { "label": "-2SD", "value": 2, "color": "#ff9900" },
    { "label": "-3SD", "value": 1, "color": "#ff0000" }
  ],
  
  "series": [                              // 折线数据数组
    {
      "name": "质控物1",                    // 质控物名称
      "data": [                           // 数据点（对象数组格式，包含date和batch）
        // 对象格式（推荐）：
        { 
          "value": 2,                     // Y轴数值（必填，1-7范围）
          "date": "2025-01-01",           // 日期（xAxisType='date'时显示）
          "batch": 1,                     // 批次号（xAxisType='batch'时显示）
          "name": "张三",                  // 操作者（可选）
          "status": "在控",                // 质控状态（可选）
          "remark": ""                    // 备注（可选）
        },
        { "value": 3.5, "date": "2025-01-02", "batch": 2, "name": "李四", "status": "在控" },
        null,  // 空值表示缺失数据
        // 简单格式（向下兼容）：仅数值
        2, 3.5, 5, null, ...
      ],
      "color": "#333333"                  // 折线颜色（可选）
      // "symbol": 可选，不传则自动分配（circle/triangle/diamond/rect等）
    }
  ],
  
  "echartsConfig": {                      // 图表配置（可选，使用LJ质控图配置项）
    "xAxisType": "date",                 // X轴显示方式：'date'-日期 | 'batch'-批次号
    "showSplitLine": false,              // 显示分割线（默认false，因为有参考线）
    "showLine": true,                    // 显示折线（默认true）
    "showSymbol": true,                  // 显示数据点（默认true）
    "connectNulls": false,               // 连接空数据点（默认false）
    "showVerticalLine": false,           // 质控竖线-从点到X轴的垂直连线（默认false）
    "verticalLineColor": "#2E7D32"       // 质控竖线颜色（深绿色，非必传）
    // 注意：Z图固定使用折线，不使用平滑曲线（始终为直线连接）
  }
}

📋 字段详细说明：

  yAxisData  Y轴数据配置（正整数 1-7）：
             ├─ label: Y轴标签文本（如 "-3SD", "靶值"）
             ├─ value: Y轴数值（1-7的正整数）
             └─ color: 标签颜色（可选）
             
  markLines  水平参考线配置：
             ├─ label: 参考线标签（如 "+3SD", "靶值"）
             ├─ value: 参考线 Y 值（对应 yAxisData 的 value）
             └─ color: 参考线颜色
  
  series     折线数据数组：
             ├─ name: 质控物名称
             ├─ data: 数据点数组（对象数组格式）
             │   ├─ 对象格式（推荐）：
             │   │   ├─ value: Y轴数值（1-7范围，必填）
             │   │   ├─ date: 日期（xAxisType='date'时显示，必填）
             │   │   ├─ batch: 批次号（xAxisType='batch'时显示，必填）
             │   │   ├─ name: 操作者（可选）
             │   │   ├─ status: 质控状态（可选，如"在控"/"警告"/"失控"）
             │   │   └─ remark: 备注（可选）
             │   └─ 简单格式（向下兼容）：直接使用数值，如 2, 3.5, null
             ├─ color: 折线颜色（可选）
             └─ symbol: 标记符号（可选，不传则自动分配）
                 ├─ 自动分配顺序：circle → triangle → diamond → rect → roundRect → pin → arrow
                 └─ 也可手动指定：circle/triangle/diamond/rect等
  
  echartsConfig 图表配置（可选，使用LJ质控图配置项）：
             ├─ xAxisType: X轴显示方式（'date'-日期 | 'batch'-批次号，默认date）
             ├─ showSplitLine: 显示分割线（默认false，因为有参考线）
             ├─ showLine: 显示折线（默认true）
             ├─ showSymbol: 显示数据点标记（默认true）
             ├─ connectNulls: 连接空数据点（默认false）
             ├─ showVerticalLine: 质控竖线-从点到X轴的垂直连线（默认false）
             └─ verticalLineColor: 质控竖线颜色（深绿色#2E7D32，非必传）
             注意：Z图固定使用折线，不使用平滑曲线

⚠️ 重要说明：

  • Y轴使用正整数（1-7），不是负数
  • "-3SD" 中的 "-" 只是标签文字，不表示负值
  • 数据点的 value 值必须在 1-7 范围内
  • 靶值位于中间位置（Y=4）
  • X轴在底部（Y=0，-3SD 下方）
  • 封顶线组件自动添加，无需传入

📊 图表特性：

  • 双Y轴显示，左右对称
  • Y轴刻度由外部数据指定
  • 水平参考线通过 markLine 显示
  • 靶值线自动加粗显示（2px）
  • 封顶线自动添加在最大值上方
  • 支持多质控物同时显示
  • 不同标记符号区分质控物
  • 自动不连接空值数据点
  • 响应式更新，props变化自动重绘
  • 支持对象数组格式，tooltip显示详细信息（日期、操作者、批号、状态、备注）
`

/**
 * 使用示例代码
 */
const usageExample = `
<template>
  <div style="width: 100%; height: 600px;">
    <Z_echarts :chart-data="chartData" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Z_echarts from './Z_echarts.vue'

const chartData = ref({
  // 注意：不再使用 xAxisData，X 轴数据从 series.data 中提取
  
  // Y轴数据（正整数 1-7）
  yAxisData: [
    { label: '-3SD', value: 1, color: '#ff0000' },
    { label: '-2SD', value: 2, color: '#ff9900' },
    { label: '-1SD', value: 3, color: '#666666' },
    { label: '靶值', value: 4, color: '#00cc00' },
    { label: '+1SD', value: 5, color: '#666666' },
    { label: '+2SD', value: 6, color: '#ff9900' },
    { label: '+3SD', value: 7, color: '#ff0000' }
  ],
  
  // 水平参考线
  markLines: [
    { label: '+3SD', value: 7, color: '#ff0000' },
    { label: '+2SD', value: 6, color: '#ff9900' },
    { label: '+1SD', value: 5, color: '#999999' },
    { label: '靶值', value: 4, color: '#00cc00' },
    { label: '-1SD', value: 3, color: '#999999' },
    { label: '-2SD', value: 2, color: '#ff9900' },
    { label: '-3SD', value: 1, color: '#ff0000' }
  ],
  
  // 折线数据（对象数组格式，包含 date 和 batch）
  series: [
    {
      name: '质控物1',
      data: [
        { value: 2, date: '2025-01-01', batch: 1, name: '张三', status: '在控' },
        { value: 3.5, date: '2025-01-02', batch: 2, name: '李四', status: '在控' },
        { value: 5, date: '2025-01-03', batch: 3, name: '王五', status: '警告' },
        null,  // 空值
        { value: 4.2, date: '2025-01-05', batch: 5, name: '赵六', status: '在控' }
      ],
      color: '#333333'
      // symbol: 自动分配为 'circle'
    },
    {
      name: '质控物2',
      data: [
        { value: 3, date: '2025-01-01', batch: 1, name: '李四', status: '在控' },
        { value: 4, date: '2025-01-02', batch: 2, name: '王五', status: '在控' },
        { value: 4.5, date: '2025-01-03', batch: 3, name: '张三', status: '在控' },
        null,
        { value: 5, date: '2025-01-05', batch: 5, name: '赵六', status: '警告' }
      ],
      color: '#0066cc'
      // symbol: 自动分配为 'triangle'
    }
  ],
  
  // 图表配置（可选，使用LJ质控图配置项）
  echartsConfig: {
    xAxisType: 'date',            // X轴显示方式：'date'-日期 | 'batch'-批次号
    showSplitLine: false,         // 显示分割线（默认false）
    showLine: true,               // 显示折线（默认true）
    showSymbol: true,             // 显示数据点（默认true）
    connectNulls: false,          // 连接空数据点（默认false）
    showVerticalLine: false,      // 质控竖线（默认false）
    verticalLineColor: '#2E7D32'  // 质控竖线颜色（深绿色，非必传）
    // 注意：Z图固定使用折线，不使用平滑曲线
  }
})
<\/script>

// 注意事项
1. ⚠️ 父容器必须设置明确的高度（如 height: 600px）
2. ⚠️ 不再使用 xAxisData，X 轴数据从 series.data 中提取
3. ⚠️ 每个数据点必须包含 date 和 batch 字段，根据 xAxisType 选择显示
4. Y轴使用正整数值（1-7），不使用负数
5. "-3SD" 只是标签文字，实际 Y 值是 1
6. 数据点的 value 必须在 1-7 范围内
7. 靶值位于 Y=4（中间位置）
8. 封顶线自动生成，无需传入
9. 靶值线会自动加粗显示（2px）
10. 支持两种数据格式：
   - 对象数组：{ value, date, batch, name, status, remark }
   - 简单数组：直接使用数值（向下兼容，但不推荐）
11. symbol（标记符号）自动分配，无需后端返回：
   - 第1个质控物：circle（圆形）
   - 第2个质控物：triangle（三角形）
   - 第3个质控物：diamond（菱形）
   - 第4个质控物：rect（矩形）
   - 后续循环分配...
12. echartsConfig 可选，不传则使用默认配置
13. xAxisType 配置：'date'-显示日期 | 'batch'-显示批次号（默认date）
14. Z图固定使用折线（不使用平滑曲线），配置项与LJ质控图一致
15. 可通过配置控制：X轴类型、显示折线、分割线、数据点、连接空值、质控竖线等
16. 质控竖线：从数据点垂直连接到X轴底部，颜色可自定义（默认深绿色）
`
</script>

<style scoped>
.z-demo-container {
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

h2 {
  margin: 0;
  color: #2c3e50;
  font-size: 24px;
  font-weight: 600;
}

/* 图表包装器 */
.chart-wrapper {
  margin-bottom: 20px;
  padding: 30px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  height: 600px; /* 固定高度，确保图表正常显示 */
}

/* 数据信息区域 */
.data-info {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  overflow: hidden;
}

.data-info :deep(.el-collapse) {
  border: none;
}

.data-info :deep(.el-collapse-item__header) {
  padding: 0 20px;
  height: 50px;
  line-height: 50px;
  font-size: 15px;
  font-weight: 600;
  color: #2c3e50;
  background: #fafafa;
  border-bottom: 1px solid #e8e8e8;
}

.data-info :deep(.el-collapse-item__content) {
  padding: 20px;
  background: #fff;
}

.data-info pre {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 6px;
  border-left: 4px solid #409eff;
  overflow-x: auto;
  font-size: 13px;
  line-height: 1.8;
  color: #2c3e50;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  margin: 0;
  white-space: pre-wrap;
  word-wrap: break-word;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .z-demo-container {
    padding: 10px;
  }
  
  h2 {
    font-size: 20px;
  }
  
  .chart-wrapper {
    padding: 15px;
    height: 400px; /* 移动端降低高度 */
  }
}
</style>
