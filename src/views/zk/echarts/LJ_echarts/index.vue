<template>
  <div class="lj-demo-container">
    <div class="header">
      <h2>📊 Levey-Jennings 质控图演示（使用外部 Y 轴数据）</h2>
      <el-button type="primary" @click="openConfig">图表配置</el-button>
    </div>
    
    <!-- 图表展示 -->
    <div class="chart-wrapper">
      <LJ_echarts 
        :qc-name="qcChartData.qcName"
        :target="qcChartData.target"
        :sd="qcChartData.sd"
        :qc-data="qcChartData.qcData"
        :y-axis-data="qcChartData.yAxisData"
        :mark-lines="qcChartData.markLines"
        :colors="qcChartData.colors"
        :echarts-config="qcChartData.echartsConfig"
      />
    </div>
    
    <!-- 数据说明 -->
    <div class="data-info">
      <el-collapse v-model="activeNames">
        <el-collapse-item title="📊 后端数据格式说明" name="1">
          <pre>{{ dataStructureExample }}</pre>
        </el-collapse-item>
        
        <el-collapse-item title="📝 当前Mock数据" name="2">
          <pre>{{ JSON.stringify(qcChartData, null, 2) }}</pre>
        </el-collapse-item>
        
        <el-collapse-item title="💡 使用示例代码" name="3">
          <pre>{{ usageExample }}</pre>
        </el-collapse-item>
      </el-collapse>
    </div>
    <!-- 配置信息 -->
    <Dialog_Lj_config ref="dialog_Lj_configRef" @save="handleSaveConfig"/>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LJ_echarts from './LJ_echarts.vue'
import { customQcData } from './mockData.js'
import Dialog_Lj_config from './Dialog_Lj_config.vue'

const dialog_Lj_configRef = ref(null)
// 当前显示的质控数据
const qcChartData = ref(customQcData)

// 打开配置弹框
const openConfig = () => {
  dialog_Lj_configRef.value.open(qcChartData.value.echartsConfig)
}

// 保存配置
const handleSaveConfig = (config) => {
  qcChartData.value.echartsConfig = { ...config }
  console.log('配置已保存:', config)
}

// 折叠面板激活项
const activeNames = ref(['1'])

/**
 * 数据结构示例说明
 */
const dataStructureExample = `
═══════════════════════════════════════════════
  后端API返回数据格式规范（使用外部 Y 轴数据）
═══════════════════════════════════════════════

📦 完整数据结构：
{
  "qcName": "质控物1",           // 质控物名称（String）
  "target": 4,                   // 靶值（Number，对应 Y 轴中间位置）
  "sd": 1,                       // 标准差（Number，对应 Y 轴间隔）
  
  "yAxisData": [                 // Y 轴数据配置（Array，必填）
    { "label": "-3SD", "value": 1, "color": "#ff0000" },
    { "label": "-2SD", "value": 2, "color": "#ff9900" },
    { "label": "-1SD", "value": 3, "color": "#666666" },
    { "label": "靶值", "value": 4, "color": "#00cc00" },
    { "label": "+1SD", "value": 5, "color": "#666666" },
    { "label": "+2SD", "value": 6, "color": "#ff9900" },
    { "label": "+3SD", "value": 7, "color": "#ff0000" }
  ],
  
  "markLines": [                 // 水平参考线配置（Array，必填）
    { "label": "+3SD", "value": 7, "color": "#ff0000" },
    { "label": "+2SD", "value": 6, "color": "#ff9900" },
    { "label": "+1SD", "value": 5, "color": "#999999" },
    { "label": "靶值", "value": 4, "color": "#00cc00" },
    { "label": "-1SD", "value": 3, "color": "#999999" },
    { "label": "-2SD", "value": 2, "color": "#ff9900" },
    { "label": "-3SD", "value": 1, "color": "#ff0000" }
  ],
  
  "colors": {                    // 颜色配置（Object，可选）
    "outOfControl": "#E53935",  // 失控区域颜色（红色）
    "warning": "#FF9933",       // 警告区域颜色（橙色）
    "normal": "#6CB542",        // 正常区域颜色（绿色）
    "target": "#6CB542",        // 靶值线颜色（绿色）
    "attention": "#666666"      // 注意线颜色（灰色）
  },
  
  "qcData": [                    // 质控数据点数组（Array）
    {
      "index": 1,                // 序号（Number，必填）
      "value": 4.1,              // 测量值（Number，必填，范围 1-7）
      "date": "2024-01-01"       // 日期（String，可选）
    }
  ]
}

📋 字段详细说明：

  qcName    质控物名称，显示在图表左上角
  target    靶值，对应 Y 轴中间位置（Y=4）
  sd        标准差，对应 Y 轴刻度间隔（1）
  
  yAxisData Y 轴数据配置（正整数 1-7）：
            ├─ label: Y 轴标签文本（如 "-3SD", "靶值"）
            ├─ value: Y 轴数值（1-7 的正整数）
            └─ color: 标签颜色（可选）
            
  markLines 水平参考线配置：
            ├─ label: 参考线标签（如 "+3SD", "靶值"）
            ├─ value: 参考线 Y 值（对应 yAxisData 的 value）
            └─ color: 参考线颜色
  
  colors    颜色配置（控制折线段和数据点颜色）：
            ├─ outOfControl: 失控区域颜色（value >= 7 或 value <= 1）
            ├─ warning: 警告区域颜色（value >= 6 或 value <= 2）
            ├─ normal: 正常区域颜色（其他范围）
            ├─ target: 靶值线颜色
            └─ attention: 注意线颜色
            
  qcData    质控数据点数组：
            ├─ index: 数据点序号，决定在 X 轴的位置（0-10）
            ├─ value: 实际测量值，范围 1-7（可有小数）
            └─ date:  日期（可选），用于 tooltip 显示

⚠️ 重要说明：

  • Y 轴使用正整数（1-7），不是负数
  • "-3SD" 中的 "-" 只是标签文字，不表示负值
  • 数据点的 value 值必须在 1-7 范围内
  • 靶值位于中间位置（Y=4）
  • X 轴在底部（Y=0，-3SD 下方）
  • colors 配置控制折线段和数据点的颜色

📊 图表特性：

  • 双 Y 轴显示，左右对称，显示标签和数值
  • Y 轴刻度由外部数据指定，不再自动计算
  • 水平参考线通过 markLine 显示，自动添加封顶线
  • 靶值线加粗显示（2px）
  • 折线段和数据点颜色由 colors 配置控制
  • 支持响应式更新，props 变化自动重绘
  • 鼠标悬停显示详细信息（序号、值、日期、状态）
`

/**
 * 使用示例代码
 */
const usageExample = `
// ============================================
//  使用外部 Y 轴数据（推荐）
// ============================================

<template>
  <LJ_echarts
    :qc-name="chartData.qcName"
    :target="chartData.target"
    :sd="chartData.sd"
    :qc-data="chartData.qcData"
    :y-axis-data="chartData.yAxisData"
    :mark-lines="chartData.markLines"
    :colors="chartData.colors"
  />
</template>

<script setup>
import { ref } from 'vue'
import LJ_echarts from './LJ_echarts.vue'

const chartData = ref({
  qcName: '质控物1',
  target: 4,    // 靶值对应 Y=4
  sd: 1,        // SD 间隔为 1
  
  // Y 轴数据（正整数 1-7）
  yAxisData: [
    { label: "-3SD", value: 1, color: "#ff0000" },
    { label: "-2SD", value: 2, color: "#ff9900" },
    { label: "-1SD", value: 3, color: "#666666" },
    { label: "靶值", value: 4, color: "#00cc00" },
    { label: "+1SD", value: 5, color: "#666666" },
    { label: "+2SD", value: 6, color: "#ff9900" },
    { label: "+3SD", value: 7, color: "#ff0000" }
  ],
  
  // 水平参考线
  markLines: [
    { label: "+3SD", value: 7, color: "#ff0000" },
    { label: "+2SD", value: 6, color: "#ff9900" },
    { label: "+1SD", value: 5, color: "#999999" },
    { label: "靶值", value: 4, color: "#00cc00" },
    { label: "-1SD", value: 3, color: "#999999" },
    { label: "-2SD", value: 2, color: "#ff9900" },
    { label: "-3SD", value: 1, color: "#ff0000" }
  ],
  
  // 颜色配置（控制折线段和数据点颜色）
  colors: {
    outOfControl: "#E53935", // 失控（红色）value >= 7 或 <= 1
    warning: "#FF9933",      // 警告（橙色）value >= 6 或 <= 2
    normal: "#6CB542"        // 正常（绿色）其他范围
  },
  
  // 质控数据点（值在 1-7 范围内）
  qcData: [
    { index: 1, value: 4.1, date: '2024-01-01' },
    { index: 2, value: 6.2, date: '2024-01-02' },
    { index: 3, value: 4.3, date: '2024-01-03' }
  ]
})
<\/script>

// ============================================
//  注意事项
// ============================================

1. Y 轴使用正整数值（1-7），不使用负数
2. "-3SD" 只是标签文字，实际 Y 值是 1
3. 数据点的 value 必须在 1-7 范围内
4. 靶值位于 Y=4（中间位置）
5. markLines 中靶值线会自动加粗（2px）
6. colors 配置控制折线段和数据点的颜色
`
</script>

<style scoped>
.lj-demo-container {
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
  .lj-demo-container {
    padding: 10px;
  }
  
  h2 {
    font-size: 20px;
  }
  
  .chart-wrapper {
    padding: 15px;
    height: 400px; /* 移动端降低高度 */
  }
  
  .scenario-selector :deep(.el-button) {
    font-size: 12px;
    padding: 8px 12px;
  }
}
</style>
