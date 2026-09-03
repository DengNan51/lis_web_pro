<script setup>
import { ref, watch } from "vue";
import { ElMessage } from "element-plus";
import {
  getCrossMatchingRechckResultList,
  refuseCrossMatchingSample,
  relCrossMatchingSample,
  saveCrossMatchingRechckResult
} from "@/api/server/xkgl/bloodCrossMatching";

const props = defineProps({
  applyDetail: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["sample-updated"]);
const receiveCode = ref("");
const isReviewEditing = ref(false);
const reviewRows = ref([]);
const originalReviewRows = ref([]);
const loading = ref(false);

// 查询当前申请单的复检结果。
const loadReviewRows = async () => {
  isReviewEditing.value = false;
  originalReviewRows.value = [];
  if (!props.applyDetail.id) {
    reviewRows.value = [];
    return;
  }

  loading.value = true;
  try {
    const res = await getCrossMatchingRechckResultList({ pageNum: 1, pageSize: 9999, bloodApplyId: props.applyDetail.id });
    reviewRows.value = res.data;
  } finally {
    loading.value = false;
  }
};

watch(() => props.applyDetail.id, loadReviewRows, { immediate: true });

// 复检结果默认只读，点击编辑后才进入编辑状态。
const handleReviewEdit = () => {
  originalReviewRows.value = JSON.parse(JSON.stringify(reviewRows.value));
  isReviewEditing.value = true;
};

// 取消复检结果编辑，恢复进入编辑状态前的数据。
const handleReviewCancel = () => {
  reviewRows.value = JSON.parse(JSON.stringify(originalReviewRows.value));
  isReviewEditing.value = false;
};

// 根据结果编码匹配复检结果显示名称。
const getResultLabel = (row) => {
  const resultPhrase = Array.isArray(row.resultPhrase) ? row.resultPhrase : [];
  return resultPhrase.find((item) => item.code == row.result)?.name;
};

// 保存后退出编辑状态。
const handleReviewSave = async () => {
  await saveCrossMatchingRechckResult(
    reviewRows.value.map((item) => ({
      id: item.id,
      bloodApplyId: item.bloodApplyId,
      itemId: item.itemId,
      result: item.result,
      resultTime: item.resultTime,
      remark: item.remark
    }))
  );
  isReviewEditing.value = false;
  originalReviewRows.value = [];
  ElMessage.success("保存成功");
  await loadReviewRows();
};

// 接受当前申请单样本。
const handleRelSample = async () => {
  if (!receiveCode.value) {
    ElMessage.warning("请输入条码号");
    return;
  }
  await relCrossMatchingSample({ bloodApplyId: props.applyDetail.id, barCode: receiveCode.value });
  ElMessage.success("样本接收成功");
  emits("sample-updated");
};

// 拒收当前申请单样本。
const handleRefuseSample = async () => {
  if (!receiveCode.value) {
    ElMessage.warning("请输入条码号");
    return;
  }
  await refuseCrossMatchingSample({ bloodApplyId: props.applyDetail.id, barCode: receiveCode.value });
  ElMessage.success("样本拒收成功");
  emits("sample-updated");
};
</script>

<template>
  <div class="detail-content">
    <section v-loading="loading" class="review-section">
      <div class="section-toolbar">
        <div class="toolbar-actions flex gap-2">
          <el-button v-if="!isReviewEditing" size="small" type="primary" @click="handleReviewEdit">编辑</el-button>
          <el-button v-else size="small" type="primary" @click="handleReviewCancel">取消</el-button>
          <el-button size="small" type="primary" :disabled="!isReviewEditing" @click="handleReviewSave">保存</el-button>
        </div>
        <div class="toolbar-right">
          <span v-if="!props.applyDetail.barCode" class="sample-warning">当前患者输血申请单未关联样本,请先接收样本</span>
          <el-input v-model="receiveCode" size="small" class="toolbar-input" placeholder="请输入/扫描条码号" clearable @keyup.enter="handleRelSample" />
          <el-button size="small" type="primary" :disabled="!props.applyDetail.id" @click="handleRelSample">样本接收</el-button>
          <el-button size="small" class="reject-button" :disabled="!props.applyDetail.id" @click="handleRefuseSample">拒收</el-button>
        </div>
      </div>

      <div class="table-wrapper">
        <el-table :data="reviewRows" size="small" border height="100%">
          <el-table-column type="index" label="序号" width="84" align="center" />
          <el-table-column prop="itemName" label="项目名称" min-width="260" />
          <el-table-column prop="nameShort" label="简称" min-width="100" />
          <el-table-column label="结果" min-width="220">
            <template #default="{ row }">
              <el-select v-if="isReviewEditing" v-model="row.result" size="small" placeholder="请选择">
                <el-option v-for="item in row.resultPhrase" :key="item.id" :label="item.name" :value="item.code" />
              </el-select>
              <span v-else>{{ getResultLabel(row) }}</span>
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

.sample-warning {
  color: #d54941;
  font-size: 14px;
  line-height: 22px;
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
