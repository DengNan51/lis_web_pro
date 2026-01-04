<template>
  <div class="line-demo-container">
    <div class="header">
      <h2>📈 折线图演示</h2>
      <el-button type="primary" @click="openConfig">图表配置</el-button>
    </div>
    
    <!-- 图表展示 -->
    <div class="chart-wrapper">
      <Line_echarts :chart-data="chartData" />
    </div>
    
    <!-- 数据说明 -->
    <div class="data-info">
      <el-collapse v-model="activeNames">
        <el-collapse-item title="📊 后端数据格式说明" name="1">
          <pre>{{ dataStructureExample }}</pre>
        </el-collapse-item>
        
        <el-collapse-item title="📝 当前Mock数据" name="2">
          <pre>{{ JSON.stringify(chartData, null, 2) }}</pre>
        </el-collapse-item>
        
        <el-collapse-item title="💡 使用示例代码" name="3">
          <pre>{{ usageExample }}</pre>
        </el-collapse-item>
      </el-collapse>
    </div>
    <!-- 配置信息 -->
    <DialogEchartsConfig ref="dialogConfigRef" config-type="line" title="折线图配置" @save="handleSaveConfig"/>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Line_echarts from './Line_echarts.vue'
import DialogEchartsConfig from '../DialogEchartsConfig/DialogEchartsConfig.vue'
import { lineChartData } from './mockData'

const dialogConfigRef = ref(null)

// 折叠面板激活项
const activeNames = ref(['1'])

// 打开配置弹框
const openConfig = () => {
  // 确保有 echartsConfig 对象
  if (!chartData.value.echartsConfig) {
    chartData.value.echartsConfig = {}
  }
  dialogConfigRef.value.open(chartData.value.echartsConfig)
}

// 保存配置
const handleSaveConfig = (config) => {
  chartData.value.echartsConfig = { ...config }
  console.log('配置已保存:', config)
}

// 示例数据（从 mockData.js 导入）
const chartData = ref(lineChartData)

/**
 * 数据结构示例说明
 */
const dataStructureExample = `
═══════════════════════════════════════════════
  后端API返回数据格式规范（折线图）
═══════════════════════════════════════════════

📦 完整数据结构：
{
  // 注意：不再使用 xAxisData，X 轴数据从 series.data 中提取
  
  "yAxisData": ["数值1", "数值2", ...],     // Y轴数据（可选，不传则自动计算）
  
  "series": [                                // 折线数据数组
    {
      "name": "质控物1",                     // 系列名称
      "data": [                             // 数据点数组（对象数组格式）
        {
          "value": 120,                     // Y轴数值（必填）
          "date": "2025-01-01",            // 日期（xAxisType='date'时显示）
          "batch": "1-1",                  // 批次号（xAxisType='batch'时显示）
          "user": "张三"                    // 操作者（可选）
        },
        { "value": 132, "date": "2025-02-01", "batch": "1-2", "user": "李四" },
        // 简单格式（向下兼容）：直接使用数值
        120, 132, 101, null, ...
      ],
      "color": "#5470c6"                    // 折线颜色（可选）
    }
  ],
  
  "echartsConfig": {                        // 图表配置（可选）
    "xAxisType": "date",                   // X轴显示方式：'date'-日期 | 'batch'-批次号
    "showLegend": true,                    // 显示图例（默认true）
    "showSplitLine": true,                 // 显示分割线（默认true）
    "smooth": true,                        // 平滑折线（默认true）
    "showSymbol": true,                    // 显示数据点（默认true）
    "showArea": false,                     // 显示面积（默认false）
    "showCrossLine": true,                 // 十字准星辅助线（默认true）
    "connectNulls": false,                 // 连接空数据点（默认false）
    "splitLineColor": "#e0e0e0"            // 分割线颜色（默认#e0e0e0）
  }
}

📋 字段详细说明：

  yAxisData  Y轴数据（可选）
             - 不传则使用数值轴自动计算
             - 传入则使用类目轴显示指定数据
  
  series     折线数据数组：
             ├─ name: 系列名称（必填）
             ├─ data: 数据点数组（对象数组格式）
             │   ├─ 对象格式（推荐）：
             │   │   ├─ value: Y轴数值（必填）
             │   │   ├─ date: 日期（xAxisType='date'时显示，必填）
             │   │   ├─ batch: 批次号（xAxisType='batch'时显示，必填）
             │   │   └─ user: 操作者（可选）
             │   └─ 简单格式（向下兼容）：直接使用数值，如 120, 132, null
             └─ color: 折线颜色（可选，不传则使用默认颜色）
  
  echartsConfig 图表配置（可选）：
             ├─ xAxisType: X轴显示方式（'date'-日期 | 'batch'-批次号，默认date）
             ├─ showLegend: 显示图例（默认true）
             ├─ showSplitLine: 显示分割线（默认true）
             ├─ smooth: 平滑折线（默认true）
             ├─ showSymbol: 显示数据点标记（默认true）
             ├─ showArea: 显示面积（默认false）
             ├─ showCrossLine: 十字准星辅助线（默认true）
             ├─ connectNulls: 连接空数据点（默认false）
             └─ splitLineColor: 分割线颜色（默认#e0e0e0）

⚠️ 重要说明：

  • ⚠️ 不再使用 xAxisData，X 轴数据从 series.data 中提取
  • ⚠️ 每个数据点必须包含 date 和 batch 字段，根据 xAxisType 选择显示
  • 支持多条折线同时显示
  • 折线默认平滑显示（smooth: true）
  • 鼠标悬停显示详细信息
  • 支持图例点击切换显示
  • 支持两种数据格式：
    - 对象数组：{ value, date, batch, user }
    - 简单数组：直接使用数值（向下兼容，但不推荐）

📊 图表特性：

  • 十字准星辅助线
  • 图例可切换显示
  • 响应式更新
  • 自适应容器大小
  • Y轴自动计算范围或使用自定义数据
  • xAxisType 配置：'date'-显示日期 | 'batch'-显示批次号（默认date）
`

/**
 * 使用示例代码
 */
const usageExample = `
<template>
  <div style="width: 100%; height: 400px;">
    <Line_echarts :chart-data="chartData" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Line_echarts from './Line_echarts.vue'

const chartData = ref({
  // 注意：不再使用 xAxisData，X 轴数据从 series.data 中提取
  
  // 折线数据（对象数组格式，包含 value, date, batch, user）
  series: [
    {
      name: '质控物1',
      data: [
        { value: 120, date: '2025-01-01', batch: '1-1', user: '张三' },
        { value: 132, date: '2025-02-01', batch: '1-2', user: '李四' },
        { value: 101, date: '2025-03-01', batch: '1-3', user: '王五' },
        { value: 134, date: '2025-04-01', batch: '1-4', user: '赵六' },
        { value: 90, date: '2025-05-01', batch: '1-5', user: '张三' },
        { value: 230, date: '2025-06-01', batch: '1-6', user: '李四' }
      ],
      color: '#5470c6'
    },
    {
      name: '质控物2',
      data: [
        { value: 220, date: '2025-01-01', batch: '2-1', user: '李四' },
        { value: 182, date: '2025-02-01', batch: '2-2', user: '王五' },
        { value: 191, date: '2025-03-01', batch: '2-3', user: '张三' },
        { value: 234, date: '2025-04-01', batch: '2-4', user: '赵六' },
        { value: 290, date: '2025-05-01', batch: '2-5', user: '李四' },
        { value: 330, date: '2025-06-01', batch: '2-6', user: '王五' }
      ],
      color: '#91cc75'
    }
  ],
  
  // 图表配置（可选）
  echartsConfig: {
    xAxisType: 'date',          // X轴显示方式：'date'-日期 | 'batch'-批次号
    showLegend: true,           // 显示图例
    showSplitLine: true,        // 显示分割线
    smooth: true,               // 平滑折线
    showSymbol: true,           // 显示数据点
    showArea: false,            // 显示面积
    showCrossLine: true,        // 十字准星辅助线
    connectNulls: false,        // 连接空数据点
    splitLineColor: '#e0e0e0'   // 分割线颜色
  }
})
<\/script>

// 注意事项
1. ⚠️ 父容器必须设置明确的高度（如 height: 400px）
2. ⚠️ 不再使用 xAxisData，X 轴数据从 series.data 中提取
3. ⚠️ 每个数据点必须包含 date 和 batch 字段，根据 xAxisType 选择显示
4. 支持多条折线，通过 series 数组配置
5. color 可选，不传则使用默认颜色
6. echartsConfig 可选，不传则使用默认配置
7. xAxisType 配置：'date'-显示日期 | 'batch'-显示批次号（默认date）
8. 支持两种数据格式：
   - 对象数组：{ value, date, batch, user }
   - 简单数组：直接使用数值（向下兼容，但不推荐）
`
</script>

<style scoped>
.line-demo-container {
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
  .line-demo-container {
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
