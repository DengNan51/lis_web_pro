<script setup>
import { ref } from "vue";
import { ArrowLeft, ArrowRight, CaretBottom } from "@element-plus/icons-vue";

const pageSize = ref(20);
const currentPage = ref(52);

// 库存预警明细静态数据，用于还原原型图中的表格结构。
const warningRows = ref([
  { bloodName: "辐照悬浮去白细胞红细胞", unit: "U", abo: "AB型", rhd: "阳性", inventory: "2", warningValue: "2", reminderValue: "10" },
  { bloodName: "去白细胞悬浮红细胞", unit: "U", abo: "A型", rhd: "阳性", inventory: "2", warningValue: "2", reminderValue: "10" },
  { bloodName: "滤白解冻红细胞", unit: "U", abo: "B型", rhd: "阳性", inventory: "2", warningValue: "2", reminderValue: "10" },
  { bloodName: "洗涤红细胞", unit: "U", abo: "O型", rhd: "阳性", inventory: "2", warningValue: "2", reminderValue: "10" },
  { bloodName: "冰冻解冻去甘油红细胞", unit: "U", abo: "O型", rhd: "阴性", inventory: "2", warningValue: "2", reminderValue: "10" },
  { bloodName: "解冻红细胞", unit: "U", abo: "O型", rhd: "阴性", inventory: "2", warningValue: "2", reminderValue: "10" }
]);

const handleExport = () => {
  return true;
};
</script>

<template>
  <div class="inventory-warning-detail">
    <div class="toolbar">
      <el-button class="export-button" @click="handleExport">导出</el-button>
    </div>

    <div class="table-wrap">
      <el-table :data="warningRows" border class="warning-table" height="100%">
        <el-table-column type="index" label="序号" width="68" />
        <el-table-column prop="bloodName" label="血液品种" min-width="250" />
        <el-table-column prop="unit" label="单位" min-width="88" />
        <el-table-column prop="abo" label="ABO血型" min-width="180" />
        <el-table-column prop="rhd" label="RhD血型" min-width="180">
          <template #default="{ row }">
            <span :class="{ 'warning-text': row.rhd == '阴性' }">{{ row.rhd }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="inventory" label="库存量" min-width="250" />
        <el-table-column prop="warningValue" label="预警值" min-width="154" />
        <el-table-column prop="reminderValue" label="提醒值" min-width="154" />
      </el-table>
    </div>

    <div class="bottom-bar">
      <span>共 658 项数据</span>
      <div class="pagination-area">
        <el-select v-model="pageSize" class="page-size-select" :suffix-icon="CaretBottom">
          <el-option label="20条/页" :value="20" />
        </el-select>
        <el-button text :icon="ArrowLeft" aria-label="上一页" />
        <button class="page-number">1</button>
        <span class="page-ellipsis">...</span>
        <button class="page-number">50</button>
        <button class="page-number">51</button>
        <button class="page-number page-number-current">52</button>
        <button class="page-number page-number-outline">53</button>
        <button class="page-number">54</button>
        <span class="page-ellipsis">...</span>
        <button class="page-number">90</button>
        <el-button text :icon="ArrowRight" aria-label="下一页" />
        <span class="jump-label">跳至</span>
        <el-input class="jump-input" />
        <span class="page-total">/20页</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.inventory-warning-detail {
  display: flex;
  height: 100%;
  min-width: 0;
  flex-direction: column;
  padding: 10px 12px 14px;
  overflow: hidden;
  color: #1f2937;
  background: #fff;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 13px;
}

.toolbar {
  display: flex;
  height: 32px;
  flex-shrink: 0;
  align-items: flex-start;
}

.toolbar :deep(.el-button) {
  margin-left: 0;
}

.export-button {
  height: 28px;
  padding: 0 14px;
  color: #1268dd;
  border-color: #8ab7f2;
  border-radius: 3px;
}

.table-wrap {
  min-height: 0;
  flex: 1;
  margin-top: 8px;
  overflow: hidden;
}

.warning-table {
  width: 100%;
  color: #263445;
  font-size: 12px;
}

.warning-table :deep(.el-table__inner-wrapper::before) {
  background: #e5e7eb;
}

.warning-table :deep(th.el-table__cell) {
  height: 32px;
  padding: 0;
  color: #334155;
  background: #f2f5f9;
  font-weight: 600;
}

.warning-table :deep(td.el-table__cell) {
  height: 32px;
  padding: 0;
}

.warning-table :deep(.cell) {
  padding: 0 8px;
  line-height: 20px;
  white-space: nowrap;
}

.warning-text {
  color: #ff6b6b;
}

.bottom-bar {
  display: flex;
  height: 44px;
  flex-shrink: 0;
  align-items: flex-end;
  justify-content: space-between;
  color: #6b7280;
  font-size: 12px;
}

.pagination-area {
  display: flex;
  align-items: center;
  gap: 6px;
}

.page-size-select {
  width: 74px;
}

.page-size-select :deep(.el-select__wrapper) {
  min-height: 28px;
  box-shadow: 0 0 0 1px #e5e7eb inset;
}

.pagination-area :deep(.el-button) {
  min-width: 24px;
  height: 28px;
  padding: 0;
  color: #6b7280;
}

.page-number {
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid #e5e7eb;
  border-radius: 3px;
  color: #4b5563;
  background: #fff;
  cursor: pointer;
}

.page-number-current {
  border-color: #1268dd;
  color: #fff;
  background: #1268dd;
}

.page-number-outline {
  border-color: #1268dd;
  color: #1268dd;
}

.page-ellipsis {
  padding: 0 2px;
  color: #9ca3af;
}

.jump-label {
  margin-left: 8px;
}

.jump-input {
  width: 52px;
}

.jump-input :deep(.el-input__wrapper) {
  min-height: 28px;
  box-shadow: 0 0 0 1px #e5e7eb inset;
}

.page-total {
  height: 28px;
  padding: 6px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 3px;
  background: #f7f8fa;
}
</style>
