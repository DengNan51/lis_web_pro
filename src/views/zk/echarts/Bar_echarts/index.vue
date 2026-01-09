<template>
  <div class="bar-demo-container">
    <h2>📊 质控状态统计柱状图演示</h2>

    <!-- 场景切换按钮 -->
    <div class="scenario-selector">
      <h3>📋 测试场景切换：</h3>
      <el-button-group>
        <el-button v-for="(scenario, key) in scenarios" :key="key" :type="currentScenario === key ? 'primary' : 'default'" @click="switchScenario(key)">
          {{ scenario.label }}
        </el-button>
      </el-button-group>
    </div>

    <!-- 功能提示 -->
    <div class="feature-tip">
      <el-alert type="success" :closable="false">
        <template #title>
          <span>
            💡
            <strong>图表功能：</strong>
            ① 默认选中第一个仪器（灰色背景高亮）② 点击任意仪器的柱子可切换高亮目标 ③ 点击事件返回完整仪器数据（yqdata）④ 自动转换数据格式（仪器分组 → 状态分组）
          </span>
        </template>
      </el-alert>
    </div>

    <!-- 图表展示 -->
    <div class="chart-wrapper">
      <Bar_echarts :title="barChartData.title" :x-axis-data="barChartData.xAxisData" :series="barChartData.series" :default-index="0" @click="handleChartClick" />
    </div>

    <!-- 点击信息展示 -->
    <div v-if="clickedData" class="click-info">
      <el-alert type="info" :closable="false">
        <template #title>
          <strong>📍 点击信息：</strong>
        </template>
        <div style="margin-top: 10px">
          <p>
            <strong>选中仪器：</strong>
            {{ clickedData.yqdata?.name }} (ID: {{ clickedData.yqdata?.yqId }})
          </p>
          <p>
            <strong>点击的状态：</strong>
            {{ clickedData.seriesName }}
          </p>
          <p>
            <strong>数值：</strong>
            {{ clickedData.data?.value || clickedData.data }}
          </p>
          <details style="margin-top: 10px">
            <summary style="cursor: pointer; color: #409eff">查看完整仪器数据（yqdata）</summary>
            <pre style="margin-top: 10px; background: #f5f7fa; padding: 10px; border-radius: 4px">{{ JSON.stringify(clickedData.yqdata, null, 2) }}</pre>
          </details>
        </div>
      </el-alert>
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
import { ref } from "vue";
import Bar_echarts from "./Bar_echarts.vue";
import { normalBarData } from "./mockData.js";

/**
 * 测试场景定义
 */
const scenarios = {
  normal: { label: "正常数据", data: normalBarData }
};

// 当前选中的场景
const currentScenario = ref("normal");

// 当前显示的柱状图数据
const barChartData = ref(scenarios[currentScenario.value].data);

// 折叠面板激活项
const activeNames = ref(["1"]);

// 点击数据
const clickedData = ref(null);

/**
 * 切换测试场景
 */
const switchScenario = (scenarioKey) => {
  currentScenario.value = scenarioKey;
  barChartData.value = scenarios[scenarioKey].data;
  clickedData.value = null; // 切换场景时清空点击数据
};

/**
 * 处理图表点击事件
 * @param {Object} params - ECharts params + yqdata
 */
const handleChartClick = (params) => {
  console.log("点击事件触发：", params);
  console.log("选中仪器完整数据（yqdata）：", params.yqdata);
  clickedData.value = params;
};

/**
 * 数据结构示例说明
 */
const dataStructureExample = `
═══════════════════════════════════════════════
  后端API返回数据格式规范（质控状态统计柱状图）
═══════════════════════════════════════════════

📦 完整数据结构（仪器分组格式）：
{
  "title": "质控状态统计",
  "xAxisData": ["仪器一", "仪器二", "仪器三", "仪器四", "仪器五"],  // 可选，组件会自动从 series 中提取
  "series": [
    {
      "name": "仪器一",           // 仪器名称（必填）
      "yqId": "1",                // 仪器ID（必填）
      "data": [
        { "lebel": "在控", "value": 7, "date": "2025-01", "operator": "张三", "remark": "运行正常" },
        { "lebel": "警告", "value": 6, "date": "2025-01", "operator": "王五" },
        { "lebel": "失控", "value": 4, "date": "2025-01", "operator": "李四" },
        { "lebel": "未做质控", "value": 9, "date": "2025-01", "operator": "赵六" },
        { "lebel": "无靶值标准差", "value": 3, "date": "2025-01", "operator": "赵六" }
      ]
    },
    {
      "name": "仪器二",
      "yqId": "2",
      "data": [
        { "lebel": "在控", "value": 5, "date": "2025-01", "operator": "张三" },
        { "lebel": "警告", "value": 2, "date": "2025-01", "operator": "王五" },
        { "lebel": "失控", "value": 3, "date": "2025-01", "operator": "李四" },
        { "lebel": "未做质控", "value": 1, "date": "2025-01", "operator": "赵六" },
        { "lebel": "无靶值标准差", "value": 1, "date": "2025-01", "operator": "赵六" }
      ]
    },
    // ... 更多仪器
  ]
}

📋 字段详细说明：

  title      图表标题（可选，默认"质控状态统计"）
  
  xAxisData  X轴数据（可选，组件会自动从 series 中提取仪器名称）
  
  series     仪器数据数组（每个对象代表一个仪器）：
             ├─ name: 仪器名称（必填）
             ├─ yqId: 仪器ID（必填）
             └─ data: 状态数据数组（每个仪器的所有质控状态）
                 └─ 对象格式：{ lebel, value, date, operator, remark }
                     ├─ lebel: 状态标签（必填，如"在控"/"失控"/"警告"/"未做质控"/"无靶值标准差"）
                     ├─ value: 数值（必填）
                     ├─ date: 统计日期（可选）
                     ├─ operator: 操作者（可选）
                     └─ remark: 备注（可选）

🔄 数据转换说明：

  组件会自动将"仪器分组"数据转换为"状态分组"数据：
  • 输入：series = [{ name: "仪器一", data: [状态1, 状态2, ...] }, ...]
  • 输出（内部）：
    - X轴：["仪器一", "仪器二", "仪器三", ...]
    - Legend：["在控", "警告", "失控", "未做质控", "无靶值标准差"]
    - Series：按状态分组的柱状图数据

⚠️ 重要说明：

  • 每个仪器的 data 数组长度和顺序必须一致
  • lebel 字段用于提取状态名称（自动生成 Legend）
  • 同一个 lebel 的数据会组合成一个系列（同一种颜色）
  • tooltip 会自动显示对象中的额外信息（日期、操作者、备注）

📊 图表显示效果：

  • X轴显示：仪器名称（仪器一、仪器二、...）
  • Legend显示：状态名称（在控、警告、失控、未做质控、无靶值标准差）
  • 颜色方案：绿色（在控）、橙色（警告）、红色（失控）、灰色、浅灰
  • 柱形宽度：最大 40px，自适应
  • Y 轴单位：次数
  • 柱形样式：顶部圆角

🎯 高亮功能：

  • 默认选中第一个仪器（可通过 defaultIndex 配置）
  • 点击仪器可切换高亮目标（整组背景变灰）
  • 始终保持一个仪器处于选中状态
`;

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
      :default-index="0"
      @click="handleChartClick"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Bar_echarts from './Bar_echarts.vue'

// 点击数据
const clickedData = ref(null)

// 图表数据（仪器分组格式）
const chartData = ref({
  title: '质控状态统计',
  xAxisData: ['仪器一', '仪器二', '仪器三'], // 可选，组件会自动从 series 中提取
  series: [
    {
      name: '仪器一',
      yqId: '1',
      data: [
        { lebel: '在控', value: 7, date: '2025-01', operator: '张三', remark: '运行正常' },
        { lebel: '警告', value: 6, date: '2025-01', operator: '王五' },
        { lebel: '失控', value: 4, date: '2025-01', operator: '李四' },
        { lebel: '未做质控', value: 9, date: '2025-01', operator: '赵六' },
        { lebel: '无靶值标准差', value: 3, date: '2025-01', operator: '赵六' }
      ]
    },
    {
      name: '仪器二',
      yqId: '2',
      data: [
        { lebel: '在控', value: 5, date: '2025-01', operator: '张三' },
        { lebel: '警告', value: 2, date: '2025-01', operator: '王五' },
        { lebel: '失控', value: 3, date: '2025-01', operator: '李四' },
        { lebel: '未做质控', value: 1, date: '2025-01', operator: '赵六' },
        { lebel: '无靶值标准差', value: 1, date: '2025-01', operator: '赵六' }
      ]
    },
    {
      name: '仪器三',
      yqId: '3',
      data: [
        { lebel: '在控', value: 10, date: '2025-01', operator: '张三' },
        { lebel: '警告', value: 6, date: '2025-01', operator: '王五' },
        { lebel: '失控', value: 8, date: '2025-01', operator: '李四' },
        { lebel: '未做质控', value: 4, date: '2025-01', operator: '赵六' },
        { lebel: '无靶值标准差', value: 1, date: '2025-01', operator: '赵六' }
      ]
    }
  ]
})

// 点击事件处理
const handleChartClick = (params) => {
  console.log('点击事件：', params)
  console.log('选中仪器完整数据（yqdata）：', params.yqdata)
  clickedData.value = params
  
  // params.yqdata 包含选中仪器的完整数据：
  // {
  //   name: '仪器一',
  //   yqId: '1',
  //   data: [
  //     { lebel: '在控', value: 7, date: '2025-01', operator: '张三', remark: '运行正常' },
  //     { lebel: '警告', value: 6, ... },
  //     { lebel: '失控', value: 4, ... },
  //     { lebel: '未做质控', value: 9, ... },
  //     { lebel: '无靶值标准差', value: 3, ... }
  //   ]
  // }
}
<\/script>

// 注意事项
1. ⚠️ 容器必须设置明确的高度（如 height: 600px）

2. 📊 数据结构（仪器分组格式）：
   - series 中每个对象代表一个仪器（name: 仪器名称, yqId: 仪器ID）
   - 每个仪器的 data 数组包含多个状态对象
   - 每个状态对象格式：{ lebel, value, date, operator, remark }
   - lebel 字段用于状态标签（如：在控、警告、失控、未做质控、无靶值标准差）
   - 组件会自动将仪器分组数据转换为状态分组数据

3. 🔄 自动数据转换：
   - X轴显示：仪器名称（从 series[].name 中提取）
   - Legend显示：状态名称（从 data[].lebel 中提取并去重）
   - Series转换：按 lebel 分组，生成多个系列（每个系列对应一个状态）

4. 💬 Tooltip 功能：
   - 自动显示状态名称、数值、操作者、日期、备注等信息
   - 自动计算并显示总计

5. 🎯 高亮功能：
   - 通过 :default-index 设置默认选中的仪器（索引从0开始，默认0）
   - 点击仪器的任意柱子可切换高亮目标
   - 点击已选中的仪器不会取消高亮（始终保持一个仪器选中）
   - 高亮效果：仪器整组区域背景变灰色（类似 tooltip 阴影效果）

6. 📡 点击事件：
   - @click 事件返回扩展后的 params 对象
   - params.yqdata 包含选中仪器的完整数据：
     * name: 仪器名称
     * yqId: 仪器ID
     * data: 该仪器的所有状态数据数组
   - 可用于获取选中仪器的所有状态数据，方便进行下一步操作

7. 🎨 颜色方案（固定配置）：
   - 颜色顺序：绿色 → 红色 → 橙色 → 灰色 → 浅灰
   - 对应状态：在控 → 失控 → 警告 → 未做质控 → 无靶值标准差

8. ⚙️ 其他配置：
   - 柱形宽度：最大 40px，自动适应
   - Y轴单位：次数
   - 柱形样式：顶部圆角
   - X轴标签：仪器数量 > 6 时自动旋转 30 度

// 从后端API获取数据示例
const fetchData = async () => {
  const res = await axios.get('/api/qc/statistics')
  chartData.value = res.data.data
  // 返回格式应为：
  // {
  //   title: "质控状态统计",
  //   series: [
  //     { name: "仪器一", yqId: "1", data: [{ lebel: "在控", value: 7, ... }, ...] },
  //     ...
  //   ]
  // }
}

// 修改样式：直接编辑 Bar_echarts.vue 中的 option 配置
`;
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

/* 功能提示区域 */
.feature-tip {
  margin-bottom: 20px;
}

/* 点击信息展示区域 */
.click-info {
  margin-top: 20px;
  margin-bottom: 20px;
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
  height: 600px; /* 添加最小高度，确保图表正常显示 */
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
  font-family: "Consolas", "Monaco", "Courier New", monospace;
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
