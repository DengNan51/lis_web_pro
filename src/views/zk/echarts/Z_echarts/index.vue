<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-01-04
 * @Description: Z值质控图演示
-->
<template>
  <div class="z-demo-container">
    <h2>📉 Z值质控图演示</h2>
    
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
  </div>
</template>

<script setup>
import { ref } from 'vue'
import Z_echarts from './Z_echarts.vue'

// 折叠面板激活项
const activeNames = ref(['1'])

// 示例数据：多质控物对比（使用对象数组格式）
const chartData1 = ref({
  xAxisData: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10'],
  yAxisData: [
    { label: '-3SD', value: 1, color: '#ff0000' },
    { label: '-2SD', value: 2, color: '#ff9900' },
    { label: '-1SD', value: 3, color: '#666666' },
    { label: '靶值', value: 4, color: '#00cc00' },
    { label: '+1SD', value: 5, color: '#666666' },
    { label: '+2SD', value: 6, color: '#ff9900' },
    { label: '+3SD', value: 7, color: '#ff0000' }
  ],
  markLines: [
    { label: '+3SD', value: 7, color: '#ff0000' },
    { label: '+2SD', value: 6, color: '#ff9900' },
    { label: '+1SD', value: 5, color: '#999999' },
    { label: '靶值', value: 4, color: '#00cc00' },
    { label: '-1SD', value: 3, color: '#999999' },
    { label: '-2SD', value: 2, color: '#ff9900' },
    { label: '-3SD', value: 1, color: '#ff0000' }
  ],
  series: [
    {
      name: '质控物1',
      // 对象数组格式：支持附加信息（date, name, batch, status, remark）
      // symbol 会自动分配，无需后端传入
      data: [
        { value: 2, date: '2025-01-01', name: '张三', batch: '批号A1', status: '在控' },
        { value: 3.5, date: '2025-01-02', name: '李四', batch: '批号A1', status: '在控' },
        { value: 5, date: '2025-01-03', name: '王五', batch: '批号A2', status: '警告' },
        { value: 3, date: '2025-01-04', name: '赵六', batch: '批号A2', status: '在控' },
        { value: 4.2, date: '2025-01-06', name: '张三', batch: '批号A3', status: '在控', remark: '正常检测' },
        { value: 5.5, date: '2025-01-07', name: '李四', batch: '批号A3', status: '警告' },
        { value: 4, date: '2025-01-08', name: '王五', batch: '批号A4', status: '在控' },
        { value: 3, date: '2025-01-09', name: '赵六', batch: '批号A4', status: '在控' },
        { value: 4.5, date: '2025-01-10', name: '张三', batch: '批号A5', status: '在控' },
        { value: 5, date: '2025-01-11', name: '李四', batch: '批号A5', status: '在控' }
      ],
      color: '#333333'
      // symbol: 自动分配为 'circle'（第0个）
    },
    {
      name: '质控物2',
      data: [
        { value: 3, date: '2025-01-01', name: '钱七', batch: '批号B1', status: '在控' },
        { value: 4, date: '2025-01-02', name: '孙八', batch: '批号B1', status: '在控' },
        { value: 4.5, date: '2025-01-03', name: '周九', batch: '批号B2', status: '在控' },
        { value: 5, date: '2025-01-05', name: '吴十', batch: '批号B2', status: '在控' },
        { value: 4, date: '2025-01-06', name: '钱七', batch: '批号B3', status: '在控' },
        { value: 3.8, date: '2025-01-07', name: '孙八', batch: '批号B3', status: '在控' },
        { value: 4.2, date: '2025-01-08', name: '周九', batch: '批号B4', status: '在控' },
        { value: 5.2, date: '2025-01-09', name: '吴十', batch: '批号B4', status: '警告' },
        { value: 4, date: '2025-01-10', name: '钱七', batch: '批号B5', status: '在控' },
        { value: 3.5, date: '2025-01-11', name: '孙八', batch: '批号B5', status: '在控' }
      ],
      color: '#0066cc'
      // symbol: 自动分配为 'triangle'（第1个）
    },
  ]
})

/**
 * 数据结构示例说明
 */
const dataStructureExample = `
═══════════════════════════════════════════════
  后端API返回数据格式规范（Z值质控图）
═══════════════════════════════════════════════

📦 完整数据结构：
{
  "xAxisData": ["0", "1", "2", "3", ...],  // X轴数据（批次序号）
  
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
      "data": [                           // 数据点（支持简单数组或对象数组）
        // 对象格式（推荐）：包含额外信息
        { "value": 2, "date": "2025-01-01", "name": "张三", "batch": "批号A1", "status": "在控", "remark": "" },
        { "value": 3.5, "date": "2025-01-02", "name": "李四", "batch": "批号A1", "status": "在控" },
        null,  // 空值表示缺失数据
        // 简单格式（兼容）：仅数值
        2, 3.5, 5, null, ...
      ],
      "color": "#333333"                  // 折线颜色（可选）
      // "symbol": 可选，不传则自动分配（circle/triangle/diamond/rect等）
    }
  ]
}

📋 字段详细说明：

  xAxisData  X轴数据（批次序号）
  
  yAxisData  Y轴数据配置（正整数 1-7）：
             ├─ label: Y轴标签文本（如 "-3SD", "靶值"）
             ├─ value: Y轴数值（1-7的正整数）
             └─ color: 标签颜色（可选）
             
  markLines  水平参考线配置：
             ├─ label: 参考线标签（如 "+3SD", "靶值"）
             ├─ value: 参考线 Y 值（对应 yAxisData 的 value）
             └─ color: 参考线颜色
  
  series     折线数据数组：
             ├─ name: 质控物名称（必填）
             ├─ data: 数据点数组（支持两种格式）
             │   ├─ 对象格式（推荐）：{ value, date, name, batch, status, remark }
             │   │   ├─ value: Y轴数值（1-7范围，必填）
             │   │   ├─ date: 检测日期（可选）
             │   │   ├─ name: 操作者（可选）
             │   │   ├─ batch: 批号（可选）
             │   │   ├─ status: 质控状态（可选，如"在控"/"警告"/"失控"）
             │   │   └─ remark: 备注（可选）
             │   └─ 简单格式（兼容）：直接使用数值，如 2, 3.5, null
             ├─ color: 折线颜色（可选）
             └─ symbol: 标记符号（可选，不传则自动分配）
                 ├─ 自动分配顺序：circle → triangle → diamond → rect → roundRect → pin → arrow
                 └─ 也可手动指定：circle/triangle/diamond/rect等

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
  xAxisData: ['0', '1', '2', '3', '4', '5', '6', '7', '8'],
  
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
  
  // 折线数据（值在 1-7 范围内，支持对象数组格式）
  series: [
    {
      name: '质控物1',
      // 对象数组格式（推荐）：可在 tooltip 中显示更多信息
      data: [
        { value: 2, date: '2025-01-01', name: '张三', batch: '批号A1', status: '在控' },
        { value: 3.5, date: '2025-01-02', name: '李四', batch: '批号A1', status: '在控' },
        { value: 5, date: '2025-01-03', name: '王五', batch: '批号A2', status: '警告' },
        null,  // 空值
        { value: 4.2, date: '2025-01-05', name: '赵六', batch: '批号A3', status: '在控' }
      ],
      color: '#333333'
      // symbol: 自动分配为 'circle'
    },
    {
      name: '质控物2',
      // 简单数组格式（兼容）：仅数值
      data: [3, 4, 4.5, null, 5, 4, 3.8, 4.2, 5.2],
      color: '#0066cc'
      // symbol: 自动分配为 'triangle'
    }
  ]
})
<\/script>

// 注意事项
1. ⚠️ 父容器必须设置明确的高度（如 height: 600px）
2. Y轴使用正整数值（1-7），不使用负数
3. "-3SD" 只是标签文字，实际 Y 值是 1
4. 数据点的 value 必须在 1-7 范围内
5. 靶值位于 Y=4（中间位置）
6. 封顶线自动生成，无需传入
7. 靶值线会自动加粗显示（2px）
8. 支持两种数据格式：
   - 对象数组：{ value, date, name, batch, status, remark }
   - 简单数组：直接使用数值（向下兼容）
9. symbol（标记符号）自动分配，无需后端返回：
   - 第1个质控物：circle（圆形）
   - 第2个质控物：triangle（三角形）
   - 第3个质控物：diamond（菱形）
   - 第4个质控物：rect（矩形）
   - 后续循环分配...
`
</script>

<style scoped>
.z-demo-container {
  padding: 20px;
}

h2 {
  margin: 0 0 20px 0;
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
