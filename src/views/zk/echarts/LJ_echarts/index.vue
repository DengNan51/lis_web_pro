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
    <DialogEchartsConfig ref="dialogConfigRef" config-type="lj" @save="handleSaveConfig"/>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LJ_echarts from './LJ_echarts.vue'
import { customQcData } from './mockData.js'
import DialogEchartsConfig from '../DialogEchartsConfig/DialogEchartsConfig.vue'

const dialogConfigRef = ref(null)
// 当前显示的质控数据
const qcChartData = ref(customQcData)

const data=[
  
]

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
      "dataId": "qc_001",        // 数据唯一标识（String/Number，必填）
      "xData": "2024-01-01",     // X轴显示数据（日期/批次，String）
      "value": 4.1,              // Y轴数值，范围 1-7（Number，可有小数）
      "batch": 1,                // 批次号（Number，可选）
      "status": 1,               // 状态标识（Number，重要！）
      "remark": "备注信息",      // 备注（String，可选）
      "operator": "操作者"       // 操作者（String，可选）
    },
    {
      "dataId": "qc_002",        // 数据唯一标识（String/Number，必填）
      "xData": "2024-01-02",     // X轴显示数据（日期/批次，String）
      "value": 6.2,              // Y轴数值，范围 1-7（Number，可有小数）
      "batch": 2,                // 批次号（Number，可选）
      "status": 0,               // 状态标识（Number，重要！）
      "remark": "数据异常，不参与统计"  // 备注（String，可选）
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
            
  qcData    质控数据点数组（统一数组，包含正常点和排除点）：
            ├─ dataId: 数据唯一标识（String/Number，必填）
            ├─ xData: X轴显示数据（日期/批次，String）
            ├─ value: Y轴数值，范围 1-7（Number，可有小数）
            ├─ batch: 批次号（Number，可选）
            ├─ status: 状态标识（Number，重要！）
            │         • status !== 0 或不传：正常质控点（圆形，参与折线）
            │         • status === 0：排除质控点（X标记，不参与折线）
            ├─ result: 检验结果（Number，可选）
            ├─ operator: 操作者（String，可选）
            ├─ remark: 备注（String，可选）
            ├─ 定位规则：
            │   ◦ 正常点按数组顺序排列：X=0, 1, 2...
            │   ◦ 排除点通过 dataId 匹配对应正常点的位置
            └─ 控制：
                ◦ showPoints 配置控制排除点（X 标记）的显示/隐藏
                ◦ showVerticalLine 配置控制所有点的垂直竖线

⚠️ 重要说明：

  • Y 轴使用正整数（1-7），不是负数
  • "-3SD" 中的 "-" 只是标签文字，不表示负值
  • 数据点的 value 值必须在 1-7 范围内
  • 靶值位于中间位置（Y=4）
  • X 轴在底部（Y=0，-3SD 下方）
  • colors 配置控制折线段和数据点的颜色
  • 正常点（status!=0）始终显示，不受配置控制
  • 排除点（status=0）由 showPoints 配置控制显示/隐藏
  • dataId 用于排除点定位，不用于排序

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
    :echarts-config="chartData.echartsConfig"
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
  
  // 质控数据点（值在 1-7 范围内，包含正常点和排除点）
  qcData: [
    { dataId: 'qc_001', xData: '2024-01-01', value: 4.1, batch: 1, status: 1 },
    { dataId: 'qc_002', xData: '2024-01-02', value: 6.2, batch: 2, status: 1 },
    { dataId: 'qc_003', xData: '2024-01-03', value: 4.3, batch: 3, status: 1 },
    // 排除点示例（与 qc_002 的 dataId 相同，显示在同一位置）
    { 
      dataId: 'qc_002', 
      xData: '2024-01-02 14:00',
      value: 5.8, 
      batch: 2,
      status: 0,              // status=0 表示排除点
      remark: '数据异常，不参与统计'
    }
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
