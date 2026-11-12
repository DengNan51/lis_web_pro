<script setup>
defineProps({ name: { type: String, required: true } });
// 同一网格与线宽绘制业务图标，颜色继承所在模块。
const paths = {
  items: 'M5 3h5M6 3v12a3 3 0 0 0 6 0V3M5 8h7M15 3h5M16 3v12a2 2 0 0 0 4 0V3M16 8h4',
  packages: 'm12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5',
  tasks: 'M9 5H6a2 2 0 0 0-2 2v13h16V7a2 2 0 0 0-2-2h-3M9 3h6v4H9V3ZM8 12l1 1 2-2M13 12h3M8 17l1 1 2-2M13 17h3',
  entry: 'M4 4h16v16H4V4ZM4 9h16M9 9v11M14 9v11M4 14h16',
  analysis: 'M4 3v17h17M7 15l4-5 4 3 5-8M16 5h4v4',
  equipment: 'M8 3h8v9H8V3ZM11 6h2M5 16h14v5H5v-5ZM12 12v4M8 19h1M12 19h4',
  total: 'M5 4h14v16H5V4ZM9 8h6M9 12h6M9 16h4',
  running: 'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9ZM12 7v5l3 2',
  passed: 'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9ZM8 12l3 3 5-6',
  failed: 'M12 3a9 9 0 1 1-9 9 9 9 0 0 1 9-9ZM9 9l6 6M15 9l-6 6',
  arrow: 'M4 12h15M14 7l5 5-5 5',
  edit: 'M13 5H5v15h15v-8M10 14l1-4L18 3l3 3-7 7-4 1ZM16 5l3 3',
  plus: 'M12 5v14M5 12h14',
  search: 'M10 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM15 15l6 6',
  delete: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7M14 10v7',
  settings: 'M4 6h16M4 12h16M4 18h16M8 3v6M16 9v6M10 15v6'
};
</script>

<template>
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path :d="paths[name]" /></svg>
</template>

<style scoped>
.heading-icon { display: inline-block; width: 24px; height: 24px; margin-right: 10px; vertical-align: middle; color: var(--el-color-primary); flex-shrink: 0; }
.action-icon { display: inline-block; width: 16px; height: 16px; margin-right: 5px; vertical-align: middle; flex-shrink: 0; }
.result-icon { width: 42px; height: 42px; flex-shrink: 0; }
</style>
