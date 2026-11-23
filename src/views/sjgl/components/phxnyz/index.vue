<script setup>
import { ref } from "vue";
import VerificationHome from "./VerificationHome.vue";
import ItemPackages from "./ItemPackages.vue";
import VerificationItems from "./VerificationItems.vue";
import VerificationTasks from "./VerificationTasks.vue";
import DataEntry from "./DataEntry.vue";
import VerificationAnalysis from "./VerificationAnalysis.vue";
import Equipment from "./Equipment.vue";

const activeTab = ref("home");
const tabs = [
  { name: "home", label: "首页" },
  { name: "items", label: "比对项目管理" },
  { name: "packages", label: "组合套餐" },
  { name: "tasks", label: "验证任务" },
  { name: "entry", label: "数据录入" },
  { name: "analysis", label: "分析验证" },
  { name: "equipment", label: "设备管理" }
];
// 数据录入与分析验证共用当前选中的任务，从任务列表点“录入/分析”时带入。
const currentTaskId = ref(null);
// 首页入口与顶部页签共用同一切换状态。
const switchTab = (name, taskId) => {
  if (taskId) currentTaskId.value = taskId;
  activeTab.value = name;
};
</script>

<template>
  <section class="verification-page">
    <header class="verification-header">批号性能验证</header>
    <el-tabs v-model="activeTab" class="verification-tabs">
      <el-tab-pane v-for="tab in tabs" :key="tab.name" :name="tab.name" :label="tab.label" />
    </el-tabs>
    <main class="verification-content">
      <VerificationHome v-if="activeTab == 'home'" @navigate="switchTab" />
      <VerificationItems v-else-if="activeTab == 'items'" />
      <ItemPackages v-else-if="activeTab == 'packages'" />
      <VerificationTasks v-else-if="activeTab == 'tasks'" @navigate="switchTab" />
      <DataEntry v-else-if="activeTab == 'entry'" v-model:task-id="currentTaskId" @navigate="switchTab" />
      <VerificationAnalysis v-else-if="activeTab == 'analysis'" v-model:task-id="currentTaskId" />
      <Equipment v-else-if="activeTab == 'equipment'" />
    </main>
  </section>
</template>

<style scoped lang="scss">
.verification-page { height: 100%; display: flex; flex-direction: column; color: #303133; background: #fff; }
.verification-header { height: 49px; padding: 8px 16px; box-sizing: border-box; display: flex; align-items: center; border-bottom: 1px solid #e5e6eb; font-size: 14px; font-weight: bold; flex-shrink: 0; }
.verification-tabs { padding: 0 16px; flex-shrink: 0; }
.verification-tabs :deep(.el-tabs__header) { margin-bottom: 0; }
.verification-tabs :deep(.el-tabs__content) { display: none; }
.verification-content { flex: 1; min-height: 0; overflow: auto; padding: 16px; }
/* 表格填满页面剩余空间，筛选、统计和分页保持自身高度。 */
.verification-content :deep(.verification-table-page) { height: 100%; min-height: 0; display: flex; flex-direction: column; }
.verification-content :deep(.verification-table-page > *) { flex-shrink: 0; }
.verification-content :deep(.verification-table-page > .el-table) { flex: 1; min-height: 0; }
/* 弹窗传送到 body 后仍使用统一的表格伸展布局。 */
:global(.verification-table-dialog) { height: 80vh; margin-top: 10vh; display: flex; flex-direction: column; }
:global(.verification-table-dialog > .el-dialog__header), :global(.verification-table-dialog > .el-dialog__footer) { flex-shrink: 0; }
:global(.verification-table-dialog > .el-dialog__body) { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow: auto; }
:global(.verification-table-dialog > .el-dialog__body > *) { flex-shrink: 0; }
:global(.verification-table-dialog > .el-dialog__body > .el-table) { flex: 1; min-height: 0; }
.verification-content :deep(.section-title) { margin: 0 0 16px; font-size: 14px; font-weight: bold; }
.verification-content :deep(.summary-grid) { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 16px; margin-bottom: 20px; }
.verification-content :deep(.summary-card) { padding: 18px 20px; border: 1px solid #e5e6eb; border-left: 3px solid var(--el-color-primary); border-radius: 4px; background: #fff; }
.verification-content :deep(.summary-card strong) { display: block; margin-top: 10px; font-size: 26px; font-weight: 500; }
.verification-content :deep(.muted) { color: #909399; font-size: 12px; }
.verification-content :deep(.toolbar) { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 16px; }
.verification-content :deep(.success) { color: #67c23a; }
.verification-content :deep(.danger) { color: #f56c6c; }
.verification-content :deep(.el-table th.el-table__cell) { background: #f5f7fa; }
/* 所有页签沿用同一套卡片、信息区和表格视觉规范。 */
.verification-content :deep(.summary-card) { position: relative; overflow: hidden; border-left-width: 1px; border-radius: 6px; background: linear-gradient(120deg, #fff, #f7f9ff); font-size: 13px; color: #606266; }
.verification-content :deep(.summary-card strong) { color: #303133; font-weight: 600; font-variant-numeric: tabular-nums; }
.verification-content :deep(.summary-card .success) { color: #58a56c; }
.verification-content :deep(.summary-card .danger) { color: #df6770; }
.verification-content :deep(.summary-card > .card-icon) { position: absolute; right: 20px; top: 50%; transform: translateY(-50%); width: 30px; height: 30px; color: var(--el-color-primary); opacity: .65; }
.verification-content :deep(.section-title) { line-height: 24px; }
.verification-content :deep(.section-title > .muted) { margin-left: 8px; font-weight: normal; }
.verification-content :deep(.metadata), .verification-content :deep(.task-info) { padding: 20px; background: #f8faff; border: 1px solid #e3e9f5; border-radius: 6px; line-height: 22px; }
.verification-content :deep(.indicator-grid) { padding: 20px; border: 1px solid #e9edf4; border-radius: 6px; background: #f8faff; font-size: 13px; }
.verification-content :deep(.indicator-grid strong) { margin-top: 12px; font-size: 24px; font-weight: 600; font-variant-numeric: tabular-nums; }
.verification-content :deep(.el-collapse) { border-top: 0; }
.verification-content :deep(.el-collapse-item) { margin-bottom: 16px; border: 1px solid #e5e6eb; border-radius: 6px; overflow: hidden; }
.verification-content :deep(.el-collapse-item__header) { padding: 0 20px; background: #fafbfe; border-bottom-color: #ebeef5; }
.verification-content :deep(.el-collapse-item__wrap) { border-bottom: 0; }
.verification-content :deep(.el-collapse-item__content) { padding: 0 20px 20px; }
.verification-content :deep(.chart-panel) { background: #fff; border-radius: 6px; }
.verification-content :deep(.el-table) { --el-table-header-text-color: #606266; --el-table-border-color: #e9edf3; border-radius: 4px; }
.verification-content :deep(.el-table th.el-table__cell) { background: #f6f8fc; font-weight: 500; }
.verification-content :deep(.el-table .el-table__cell) { padding: 12px 0; }
@media (max-width: 1100px) {
  .verification-content :deep(.task-info), .verification-content :deep(.indicator-grid) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
</style>
