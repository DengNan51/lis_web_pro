<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-01-04
 * @Description: Z值质控图演示
-->
<template>
  <div class="z-demo-container">
    <div class="header">
      <h2>📉 Z值质控图演示</h2>
      <div class="header-actions">
        <el-button @click="toggleData">{{ isEmptyData ? '显示正常数据' : '测试空数据' }}</el-button>
        <el-button type="success" @click="showStatusColorDemo">状态着色示例</el-button>
        <el-button type="primary" @click="openConfig">图表配置</el-button>
      </div>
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
import { zChartData, emptySeriesData, statusColorDemo } from './mockData'

const dialogConfigRef = ref(null)

// 折叠面板激活项
const activeNames = ref(['1'])

// 空数据测试模式标识
const isEmptyData = ref(false)

// 切换数据
const toggleData = () => {
  isEmptyData.value = !isEmptyData.value
  chartData1.value = isEmptyData.value ? emptySeriesData : zChartData
}

// 显示状态着色示例
const showStatusColorDemo = () => {
  isEmptyData.value = false
  chartData1.value = statusColorDemo
}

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
  // ⚠️ 重要：limitUp 和 limitDown 在顶层，不在 echartsConfig 中
  "limitUp": 9,                            // 极限最高值（可选，超出此值会被截断显示）
  "limitDown": 1,                          // 极限最低值（可选，低于此值会被截断显示）
  
  // X轴数据（从后端传入，所有系列共享）
  "xAxisData": [                           // X轴数据数组（必填）
    "2025-01-01 08:30:15",
    "2025-01-01 09:10:20",
    "2025-01-01 10:15:30",
    ...
  ],
  
  "yAxisData": [                           // Y轴数据配置（必填）
    { "label": "-3SD", "value": 2, "color": "#ff0000", "hidden": false },
    { "label": "-2SD", "value": 3, "color": "#ff9900" },
    { "label": "-1SD", "value": 4, "color": "#666666", "hidden": false },
    { "label": "靶值", "value": 5, "color": "#00cc00" },
    { "label": "+1SD", "value": 6, "color": "#666666", "hidden": false },
    { "label": "+2SD", "value": 7, "color": "#ff9900" },
    { "label": "+3SD", "value": 8, "color": "#ff0000" }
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
      
      // ⚠️ 重要：新数据结构，normalData 和 excludedData 分开传递
      "normalData": [                     // 正常点数据（三元素数组格式）
        // 格式：[xIndex, yValue, dataObject]
        [
          0,                              // X轴索引位置（0-based，对应 xAxisData 数组索引）
          4.0,                            // Y轴数值（必填，2-8范围）
          {                               // 数据详情对象
            "dataId": "2025-01-01_1-1",   // 唯一标识（推荐格式：日期_批次）
            "value": 4.0,                 // Y轴数值（与第二个参数一致）
            "date": "2025-01-01 08:30:15", // 日期时间（xAxisType='date'时显示）
            "batch": "1-1",               // 批次号（xAxisType='batch'时显示）
            "qcStatus": "0",              // 质控状态：0=在控，1=警告，2=失控
            "operator": "张三",            // 操作者（可选，showOperator时显示）
            "qcStatusName": "在控",        // 质控状态名称（可选，showStatus时显示）
            "measuredValue": 22.45,       // 实际测量值（可选，showResult时显示）
            "remark": "",                 // 备注（可选，tooltip显示）
            "showSplitLine": true         // 显示实时分割线（可选）
          }
        ],
        [2, 4.3, { "dataId": "2025-01-01_3-3", "value": 4.3, "date": "2025-01-01 10:15:30", "batch": "1-3", "qcStatus": "0", "operator": "王五", "qcStatusName": "在控", "measuredValue": 23.12 }],
        [3, 3.9, { "dataId": "2025-01-01_4-4", "value": 3.9, "date": "2025-01-01 11:20:40", "batch": "1-4", "qcStatus": "0", "operator": "赵六", "qcStatusName": "在控", "measuredValue": 21.88 }],
        ...
      ],
      
      "excludedData": [                   // 不正常点数据（三元素数组格式）
        // 格式：[xIndex, yValue, dataObject]
        [
          1,                              // X轴索引位置
          7.2,                            // Y轴数值
          {
            "dataId": "2025-01-01_2-2",
            "value": 7.2,
            "date": "2025-01-01 09:10:20",
            "batch": "1-2",
            "qcStatus": "1",              // 1=警告
            "operator": "李四",
            "qcStatusName": "警告",
            "measuredValue": 32.80,
            "showSplitLine": true
          }
        ],
        [4, 2.8, { "dataId": "2025-01-01_5-5", "value": 2.8, "date": "2025-01-01 13:42:30", "batch": "1-5", "qcStatus": "2", "operator": "蓝洋", "qcStatusName": "失控", "measuredValue": 18.20 }],
        [8, 8.5, { "dataId": "2025-01-02_3-3", "value": 8.5, "date": "2025-01-02 16:10:25", "batch": "2-3", "qcStatus": "2", "operator": "赵六", "qcStatusName": "失控", "measuredValue": 38.50, "remark": "超出极限最高值" }],
        ...
      ],
      
      "color": "#333333"                  // 折线颜色（可选）
      // "symbol": 可选，不传则自动分配（circle/triangle/diamond/rect等）
    }
  ],
  
  "echartsConfig": {                      // 图表配置（可选，使用LJ质控图配置项）
    "xAxisType": "date",                 // X轴显示方式：'date'-日期 | 'batch'-批次号
    "showSplitLine": false,              // 显示实时分割线（深绿色竖线，默认false）
    "showLine": true,                    // 显示折线（默认true）
    "showSymbol": true,                  // 显示数据点符号（默认true）
    "showPoints": true,                  // 显示质控点-包括叉叉标记（默认true，false时隐藏status=0的×）
    "connectNulls": false,               // 连接空数据点（默认false）
    "showVerticalLine": false,           // 质控竖线-从点到X轴的垂直连线（默认false）
    "verticalLineColor": "#cccccc",      // 质控竖线颜色（浅灰色，非必传）
    "hiddenTopLine": false,              // 是否隐藏封顶线（默认false，true时极限最高值线成为封顶线）
    "warningColor": "#FF9933",           // 警告线颜色（±2SD，橙色，非必传）
    "outOfControlColor": "#E53935",      // 失控线颜色（±3SD，红色，非必传）
    "splitLineColor": "#2E7D32",         // 实时分割线颜色（深绿色，非必传）
    // 质控点标签显示配置（参考LJ质控图）
    "showDate": false,                   // 质控点显示--质控日期（默认false）
    "showStatus": false,                 // 质控点显示--质控状态（默认false）
    "showResult": true,                  // 质控点显示--质控结果（默认true）
    "showOperator": false,               // 质控点显示--操作者（默认false）
    "padZero": false                     // 质控数据精度不够是否补0（默认false）
    // ⚠️ 注意：
    // - Z图固定使用折线，不使用平滑曲线（始终为直线连接）
    // - 所有 markLines 参考线为实线
    // - X轴标签自动倾斜45度（防止重叠）
    // - limitUp 和 limitDown 在顶层，不在 echartsConfig 中
  }
}

📋 字段详细说明：

  limitUp/limitDown  极限值配置（在顶层，不在 echartsConfig 中）：
             ├─ limitUp: 极限最高值（超出此值的数据会被截断显示在此线上）
             └─ limitDown: 极限最低值（低于此值的数据会被截断显示在此线上）

  yAxisData  Y轴数据配置（对象数组）：
             ├─ label: Y轴标签文本（如 "-3SD", "靶值"）
             ├─ value: Y轴数值（正整数，例如 2-8）
             ├─ color: 标签颜色（可选）
             └─ hidden: 是否隐藏该刻度标签（可选，默认 false）
             
  markLines  水平参考线配置（所有参考线为实线）：
             ├─ label: 参考线标签（如 "+3SD", "靶值"）
             ├─ value: 参考线 Y 值（对应 yAxisData 的 value）
             ├─ color: 参考线颜色
             └─ hidden: 是否隐藏该参考线（可选，默认 false）
  
  xAxisData  X轴数据数组（从后端传入）：
             └─ 所有系列共享的X轴数据，格式：["2025-01-01 08:30:15", "2025-01-01 09:10:20", ...]
  
  series     折线数据数组：
             ├─ name: 质控物名称
             ├─ normalData: 正常点数据（三元素数组格式）
             │   └─ 格式：[xIndex, yValue, dataObject]
             │       ├─ xIndex: X轴索引位置（0-based，对应 xAxisData 数组索引）
             │       ├─ yValue: Y轴数值（必填，例如 2-8 范围）
             │       └─ dataObject: 数据详情对象
             │           ├─ dataId: 唯一标识（推荐格式：日期_批次）
             │           ├─ value: Y轴数值（与第二个参数一致）
             │           ├─ date: 日期时间（xAxisType='date'时显示）
             │           ├─ batch: 批次号（xAxisType='batch'时显示）
             │           ├─ qcStatus: 质控状态（"0"=在控，"1"=警告，"2"=失控）
             │           ├─ operator: 操作者（可选，showOperator=true时显示）
             │           ├─ qcStatusName: 质控状态名称（可选，showStatus=true时显示）
             │           ├─ measuredValue: 实际测量值（可选，showResult=true时显示）
             │           ├─ remark: 备注（可选，tooltip 中显示）
             │           └─ showSplitLine: 是否显示实时分割线（可选）
             ├─ excludedData: 不正常点数据（三元素数组格式，同 normalData）
             ├─ color: 折线颜色（可选）
             └─ symbol: 标记符号（可选，不传则自动分配）
                 ├─ 自动分配顺序：circle → triangle → diamond → rect → roundRect → pin → arrow
                 └─ 也可手动指定：circle/triangle/diamond/rect等
  
  echartsConfig 图表配置（可选，使用LJ质控图配置项）：
             ├─ xAxisType: X轴显示方式（'date'-日期 | 'batch'-批次号，默认date）
             ├─ showSplitLine: 显示实时分割线（深绿色竖线，默认false）
             ├─ showLine: 显示折线（默认true）
             ├─ showSymbol: 显示数据点符号（默认true）
             ├─ showPoints: 显示质控点（包括×标记，默认true，false时隐藏status=0的点）
             ├─ connectNulls: 连接空数据点（默认false）
             ├─ showVerticalLine: 质控竖线-从点到X轴的垂直连线（默认false）
             ├─ verticalLineColor: 质控竖线颜色（浅灰色#cccccc，非必传）
             ├─ hiddenTopLine: 是否隐藏封顶线（默认false，true时极限最高值线成为封顶线）
             ├─ warningColor: 警告线颜色（±2SD，橙色#FF9933，非必传）
             ├─ outOfControlColor: 失控线颜色（±3SD，红色#E53935，非必传）
             ├─ splitLineColor: 实时分割线颜色（深绿色#2E7D32，非必传）
             ├─ showDate: 质控点标签显示日期（默认false）
             ├─ showStatus: 质控点标签显示状态（默认false）
             ├─ showResult: 质控点标签显示结果（默认true）
             ├─ showOperator: 质控点标签显示操作者（默认false）
             └─ padZero: 数据精度不够是否补0（默认false）
             
             ⚠️ 注意：
             - Z图固定使用折线，不使用平滑曲线
             - 所有 markLines 参考线为实线
             - X轴标签自动倾斜45度（防止数据多时重叠）
             - limitUp 和 limitDown 在顶层，不在 echartsConfig 中

⚠️ 重要说明：

  • **新数据结构（normalData 和 excludedData）**：
    - normalData：正常点数据，使用三元素数组 [xIndex, yValue, dataObject]
    - excludedData：不正常点数据，使用三元素数组 [xIndex, yValue, dataObject]
    - xIndex：对应 xAxisData 数组索引位置（0-based）
    - yValue：Y轴数值（必须与 dataObject.value 一致）
    - dataObject：包含完整的数据详情（dataId, date, batch, qcStatus, operator等）
    - qcStatus：质控状态（"0"=在控，"1"=警告，"2"=失控）
  
  • **Y轴数值说明**：
    - Y轴使用正整数（例如 2-8），不是负数
    - "-3SD" 中的 "-" 只是标签文字，不表示负值
    - 数据点的 value 值应在 Y轴范围内（例如 2-8）
    - 靶值位于中间位置（例如 Y=5）
    - X轴在底部（Y=0，-3SD 下方）
  
  • **极限值截断功能**：
    - 配置 limitUp 和 limitDown 后，超出极限值的数据点会被截断显示在极限值线上
    - Tooltip 会显示原始值和截断后的显示位置
    - 极限值线为深灰色 (#666666)
    - hiddenTopLine=false 时：limitUp 为虚线，limitDown 为虚线
    - hiddenTopLine=true 时：limitUp 为实线（成为封顶线），limitDown 为虚线
  
  • **封顶线说明**：
    - 封顶线组件自动添加在最大值上方，无需传入
    - hiddenTopLine=true 时隐藏封顶线，此时极限最高值线成为封顶线

📊 图表特性：

  • ✅ 双Y轴显示（左右对称）
  • ✅ Y轴刻度由外部数据指定（yAxisData）
  • ✅ 水平参考线通过 markLines 显示（所有为实线）
  • ✅ 封顶线自动添加在最大值上方
  • ✅ 支持极限值截断显示（limitUp/limitDown）
  • ✅ 支持不正常点标记（status=0 显示红色×）
  • ✅ 支持质控点标签显示（日期、状态、结果、操作者）
  • ✅ X轴标签自动倾斜45度（防止重叠）
  • ✅ 支持多质控物同时显示
  • ✅ 不同标记符号区分质控物（自动分配）
  • ✅ 自动不连接空值数据点
  • ✅ 响应式更新，props变化自动重绘
  • ✅ Tooltip显示详细信息（日期、操作者、批号、状态、备注）
  • ✅ 所有参考线为实线（不同于 LJ图）
  • ✅ 固定使用折线连接（不支持平滑曲线）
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
  // ⚠️ 注意：limitUp 和 limitDown 在顶层，不在 echartsConfig 中
  limitUp: 9,                        // 极限最高值
  limitDown: 1,                      // 极限最低值
  
  // X轴数据（从后端传入，所有系列共享）
  xAxisData: [
    '2025-01-01 08:30:15',
    '2025-01-01 09:10:20',
    '2025-01-01 10:15:30',
    '2025-01-01 11:20:40',
    '2025-01-01 13:42:30',
    '2025-01-01 14:30:52',
    '2025-01-02 08:30:15',
    '2025-01-02 15:20:40',
    '2025-01-02 16:10:25',
    '2025-01-03 08:15:30',
    '2025-01-03 09:25:40',
    '2025-01-03 10:30:50'
  ],
  
  // Y轴数据配置
  yAxisData: [
    { label: '-3SD', value: 2, color: '#ff0000', hidden: false },
    { label: '-2SD', value: 3, color: '#ff9900' },
    { label: '-1SD', value: 4, color: '#666666', hidden: false },
    { label: '靶值', value: 5, color: '#00cc00' },
    { label: '+1SD', value: 6, color: '#666666', hidden: false },
    { label: '+2SD', value: 7, color: '#ff9900' },
    { label: '+3SD', value: 8, color: '#ff0000' }
  ],
  
  // 水平参考线配置（所有为实线）
  markLines: [
    { label: '+3SD', value: 8, color: '#ff0000', hidden: false },
    { label: '+2SD', value: 7, color: '#ff9900' },
    { label: '+1SD', value: 6, color: '#999999', hidden: false },
    { label: '靶值', value: 5, color: '#00cc00' },
    { label: '-1SD', value: 4, color: '#999999', hidden: false },
    { label: '-2SD', value: 3, color: '#ff9900' },
    { label: '-3SD', value: 2, color: '#ff0000', hidden: false }
  ],
  
  // 折线数据（新结构：normalData 和 excludedData）
  series: [
    {
      name: '质控物1',
      // normalData - 正常点数据（三元素数组）
      normalData: [
        [0, 4.0, { 
          dataId: '2025-01-01_1-1',
          value: 4.0,
          date: '2025-01-01 08:30:15',
          batch: '1-1',
          qcStatus: '0',                // "0"=在控
          operator: '张三',
          qcStatusName: '在控',
          measuredValue: 22.45
        }],
        [2, 4.3, { 
          dataId: '2025-01-01_3-3',
          value: 4.3,
          date: '2025-01-01 10:15:30',
          batch: '1-3',
          qcStatus: '0',
          operator: '王五',
          qcStatusName: '在控',
          measuredValue: 23.12
        }],
        [3, 3.9, { 
          dataId: '2025-01-01_4-4',
          value: 3.9,
          date: '2025-01-01 11:20:40',
          batch: '1-4',
          qcStatus: '0',
          operator: '赵六',
          qcStatusName: '在控',
          measuredValue: 21.88
        }]
      ],
      // excludedData - 不正常点数据（三元素数组）
      excludedData: [
        [1, 7.2, { 
          dataId: '2025-01-01_2-2',
          value: 7.2,
          date: '2025-01-01 09:10:20',
          batch: '1-2',
          qcStatus: '1',                // "1"=警告
          operator: '李四',
          qcStatusName: '警告',
          measuredValue: 32.80,
          showSplitLine: true           // 显示实时分割线
        }],
        [4, 2.8, { 
          dataId: '2025-01-01_5-5',
          value: 2.8,
          date: '2025-01-01 13:42:30',
          batch: '1-5',
          qcStatus: '2',                // "2"=失控
          operator: '蓝洋',
          qcStatusName: '失控',
          measuredValue: 18.20
        }]
      ],
      color: '#333333'
      // symbol: 自动分配为 'circle'
    }
  ],
  
  // 图表配置（可选，使用LJ质控图配置项）
  echartsConfig: {
    xAxisType: 'date',                // X轴显示方式：'date'-日期 | 'batch'-批次号
    showSplitLine: false,             // 显示实时分割线（默认false）
    showLine: true,                   // 显示折线（默认true）
    showSymbol: true,                 // 显示数据点符号（默认true）
    showPoints: true,                 // 显示质控点-包括×标记（默认true，false时隐藏）
    connectNulls: false,              // 连接空数据点（默认false）
    showVerticalLine: false,          // 质控竖线（默认false）
    verticalLineColor: '#cccccc',     // 质控竖线颜色（浅灰色）
    hiddenTopLine: false,             // 是否隐藏封顶线（默认false）
    warningColor: '#FF9933',          // 警告线颜色（±2SD，橙色）
    outOfControlColor: '#E53935',     // 失控线颜色（±3SD，红色）
    splitLineColor: '#2E7D32',        // 实时分割线颜色（深绿色）
    // 质控点标签显示配置
    showDate: false,                  // 标签显示日期（默认false）
    showStatus: false,                // 标签显示状态（默认false）
    showResult: true,                 // 标签显示结果（默认true）
    showOperator: false,              // 标签显示操作者（默认false）
    padZero: false                    // 数据精度不够是否补0（默认false）
    // 注意：Z图固定使用折线，不使用平滑曲线
    // 注意：所有 markLines 参考线为实线
    // 注意：X轴标签自动倾斜45度
  }
})
<\/script>

// 注意事项
1. ⚠️ 父容器必须设置明确的高度（如 height: 600px）
2. ⚠️ limitUp 和 limitDown 在 chartData 顶层，不在 echartsConfig 中
3. ⚠️ xAxisData 必须从后端传入，所有系列共享
4. ⚠️ 使用新数据结构：normalData 和 excludedData 分开传递
5. ⚠️ normalData 和 excludedData 使用三元素数组格式：[xIndex, yValue, dataObject]
6. ⚠️ xIndex 必须对应 xAxisData 数组索引（0-based）
7. ⚠️ qcStatus 字段为字符串类型："0"=在控，"1"=警告，"2"=失控
8. ⚠️ qcStatusName 字段为字符串类型："在控"/"警告"/"失控"
9. Y轴使用正整数值（例如 2-8），不使用负数
10. "-3SD" 只是标签文字，实际 Y 值是正数（例如 2）
11. 数据点的 value 值应在 Y轴范围内（例如 2-8）
12. 靶值位于中间位置（例如 Y=5）
13. 封顶线自动生成，无需传入
14. symbol（标记符号）自动分配，无需后端返回：
    - 第1个质控物：circle（圆形）
    - 第2个质控物：triangle（三角形）
    - 第3个质控物：diamond（菱形）
    - 第4个质控物：rect（矩形）
    - 后续循环分配...
15. echartsConfig 可选，不传则使用默认配置
15. xAxisType 配置：'date'-显示日期 | 'batch'-显示批次号（默认date）
16. Z图固定使用折线（不使用平滑曲线），配置项与LJ质控图一致
17. 所有 markLines 参考线为实线（不同于 LJ图）
18. X轴标签自动倾斜45度（防止数据多时重叠）
19. 质控竖线：从数据点垂直连接到X轴底部，颜色可自定义（默认浅灰色 #cccccc）
20. showPoints=false 时会隐藏 status=0 的不正常点（包括×标记和垂直线）
21. 质控点标签配置（showDate、showStatus、showResult、showOperator、padZero）
22. 极限值截断：超出 limitUp/limitDown 的数据会被截断显示在极限值线上
23. hiddenTopLine=true 时，极限最高值线成为封顶线（实线）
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

.header-actions {
  display: flex;
  gap: 10px;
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
