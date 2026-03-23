# Bar_echarts 柱状图组件

## 📊 简介

质控状态统计柱状图组件，尺寸固定为 **500px × 500px**，所有样式和配置都在组件内部统一管理。

## 🎯 使用方法

```vue
<template>
  <Bar_echarts
    :title="chartData.title"
    :x-axis-data="chartData.xAxisData"
    :series="chartData.series"
  />
</template>

<script setup>
import { ref } from 'vue'
import Bar_echarts from './Bar_echarts.vue'

const chartData = ref({
  title: '质控状态统计',
  xAxisData: ['仪器一', '仪器二', '仪器三', '仪器四'],
  series: [
    { name: '在控', data: [120, 150, 180, 200] },
    { name: '失控', data: [5, 3, 2, 1] },
    { name: '警告', data: [10, 8, 6, 4] }
  ]
})
</script>
```

## 📦 数据格式

### Props

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| title | String | ❌ | "质控状态统计" | 图表标题 |
| xAxisData | Array | ✅ | [] | X轴数据 |
| series | Array | ✅ | [] | 系列数据 |

### 数据结构

```javascript
{
  title: "质控状态统计",
  xAxisData: ["仪器一", "仪器二", "仪器三"],
  series: [
    { name: "在控", data: [120, 150, 180] },
    { name: "失控", data: [5, 3, 2] },
    { name: "警告", data: [10, 8, 6] }
  ]
}
```

**注意**：每个 `series.data` 的长度必须等于 `xAxisData.length`

## 🎨 修改样式

所有样式配置都在 `Bar_echarts.vue` 组件内的 `option` 对象中，需要修改时直接编辑源码：

```javascript
// 修改颜色方案
color: ["#67C23A", "#F56C6C", "#E6A23C", "#909399", "#C0C4CC"]

// 修改柱子宽度
barMaxWidth: 40

// 修改图表尺寸
.bar-echarts-container {
  width: 500px;
  height: 500px;
}

// 显示数据标签
label: { show: true }
```

## 📊 图表特性

- ✅ 多系列数据对比
- ✅ 自动计算Y轴范围
- ✅ 智能Tooltip（显示总计）
- ✅ 图例可点击切换
- ✅ X轴标签自适应旋转

## 📁 文件说明

- `Bar_echarts.vue` - 核心组件（在这里修改所有配置）
- `mockData.js` - 测试数据
- `index.vue` - 演示页面
