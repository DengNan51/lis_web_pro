<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  antiScreenCharge,
  antiScreenChargeRevoke,
  getCrossMatchingRechckResultList,
  saveCrossMatchingRechckResult
} from "@/api/server/xkgl/bloodCrossMatching";
import { useDicts } from "@/hooks/useDicts";
import JzpxSampleDialog from "./JzpxSampleDialog.vue";

const props = defineProps({
  applyDetail: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["sample-updated"]);
const receiveCode = ref("");
const sampleDialogRef = ref();
const isReviewEditing = ref(false);
const tableRef = ref();
const reviewRows = ref([]);
const originalReviewRows = ref([]);
const { dicts } = useDicts(["blood_anti_rbc_antibody_result"]);
const reviewColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 260 },
  { prop: "nameShort", label: "简称", minWidth: 100 },
  { prop: "result", label: "结果", minWidth: 220 },
  { prop: "resultTime", label: "结果时间", minWidth: 180 },
  { prop: "remark", label: "备注", minWidth: 180 }
];

// 提供给 ShowTable 的复检结果查询接口。
const getListApi = async () => {
  const res = await getCrossMatchingRechckResultList({ pageNum: 1, pageSize: 9999, bloodApplyId: props.applyDetail.id });
  reviewRows.value = res.data;
  return res;
};

// 当前申请单变化后刷新复检结果表格。
const refreshTable = () => {
  isReviewEditing.value = false;
  originalReviewRows.value = [];
  sampleDialogRef.value?.close?.();
  receiveCode.value = "";
  if (!props.applyDetail.id) {
    reviewRows.value = [];
    return;
  }
  return tableRef.value?.getList?.();
};

watch(() => props.applyDetail.id, refreshTable);

onMounted(refreshTable);

// 复检结果默认只读，点击编辑后才进入编辑状态。
const handleReviewEdit = () => {
  originalReviewRows.value = JSON.parse(JSON.stringify(reviewRows.value));
  isReviewEditing.value = true;
};

// 取消复检结果编辑，恢复进入编辑状态前的数据。
const handleReviewCancel = () => {
  // 表格内部与 reviewRows 共用行对象，原地恢复可同步更新表格显示。
  reviewRows.value.forEach((row, index) => Object.assign(row, originalReviewRows.value[index]));
  isReviewEditing.value = false;
};

// 根据结果编码匹配复检结果显示名称。
const getResultLabel = (row) => {
  const resultPhrase = getResultOptions(row);
  return resultPhrase.find((item) => item.code == row.result)?.name;
};

// 抗体筛查结果使用血库字典，其余复检项目使用接口返回的结果选项。
const antibodyResultOptions = computed(() =>
  dicts.value.blood_anti_rbc_antibody_result.map((item) => ({ id: item.value, code: item.value, name: item.name }))
);

// 根据项目名称选择结果选项。
const getResultOptions = (row) => {
  if (row.itemName == "红细胞抗体筛查" || row.itemCode == "6692") return antibodyResultOptions.value;
  return Array.isArray(row.resultPhrase) ? row.resultPhrase : [];
};

// 获取抗筛复检行，计费状态只由该行的 isCharged 决定。
const antiScreenRow = computed(() => reviewRows.value.find((row) => row.itemName == "红细胞抗体筛查" || row.itemCode == "6692"));
const isAntiScreenCharged = computed(() => antiScreenRow.value?.isCharged == 1);
const isAntiScreenUncharged = computed(() => antiScreenRow.value?.isCharged == 0);

// 计抗筛费成功后重新查询复检结果，使用接口返回的 isCharged 更新按钮状态。
const handleAntiScreenCharge = async () => {
  if (isReviewEditing.value || !isAntiScreenUncharged.value) return;
  await antiScreenCharge({ bloodApplyId: props.applyDetail.id });
  await refreshTable();
  ElMessage.success("计抗筛费成功");
};

// 撤销计费需要确认，成功后重新查询复检结果状态。
const handleAntiScreenChargeRevoke = async () => {
  if (isReviewEditing.value || !isAntiScreenCharged.value) return;
  const confirmed = await ElMessageBox.confirm("确认撤销抗筛计费吗？", "撤销计费确认", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).catch(() => false);
  if (confirmed == false || isReviewEditing.value || !isAntiScreenCharged.value) return;

  await antiScreenChargeRevoke({ bloodApplyId: props.applyDetail.id });
  await refreshTable();
  ElMessage.success("撤销计费成功");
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
  await refreshTable();
};

// 设置接收条码并打开样本接收弹窗，由弹窗组件查询样本信息。
const handleRelSample = () => {
  if (!props.applyDetail.id) return;
  const barCode = receiveCode.value.trim();
  if (!barCode) {
    ElMessage.warning("请输入条码号");
    return;
  }
  sampleDialogRef.value?.open({ mode: "receive", bloodApplyId: props.applyDetail.id, barCode });
};

// 设置当前样本条码并打开样本信息弹窗，由弹窗组件查询样本信息。
const handleSampleInfo = () => {
  if (!props.applyDetail.id || !props.applyDetail.barCode || props.applyDetail.relSampleStatus == "0") return;
  sampleDialogRef.value?.open({ mode: "info", bloodApplyId: props.applyDetail.id, barCode: props.applyDetail.barCode });
};

// 接收成功后清空输入框并刷新父页面数据。
const handleSampleReceived = () => {
  receiveCode.value = "";
  emits("sample-updated");
};

// 拒收成功后刷新父页面数据。
const handleSampleUpdated = () => {
  emits("sample-updated");
};

</script>

<template>
  <div class="detail-content">
    <section class="review-section">
      <div class="section-toolbar">
        <div class="toolbar-actions flex gap-2">
          <el-button v-if="!isReviewEditing" size="small" type="primary" @click="handleReviewEdit">编辑</el-button>
          <el-button v-else size="small" type="primary" @click="handleReviewCancel">取消</el-button>
          <el-button size="small" type="primary" :disabled="!isReviewEditing" @click="handleReviewSave">保存</el-button>
          <!-- 接口暂不支持抗筛计费，先注释计费及撤销入口。
          <el-button size="small" type="primary" plain :disabled="isReviewEditing || !isAntiScreenUncharged" @click="handleAntiScreenCharge">计抗筛费</el-button>
          <el-button size="small" type="danger" plain :disabled="isReviewEditing || !isAntiScreenCharged" @click="handleAntiScreenChargeRevoke">撤销计费</el-button>
          -->
        </div>
        <div class="toolbar-right">
          <span v-if="!props.applyDetail.barCode" class="sample-warning">当前患者输血申请单未关联样本,请先接收样本</span>
          <el-input v-model="receiveCode" size="small" class="toolbar-input" placeholder="请输入/扫描条码号" clearable @keyup.enter="handleRelSample" />
          <el-button size="small" type="primary" :disabled="!props.applyDetail.id" @click="handleRelSample">样本接收</el-button>
          <el-button size="small" type="primary" plain :disabled="!props.applyDetail.id || !props.applyDetail.barCode || props.applyDetail.relSampleStatus == '0'" @click="handleSampleInfo">样本信息</el-button>
        </div>
      </div>

      <div class="table-wrapper">
        <ShowTable ref="tableRef" :columns="reviewColumns" :get-list-api="getListApi" :pagination-is-show="false" :index-type="true" :border="true">
          <template #result="{ row }">
            <el-select v-if="isReviewEditing" v-model="row.result" size="small" placeholder="请选择">
              <el-option v-for="item in getResultOptions(row)" :key="item.id" :label="item.name" :value="item.code" />
            </el-select>
            <span v-else>{{ getResultLabel(row) }}</span>
          </template>
          <template #remark="{ row }">
            <el-input v-if="isReviewEditing" v-model="row.remark" size="small" placeholder="" maxlength="500" show-word-limit />
            <span v-else>{{ row.remark }}</span>
          </template>
        </ShowTable>
      </div>
    </section>

    <JzpxSampleDialog
      ref="sampleDialogRef"
      @sample-received="handleSampleReceived"
      @sample-updated="handleSampleUpdated"
    />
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

.toolbar-actions :deep(.el-button),
.toolbar-right :deep(.el-button) {
  height: 32px;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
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
