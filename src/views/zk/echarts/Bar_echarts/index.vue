<template>
  <div class="bar-demo-container">
    <h2>📊 质控状态统计柱状图演示</h2>
    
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
      <Bar_echarts 
        :title="barChartData.title"
        :x-axis-data="barChartData.xAxisData"
        :series="barChartData.series"
      />
    </div>
    
    <!-- 数据说明 -->
    <div class="data-info">
      <el-collapse v-model="activeNames">
        <el-collapse-item title="📊 后端数据格式说明" name="1">
          <pre>{{ dataStructureExample }}</pre>
        </el-collapse-item>
        
        <el-collapse-item title="📝 当前Mock数据" name="2">
          <pre>{{ JSON.stringify(barChartData, null, 2) }}</pre>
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
import Bar_echarts from './Bar_echarts.vue'
import {
  normalBarData,
} from './mockData.js'

/**
 * 测试场景定义
 */
const scenarios = {
  normal: { label: '正常数据', data: normalBarData },
}

// 当前选中的场景
const currentScenario = ref('normal')

// 当前显示的柱状图数据
const barChartData = ref(scenarios[currentScenario.value].data)

// 折叠面板激活项
const activeNames = ref(['1'])

/**
 * 切换测试场景
 */
const switchScenario = (scenarioKey) => {
  currentScenario.value = scenarioKey
  barChartData.value = scenarios[scenarioKey].data
}

/**
 * 数据结构示例说明
 */
const dataStructureExample = `
═══════════════════════════════════════════════
  后端API返回数据格式规范（质控状态统计柱状图）
═══════════════════════════════════════════════

📦 完整数据结构：
{
  "title": "质控状态统计",
  "xAxisData": ["仪器一", "仪器二", "仪器三"],
  "series": [
    {
      "name": "在控",
      "data": [
        // 对象格式（推荐）：包含额外信息
        { "value": 120, "date": "2025-01", "operator": "张三", "remark": "运行正常" },
        { "value": 150, "date": "2025-01", "operator": "李四" },
        { "value": 180, "date": "2025-01", "operator": "王五" },
        // 简单格式（兼容）：仅数值
        120, 150, 180
      ]
    },
    { "name": "失控", "data": [5, 3, 2] },
    { "name": "警告", "data": [10, 8, 6] }
  ]
}

📋 字段详细说明：

  title      图表标题（可选）
  
  xAxisData  X轴数据（仪器名称或时间，必填）
  
  series     系列数据数组：
             ├─ name: 系列名称（必填，如"在控"/"失控"/"警告"）
             └─ data: 数据点数组（支持两种格式，长度必须与 xAxisData 一致）
                 ├─ 对象格式（推荐）：{ value, date, operator, remark }
                 │   ├─ value: 数值（必填）
                 │   ├─ date: 统计日期（可选）
                 │   ├─ operator: 操作者（可选）
                 │   └─ remark: 备注（可选）
                 └─ 简单格式（兼容）：直接使用数值，如 120, 150, 180

⚠️ 重要说明：

  • series 中每个系列的 data 长度必须与 xAxisData 长度一致
  • 支持混合使用对象格式和简单格式
  • tooltip 会自动显示对象中的额外信息（日期、操作者、备注）

📊 图表配置（在组件内修改）：

  • 颜色方案：绿色（在控）、红色（失控）、橙色（警告）、灰色、浅灰
  • 柱形宽度：最大 40px，自适应
  • Y 轴单位：次数
  • 柱形样式：顶部圆角
`

/**
 * 使用示例代码
 */
const usageExample = `
// ============================================
//  质控状态统计柱状图使用示例
// ============================================

<template>
  <div style="width: 100%; height: 600px;">
    <Bar_echarts
      :title="chartData.title"
      :x-axis-data="chartData.xAxisData"
      :series="chartData.series"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Bar_echarts from './Bar_echarts.vue'

const chartData = ref({
  title: '质控状态统计',
  xAxisData: ['仪器一', '仪器二', '仪器三', '仪器四'],
  series: [
    {
      name: '在控',
      // 对象数组格式（推荐）：可在 tooltip 中显示更多信息
      data: [
        { value: 120, date: '2025-01', operator: '张三', remark: '运行正常' },
        { value: 150, date: '2025-01', operator: '李四' },
        { value: 180, date: '2025-01', operator: '王五' },
        { value: 200, date: '2025-01', operator: '赵六' }
      ]
    },
    {
      name: '失控',
      data: [
        { value: 5, date: '2025-01', operator: '张三', remark: '已处理' },
        { value: 3, date: '2025-01', operator: '李四' },
        { value: 2, date: '2025-01', operator: '王五' },
        { value: 1, date: '2025-01', operator: '赵六' }
      ]
    },
    {
      name: '警告',
      // 简单数组格式（兼容）：仅数值
      data: [10, 8, 6, 4]
    }
  ]
})
<\/script>

// 注意事项
1. ⚠️ 容器必须设置明确的高度（如 height: 600px）
2. series 中每个系列的 data 长度必须与 xAxisData 一致
3. 支持两种数据格式：
   - 对象数组：{ value, date, operator, remark }
   - 简单数组：直接使用数值（向下兼容）
4. tooltip 会自动显示对象中的额外信息

// 从后端API获取数据
const fetchData = async () => {
  const res = await axios.get('/api/qc/statistics')
  chartData.value = res.data.data
}

// 修改样式：直接编辑 Bar_echarts.vue 中的 option 配置
`
</script>

<style scoped>
.bar-demo-container {
  padding: 20px;
}

h2 {
  margin: 0 0 20px 0;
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
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 600px; /* 添加最小高度，确保图表正常显示 */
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
  .bar-demo-container {
    padding: 10px;
  }
  
  h2 {
    font-size: 20px;
  }
  
  .chart-wrapper {
    padding: 15px;
    min-height: 450px; /* 移动端降低最小高度 */
  }
  
  .scenario-selector :deep(.el-button) {
    font-size: 12px;
    padding: 8px 12px;
  }
}
</style>

