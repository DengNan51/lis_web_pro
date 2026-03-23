<template>
  <div class="lj-demo-container">
    <div class="header">
      <h2>📊 Levey-Jennings 质控图演示（使用外部 Y 轴数据）</h2>
      <el-button type="primary" @click="openConfig">图表配置</el-button>
    </div>
    <div>
      <el-button type="primary" @click="changeChartData('custom')">理想数据</el-button>
      <el-button type="primary" @click="changeChartData('real')">实际数据</el-button>
    </div>
    <!-- 图表展示 -->
    <div class="chart-wrapper">
      <LJ_echarts 
        :qc-name="qcChartData.qcName"
        :target="qcChartData.target"
        :sd="qcChartData.sd"
        :limit-up="qcChartData.limitUp"
        :limit-down="qcChartData.limitDown"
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
    <DialogEchartsConfig ref="dialogConfigRef" config-type="lj" @save="handleSaveConfig"/>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LJ_echarts from './LJ_echarts.vue'
import { customQcData,realData } from './mockData.js'
import DialogEchartsConfig from '../DialogEchartsConfig/DialogEchartsConfig.vue'

const dialogConfigRef = ref(null)
// 当前显示的质控数据
const qcChartData = ref(realData)

const data=[
  
]
const changeChartData=(type)=>{
  if(type==='custom'){
    qcChartData.value=customQcData
  }else{
    qcChartData.value=realData
  }
}
// 打开配置弹框
const openConfig = () => {
  dialogConfigRef.value.open(qcChartData.value.echartsConfig)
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
  LJ 质控图数据格式规范
═══════════════════════════════════════════════

📦 完整数据结构：
{
  "qcName": "质控物1",           // 质控物名称
  "target": 5,                   // 靶值（Y 轴中间位置）
  "sd": 1,                       // 标准差（Y 轴间隔）
  "limitUp": 9,                  // 极限最高值（可选）- 超出会截断到此值
  "limitDown": 1,                // 极限最低值（可选）- 低于会截断到此值
  
  "yAxisData": [                 // Y 轴刻度配置（自定义模式必填）
    { "label": "-3SD", "value": 2, "color": "#ff0000" },
    { "label": "-2SD", "value": 3, "color": "#ff9900" },
    { "label": "-1SD", "value": 4, "color": "#666666" },
    { "label": "靶值", "value": 5, "color": "#00cc00" },
    { "label": "+1SD", "value": 6, "color": "#666666" },
    { "label": "+2SD", "value": 7, "color": "#ff9900" },
    { "label": "+3SD", "value": 8, "color": "#ff0000" }
    // hidden=true 时该刻度标签不显示（但参与计算）
  ],
  
  "markLines": [                 // 水平参考线配置（自定义模式必填）
    { "label": "+3SD", "value": 8, "color": "#ff0000" },
    { "label": "+2SD", "value": 7, "color": "#ff9900" },
    { "label": "+1SD", "value": 6, "color": "#999999" },
    { "label": "靶值", "value": 5, "color": "#00cc00" },
    { "label": "-1SD", "value": 4, "color": "#999999" },
    { "label": "-2SD", "value": 3, "color": "#ff9900" },
    { "label": "-3SD", "value": 2, "color": "#ff0000" }
    // hidden=true 时该水平线不显示
    // 极限值线会自动添加（深灰色虚线）
  ],
  
  "colors": {                    // 颜色配置（Object，可选）
    "outOfControl": "#E53935",  // 失控区域颜色（红色）
    "warning": "#FF9933",       // 警告区域颜色（橙色）
    "normal": "#6CB542",        // 正常区域颜色（绿色）
    "target": "#6CB542",        // 靶值线颜色（绿色）
    "attention": "#666666"      // 注意线颜色（灰色）
  },
  
  "qcData": [                    // 质控数据点数组
    {
      "dataId": "qc_001",        // 唯一标识（必填）
      "date": "2024-01-01",      // 日期（date 模式必填）
      "value": 5.2,              // Y 轴数值（必填）
      "batch": 1,                // 批次号（batch 模式必填）
      "status": 1,               // 1=正常点（圆形），0=排除点（X标记）
      "result": 25.3,            // 检验结果（可选）
      "operator": "张三",        // 操作者（可选）
      "remark": "正常"           // 备注（可选）
    },
    {
      "dataId": "qc_002",
      "date": "2024-01-02",
      "value": 20,               // 超过极限值 9，会截断显示在 9
      "batch": 2,
      "status": 1,
      "result": 80.5,
      "operator": "李四",
      "remark": "超限"
    },
    {
      "dataId": "qc_003",
      "date": "2024-01-03",
      "value": 4.8,
      "batch": 3,
      "status": 0,               // 排除点（X 标记）
      "remark": "异常数据"
    }
  ],
  
  "echartsConfig": {             // 图表配置（可选）
    "xAxisType": "date",         // X 轴类型：'date' | 'batch'
    "showSplitLine": false,      // 显示网格线
    "showLine": true,            // 显示折线
    "showPoints": true,          // 显示排除点（X 标记）
    "showResult": true           // 点标签显示结果值
  }
}

📋 字段说明：

【基础配置】
  qcName      质控物名称
  target      靶值（Y 轴中间位置，如 5）
  sd          标准差（Y 轴间隔，如 1）
  limitUp     极限最高值（超出截断到此值，点标签显示原始值）
  limitDown   极限最低值（低于截断到此值，点标签显示原始值）

【Y 轴配置】（自定义模式必填）
  yAxisData   Y 轴刻度配置数组
              ├─ label: 标签文本（如 "-3SD"）
              ├─ value: Y 轴数值（正整数，如 2-8）
              ├─ color: 标签颜色（可选）
              └─ hidden: true=不显示标签（但参与Y轴范围计算）

  markLines   水平参考线配置数组
              ├─ label: 线标签（如 "+3SD"）
              ├─ value: Y 值（对应 yAxisData）
              ├─ color: 线颜色
              └─ hidden: true=不显示线
              注：极限值线自动添加（深灰虚线）

【数据点】
  qcData      质控数据数组（包含正常点和排除点）
              ├─ dataId: 唯一标识（必填）
              ├─ date: 日期（date 模式必填）
              ├─ batch: 批次号（batch 模式必填）
              ├─ value: Y 轴数值（必填）
              ├─ status: 1=正常点（圆形，参与折线）
              │          0=排除点（X 标记，不参与折线）
              ├─ result: 检验结果（可选）
              ├─ operator: 操作者（可选）
              └─ remark: 备注（可选）

【显示控制】
  echartsConfig
              ├─ xAxisType: 'date' | 'batch'
              ├─ showSplitLine: 显示网格线（默认 false）
              ├─ showLine: 显示折线（默认 true）
              ├─ showPoints: 显示排除点/X标记（默认 true）
              ├─ showVerticalLine: 显示垂直连线（默认 false）
              └─ showResult: 点标签显示结果值（默认 true）

⚠️ 重要说明：

  【Y 轴数值】
  • 使用正整数（如 2-8），不使用负数
  • "-3SD" 只是标签文字，实际 Y 值是正数
  • 靶值在中间位置（如 Y=5）
  • X 轴在底部（Y=0）

  【极限值截断】
  • 超出 limitUp 的点：位置在极限值，标签显示原始值
  • 低于 limitDown 的点：位置在极限值，标签显示原始值
  • 极限值线自动添加（深灰色虚线，宽度 1px）
  • Tooltip 会显示"原始值"字段

  【hidden 属性】
  • yAxisData.hidden=true：不显示该刻度标签（但参与Y轴范围计算）
  • markLines.hidden=true：不显示该水平线

  【数据点显示】
  • 正常点（status!=0）：圆形，参与折线，始终显示
  • 排除点（status=0）：X 标记，不参与折线，受 showPoints 控制
  • 折线段颜色根据质控状态自动着色（红/橙/绿）

📊 图表特性：

  • 双 Y 轴显示（左右对称）
  • 自定义 Y 轴刻度（yAxisData）或自动计算模式
  • 自动添加封顶线（灰色实线）
  • 折线段根据质控状态着色（红/橙/绿）
  • 支持极限值截断显示
  • 支持隐藏特定刻度和参考线
  • 响应式更新，props 变化自动重绘
  • 鼠标悬停显示详细 Tooltip
`

/**
 * 使用示例代码
 */
const usageExample = `
// ============================================
//  Vue 组件使用示例
// ============================================

<template>
  <LJ_echarts
    :qc-name="chartData.qcName"
    :target="chartData.target"
    :sd="chartData.sd"
    :limit-up="chartData.limitUp"
    :limit-down="chartData.limitDown"
    :qc-data="chartData.qcData"
    :y-axis-data="chartData.yAxisData"
    :mark-lines="chartData.markLines"
    :colors="chartData.colors"
    :echarts-config="chartData.echartsConfig"
  />
</template>

<script setup>
import { ref } from 'vue'
import LJ_echarts from './LJ_echarts.vue'

const chartData = ref({
  qcName: '质控物1',
  target: 5,      // 靶值（Y 轴中间位置）
  sd: 1,          // 标准差（Y 轴间隔）
  limitUp: 9,     // 极限最高值（超出截断）
  limitDown: 1,   // 极限最低值（低于截断）
  
  // Y 轴刻度配置
  yAxisData: [
    { label: "-3SD", value: 2, color: "#ff0000" },
    { label: "-2SD", value: 3, color: "#ff9900" },
    { label: "-1SD", value: 4, color: "#666666" },
    { label: "靶值", value: 5, color: "#00cc00" },
    { label: "+1SD", value: 6, color: "#666666" },
    { label: "+2SD", value: 7, color: "#ff9900" },
    { label: "+3SD", value: 8, color: "#ff0000" }
    // hidden: true 可隐藏标签
  ],
  
  // 水平参考线配置
  markLines: [
    { label: "+3SD", value: 8, color: "#ff0000" },
    { label: "+2SD", value: 7, color: "#ff9900" },
    { label: "+1SD", value: 6, color: "#999999" },
    { label: "靶值", value: 5, color: "#00cc00" },
    { label: "-1SD", value: 4, color: "#999999" },
    { label: "-2SD", value: 3, color: "#ff9900" },
    { label: "-3SD", value: 2, color: "#ff0000" }
    // hidden: true 可隐藏参考线
  ],
  
  // 颜色配置（控制折线段颜色）
  colors: {
    outOfControl: "#E53935",  // 失控红色
    warning: "#FF9933",       // 警告橙色
    normal: "#6CB542"         // 正常绿色
  },
  
  // 质控数据点
  qcData: [
    { 
      dataId: 'qc_001', 
      date: '2024-01-01', 
      value: 5.2, 
      batch: 1, 
      status: 1,              // 1=正常点（圆形）
      result: 25.3,
      operator: '张三'
    },
    { 
      dataId: 'qc_002', 
      date: '2024-01-02', 
      value: 20,              // 超限，会截断到 9
      batch: 2, 
      status: 1,
      result: 80.5,
      operator: '李四'
    },
    { 
      dataId: 'qc_003', 
      date: '2024-01-03', 
      value: 4.8, 
      batch: 3, 
      status: 0,              // 0=排除点（X标记）
      remark: '异常数据'
    }
  ],
  
  // 图表配置
  echartsConfig: {
    xAxisType: 'date',        // X 轴类型
    showSplitLine: false,     // 显示网格线
    showLine: true,           // 显示折线
    showPoints: true,         // 显示排除点
    showResult: true          // 显示结果值
  }
})
<\/script>

// ============================================
//  关键要点
// ============================================

1. Y 轴使用正整数（如 2-8），"-3SD" 只是标签
2. 极限值截断：点位置在极限值，标签显示原始值
3. status=1 正常点（圆形），status=0 排除点（X标记）
4. hidden=true 可隐藏Y轴刻度标签或参考线
5. 折线段颜色根据质控状态自动着色
6. 极限值线自动添加（深灰虚线）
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
