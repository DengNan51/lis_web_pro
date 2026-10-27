<script setup>
defineProps({ title: { type: String, required: true }, subtitle: { type: String, default: "" } });
</script>

<template>
  <section class="inventory-page">
    <header class="page-header">
      <div><h2>{{ title }}</h2><p v-if="subtitle">{{ subtitle }}</p></div>
      <div class="header-actions"><slot name="actions" /></div>
    </header>
    <slot name="summary" />
    <div v-if="$slots.filters" class="filter-panel"><slot name="filters" /></div>
    <div class="page-content"><slot /></div>
    <slot name="footer" />
    <slot name="dialogs" />
  </section>
</template>

<style scoped lang="scss">
.inventory-page { height: 100%; display: flex; flex-direction: column; gap: 12px; padding: 16px; background: #fff; color: #303133; overflow: hidden; }
.page-header { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-shrink: 0; }
.page-header h2 { margin: 0; font-size: 18px; font-weight: 600; }
.page-header p { margin: 6px 0 0; font-size: 12px; color: #909399; }
.header-actions { display: flex; align-items: center; gap: 12px; }
.filter-panel { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 12px 20px; padding: 14px 16px; border: 1px solid #e5e6eb; border-radius: 6px; flex-shrink: 0; }
.filter-panel :deep(.filter-item) { display: flex; flex-direction: column; gap: 8px; font-size: 13px; }
.filter-panel :deep(.el-select) { width: 150px; }
.filter-panel :deep(.keyword-input) { width: 235px; }
.page-content { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 12px; overflow: auto; }
.inventory-page :deep(.section-title) { font-size: 14px; font-weight: 600; margin: 0; }
.inventory-page :deep(.table-area) { flex: 1; min-height: 220px; }
.inventory-page :deep(.summary-grid) { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; flex-shrink: 0; }
.inventory-page :deep(.summary-card) { min-height: 94px; padding: 14px 16px; border: 1px solid #e7efff; border-radius: 6px; background: #fafcff; }
.inventory-page :deep(.summary-label) { font-size: 14px; color: #606266; }
.inventory-page :deep(.summary-value) { margin-top: 14px; font-size: 24px; font-weight: 500; }
.inventory-page :deep(.muted) { color: #909399; font-size: 12px; }
.inventory-page :deep(.danger) { color: #f56c6c; }
.inventory-page :deep(.success) { color: #67c23a; }
@media (max-width: 1200px) { .inventory-page :deep(.summary-grid) { gap: 8px; } .inventory-page :deep(.summary-card) { padding: 12px; } }
</style>
