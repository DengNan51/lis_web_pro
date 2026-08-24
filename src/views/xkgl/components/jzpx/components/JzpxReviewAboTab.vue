<script setup>
import { ref } from "vue";
const receiveCode = ref("");
const isReviewEditing = ref(false);
const resultOptions = ref(["A型", "B型", "AB型", "O型", "阳性", "阴性", "无凝集无溶血", "匹配"]);

const reviewRows = ref([
  { id: 1, itemName: "ABO血型鉴定", shortName: "ABO", result: "", resultTime: "", remark: "" },
  { id: 2, itemName: "ABO血型鉴定", shortName: "ABO", result: "", resultTime: "", remark: "" },
  { id: 3, itemName: "ABO血型鉴定", shortName: "ABO", result: "", resultTime: "", remark: "" }
]);

// 复检结果默认只读，点击编辑后才进入编辑状态。
const handleReviewEdit = () => {
  isReviewEditing.value = true;
};

// 保存后退出编辑状态。
const handleReviewSave = () => {
  isReviewEditing.value = false;
};
</script>

<template>
  <div class="detail-content">
    <section class="review-section">
      <div class="section-toolbar">
        <div class="toolbar-actions flex gap-2">
          <el-button size="small" type="primary" @click="handleReviewEdit">编辑</el-button>
          <el-button size="small" type="primary" :disabled="!isReviewEditing" @click="handleReviewSave">保存</el-button>
        </div>
        <div class="toolbar-right">
          <el-input v-model="receiveCode" size="small" class="toolbar-input" placeholder="请输入/扫描条码号" clearable />
          <el-button size="small" type="primary">样本接收</el-button>
          <el-button size="small" class="reject-button">拒收</el-button>
        </div>
      </div>

      <div class="table-wrapper">
        <el-table :data="reviewRows" size="small" border height="100%">
          <el-table-column type="index" label="序号" width="84" align="center" />
          <el-table-column prop="itemName" label="项目名称" min-width="260" />
          <el-table-column prop="shortName" label="简称" min-width="100" />
          <el-table-column label="结果" min-width="220">
            <template #default="{ row }">
              <el-select v-if="isReviewEditing" v-model="row.result" size="small" placeholder="请选择">
                <el-option v-for="item in resultOptions" :key="item" :label="item" :value="item" />
              </el-select>
              <span v-else>{{ row.result }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="resultTime" label="结果时间" min-width="180" />
          <el-table-column label="备注" min-width="180">
            <template #default="{ row }">
              <el-input v-if="isReviewEditing" v-model="row.remark" size="small" placeholder="" />
              <span v-else>{{ row.remark }}</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.detail-content {
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
}

.review-section {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  //border: 1px solid #e7e7e7;
  border-radius: 0;
  background: #fff;
}

.section-toolbar,
.toolbar-right {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
}

.section-toolbar {
  flex-shrink: 0;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e7e7e7;
}

.toolbar-right {
  justify-content: flex-end;
  gap: 8px;
  flex-wrap: wrap;
}

.toolbar-input {
  width: 254px;
}

.table-wrapper {
  min-height: 0;
  flex: 1;
  overflow: hidden;
}

.reject-button {
  color: #d54941;
  border-color: #d54941;
  background: #fff;
}

.toolbar-actions :deep(.el-button),
.toolbar-right :deep(.el-button) {
  height: 32px;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
}

.toolbar-actions :deep(.el-button--primary),
.toolbar-right :deep(.el-button--primary) {
  background: #3562ec;
  border-color: #3562ec;
}

.toolbar-actions :deep(.el-button--primary.is-disabled) {
  color: rgba(255, 255, 255, 0.9);
  background: #9fb5f7;
  border-color: #9fb5f7;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper) {
  min-height: 32px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #e7e7e7 inset;
}

.review-section :deep(.el-table) {
  color: #303133;
  font-size: 14px;
}

.review-section :deep(.el-table th.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  background: #f5f5f5;
  color: #303133;
  font-weight: 500;
  text-align: left;
}

.review-section :deep(.el-table td.el-table__cell) {
  height: 40px;
  padding: 0 12px;
}

.review-section :deep(.el-table--border::before),
.review-section :deep(.el-table__inner-wrapper::before) {
  background: #e7e7e7;
}

.review-section :deep(.el-table td.el-table__cell),
.review-section :deep(.el-table th.el-table__cell.is-leaf) {
  border-right: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
}

.review-section :deep(.el-input__inner),
.review-section :deep(.el-select__selected-item) {
  font-size: 14px;
}
</style>
