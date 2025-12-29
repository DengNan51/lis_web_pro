<template>
  <div class="lj-demo-container">
    <h2>📊 Levey-Jennings 质控图演示</h2>
    
    <!-- 场景切换按钮 -->
    <div class="scenario-selector">
      <h3>📋 测试场景切换：</h3>
      <el-button-group>
        <el-button 
          v-for="(scenario, key) in scenarios" 
          :key="key"
          :type="currentScenario === key ? 'primary' : 'default'"
          @click="switchScenario(key)"
        >
          {{ scenario.label }}
        </el-button>
      </el-button-group>
    </div>
    
    <!-- 图表展示 -->
    <div class="chart-wrapper">
      <LJ_echarts 
        :qc-name="qcChartData.qcName"
        :target="qcChartData.target"
        :sd="qcChartData.sd"
        :qc-data="qcChartData.qcData"
        :rules="qcChartData.rules"
        :colors="qcChartData.colors"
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
  </div>
</template>

<script setup>
import { ref } from 'vue'
import LJ_echarts from './LJ_echarts.vue'
import {
  normalQcData,
  warningQcData,
  outOfControlQcData,
  trendUpQcData,
  trendDownQcData,
  highVariabilityQcData,
  spikeQcData,
  extremeRangeQcData,
  narrowRangeQcData,
  customRulesQcData
} from './mockData.js'

/**
 * 测试场景定义
 */
const scenarios = {
  normal: { label: '正常', data: normalQcData },
  warning: { label: '警告', data: warningQcData },
  outOfControl: { label: '失控', data: outOfControlQcData },
  trendUp: { label: '趋势上升', data: trendUpQcData },
  trendDown: { label: '趋势下降', data: trendDownQcData },
  highVariability: { label: '精密度差', data: highVariabilityQcData },
  spike: { label: '极端值', data: spikeQcData },
  extremeRange: { label: '极端范围(Y轴自适应)', data: extremeRangeQcData },
  narrowRange: { label: '窄范围(Y轴自适应)', data: narrowRangeQcData },
  customRules: { label: '自定义颜色', data: customRulesQcData }
}

// 当前选中的场景
const currentScenario = ref('customRules')

// 当前显示的质控数据
const qcChartData = ref(scenarios[currentScenario.value].data)

// 折叠面板激活项
const activeNames = ref(['1'])

/**
 * 切换测试场景
 */
const switchScenario = (scenarioKey) => {
  currentScenario.value = scenarioKey
  qcChartData.value = scenarios[scenarioKey].data
}

/**
 * 数据结构示例说明
 */
const dataStructureExample = `
═══════════════════════════════════════════════
  后端API返回数据格式规范
═══════════════════════════════════════════════

📦 完整数据结构：
{
  "qcName": "质控物1",           // 质控物名称（String）
  "target": 5.12,                // 靶值（Number）
  "sd": 0.256,                   // 标准差（Number）
  "qcData": [                    // 质控数据点数组（Array）
    {
      "index": 1,                // 序号（Number，必填）
      "value": 5.101,            // 测量值（Number，必填）
      "date": "2024-01-01"       // 日期（String，可选）
    }
  ],
  "rules": {                     // 质控规则配置（可选）
    "outOfControl": { 
      "upper": 3, "lower": -3, "enabled": true 
    },
    "warning": { 
      "upper": 2, "lower": -2, "enabled": true 
    },
    "attention": { 
      "upper": 1, "lower": -1, "enabled": true 
    }
  },
  "colors": {                    // 颜色配置（可选）
    "outOfControl": "#E53935",   // 失控区域颜色
    "warning": "#FF9933",        // 警告区域颜色
    "normal": "#6CB542",         // 正常区域颜色
    "target": "#6CB542",         // 靶值线颜色
    "attention": "#666"          // 注意线颜色
  }
}

📋 字段详细说明：

  qcName  质控物名称，显示在图表左上角
  target  靶值，用于计算各个SD参考线的位置
  sd      标准差，用于计算±1SD、±2SD、±3SD的位置
  qcData  质控数据点数组：
          ├─ index: 数据点序号，决定在X轴的位置
          ├─ value: 实际测量值，决定Y轴位置和颜色
          └─ date:  日期（可选），用于tooltip显示
  rules   质控规则配置（可选），支持动态配置SD倍数
  colors  颜色配置（可选），支持自定义各区域颜色

🎨 默认颜色判定规则：

  🟢 绿色  值在 ±2SD 范围内           → 正常
  🟠 橙色  值在 ±2SD 到 ±3SD 之间    → 警告
  🔴 红色  值超出 ±3SD 范围          → 失控

📊 图表特性：

  • 双Y轴显示，左右对称
  • Y轴刻度自动对齐SD值
  • Y轴范围自适应数据
  • 每段线的颜色根据该段终点的颜色决定
  • 支持响应式更新，props变化自动重绘
  • 支持自定义规则和颜色
  • 鼠标悬停显示详细信息（序号、值、日期、状态）
`

/**
 * 使用示例代码
 */
const usageExample = `
// ============================================
//  基础使用示例
// ============================================

<template>
  <LJ_echarts
    :qc-name="chartData.qcName"
    :target="chartData.target"
    :sd="chartData.sd"
    :qc-data="chartData.qcData"
  />
</template>

<script setup>
import { ref } from 'vue'
import LJ_echarts from './LJ_echarts.vue'

const chartData = ref({
  qcName: '质控物1',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' },
    { index: 2, value: 5.654, date: '2024-01-02' }
  ]
})
<\/script>

// ============================================
//  自定义规则和颜色
// ============================================

<template>
  <LJ_echarts
    :qc-name="chartData.qcName"
    :target="chartData.target"
    :sd="chartData.sd"
    :qc-data="chartData.qcData"
    :rules="chartData.rules"
    :colors="chartData.colors"
  />
</template>

<script setup>
const chartData = ref({
  qcName: '质控物1',
  target: 5.12,
  sd: 0.256,
  qcData: [...],
  rules: {
    outOfControl: { upper: 3, lower: -3, enabled: true },
    warning: { upper: 2, lower: -2, enabled: true },
    attention: { upper: 1, lower: -1, enabled: true }
  },
  colors: {
    outOfControl: '#D32F2F',
    warning: '#FFA000',
    normal: '#388E3C'
  }
})
<\/script>

// ============================================
//  从后端API获取数据
// ============================================

import axios from 'axios'

const fetchQcData = async () => {
  try {
    const response = await axios.get('/api/qc/chart-data', {
      params: {
        qcId: 1,
        startDate: '2024-01-01',
        endDate: '2024-01-31'
      }
    })
    chartData.value = response.data.data
  } catch (error) {
    console.error('获取质控数据失败:', error)
  }
}
`
</script>

<style scoped>
.lj-demo-container {
  padding: 20px;
}

h2 {
  margin-bottom: 20px;
  color: #2c3e50;
  font-size: 24px;
  font-weight: 600;
}

/* 场景选择器样式 */
.scenario-selector {
  margin-bottom: 20px;
  padding: 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.scenario-selector h3 {
  margin: 0 0 15px 0;
  color: #409eff;
  font-size: 16px;
  font-weight: 600;
}

.scenario-selector :deep(.el-button-group) {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.scenario-selector :deep(.el-button) {
  flex: 0 0 auto;
  margin: 0 !important;
  border-radius: 6px !important;
  transition: all 0.3s ease;
}

.scenario-selector :deep(.el-button:hover) {
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(64, 158, 255, 0.3);
}

/* 图表包装器 */
.chart-wrapper {
  margin-bottom: 20px;
  padding: 30px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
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
  }
  
  .scenario-selector :deep(.el-button) {
    font-size: 12px;
    padding: 8px 12px;
  }
}
</style>
