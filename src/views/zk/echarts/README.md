# ECharts 图表组件库

## 📁 文件结构

```
src/views/zk/echarts/
├── index.vue                    # 汇总演示页面（主入口）
├── LJ_echarts/                  # Levey-Jennings 质控图
│   ├── LJ_echarts.vue          # 核心组件
│   ├── mockData.js             # 模拟数据
│   └── index.vue               # 演示页面
└── Bar_echarts/                 # 质控状态统计柱状图
    ├── Bar_echarts.vue         # 核心组件
    ├── mockData.js             # 模拟数据
    └── index.vue               # 演示页面
```

## 🎯 设计理念

### 职责分离
- **核心组件**（`*.vue`）：只负责图表渲染逻辑，接收props并展示
- **演示页面**（`index.vue`）：展示各种使用场景，提供完整的示例代码
- **模拟数据**（`mockData.js`）：提供多种测试场景的数据
- **汇总页面**（`echarts/index.vue`）：统一展示所有组件

### 优势
1. ✅ **组件代码简洁**：核心组件专注于功能实现
2. ✅ **演示清晰**：每个组件有独立的演示页面
3. ✅ **易于维护**：职责明确，便于修改和扩展
4. ✅ **便于测试**：mockData独立，方便测试各种场景
5. ✅ **统一入口**：汇总页面方便查看所有组件

## 📊 组件列表

### 1. Levey-Jennings 质控图
**路径**：`LJ_echarts/LJ_echarts.vue`

**功能**：
- 双Y轴质控图展示
- 动态SD参考线
- Y轴自适应
- 支持自定义规则和颜色

**适用场景**：
- 临床检验质控监控
- 仪器性能分析
- 质控失控预警

### 2. 质控状态统计柱状图
**路径**：`Bar_echarts/Bar_echarts.vue`

**功能**：
- 多系列柱状图展示
- 智能Tooltip（含总计）
- 响应式设计

**适用场景**：
- 仪器质控统计
- 失控率分析
- 月度质控报表

**配置说明**：
- 所有样式配置在组件内统一管理
- 需要修改样式时直接编辑组件源码

## 🚀 快速开始

### 访问演示页面
访问路由：`/zk/echarts`，可以看到所有组件的演示

### 使用组件

#### Levey-Jennings 质控图
```vue
<template>
  <LJ_echarts
    :qc-name="data.qcName"
    :target="data.target"
    :sd="data.sd"
    :qc-data="data.qcData"
  />
</template>

<script setup>
import LJ_echarts from '@/views/zk/echarts/LJ_echarts/LJ_echarts.vue'

const data = ref({
  qcName: '质控物1',
  target: 5.12,
  sd: 0.256,
  qcData: [
    { index: 1, value: 5.101, date: '2024-01-01' }
  ]
})
</script>
```

#### 质控状态统计柱状图
```vue
<template>
  <Bar_echarts
    :title="data.title"
    :x-axis-data="data.xAxisData"
    :series="data.series"
  />
</template>

<script setup>
import Bar_echarts from '@/views/zk/echarts/Bar_echarts/Bar_echarts.vue'

const data = ref({
  title: '质控状态统计',
  xAxisData: ['仪器一', '仪器二'],
  series: [
    { name: '在控', data: [120, 150] },
    { name: '失控', data: [5, 3] }
  ]
})
</script>

// 修改样式：直接编辑 Bar_echarts.vue 中的 option 配置
```

## 📝 开发指南

### 添加新组件
1. 在 `echarts/` 目录下创建新的组件文件夹
2. 创建核心组件文件（如 `NewChart.vue`）
3. 创建 `mockData.js` 提供测试数据
4. 创建 `index.vue` 作为演示页面
5. 在 `echarts/index.vue` 中添加新的Tab页

### 修改现有组件
1. **修改功能**：编辑核心组件文件（如 `LJ_echarts.vue`）
2. **添加场景**：在 `mockData.js` 中添加新的测试数据
3. **更新演示**：在组件的 `index.vue` 中添加新场景

### 数据格式规范
每个组件的 `mockData.js` 文件中都有详细的数据格式说明，请参考相应文件。

## 🔧 技术栈
- **Vue 3**：Composition API + Setup语法糖
- **ECharts 5**：强大的图表库
- **Element Plus**：UI组件库

## 📖 更多文档
- 访问演示页面查看详细的使用说明和API文档
- 每个组件的 `index.vue` 都包含完整的使用示例
- `mockData.js` 包含多种测试场景的数据示例

