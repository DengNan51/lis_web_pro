<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { getRequisitionDetail, issueRequisition } from "@/api/server/sjgl/reagentRequisition";
const emit = defineEmits(["success"]);
const visible = ref(false);
const saving = ref(false);
const activeRow = ref({});
let openVersion = 0;
// 查询最新单据详情，忽略先前点击尚未返回的请求。
const open = async (row) => {
  if (saving.value) {
    ElMessage.warning("正在确认出库，请稍候");
    return;
  }
  const version = ++openVersion;
  const res = await getRequisitionDetail(row.id);
  if (version != openVersion) {
    return;
  }
  activeRow.value = res.data;
  visible.value = true;
};
// 确认出库成功后关闭弹窗并通知列表刷新；打印后续单独接入。
const submit = async () => {
  if (saving.value) {
    return;
  }
  // 固定本次出库对象，网络请求完成后不再读取可变的当前行。
  const requisitionId = activeRow.value.id;
  saving.value = true;
  try {
    await issueRequisition(requisitionId);
    visible.value = false;
    emit("success");
    ElMessage.success("出库成功");
  } finally {
    saving.value = false;
  }
};
defineExpose({ open });
</script>
<template>
  <el-dialog
    v-model="visible"
    :title="`领用单确认出库 ${activeRow.orderNo}`"
    width="900px"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="!saving"
    :show-close="!saving"
  >
    <el-descriptions class="requisition-summary" :column="2" :label-width="90" border>
      <el-descriptions-item label="申领单号"><el-tooltip :content="String(activeRow.orderNo ?? '')" :disabled="!activeRow.orderNo" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.orderNo }}</span></el-tooltip></el-descriptions-item>
      <el-descriptions-item label="申领人"><el-tooltip :content="String(activeRow.applyUserName ?? '')" :disabled="!activeRow.applyUserName" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.applyUserName }}</span></el-tooltip></el-descriptions-item>
      <el-descriptions-item label="审批人"><el-tooltip :content="String(activeRow.reviewUserName ?? '')" :disabled="!activeRow.reviewUserName" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.reviewUserName }}</span></el-tooltip></el-descriptions-item>
      <el-descriptions-item label="用途"><el-tooltip :content="String(activeRow.purpose ?? '')" :disabled="!activeRow.purpose" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.purpose }}</span></el-tooltip></el-descriptions-item>
      <el-descriptions-item label="目标仪器"><el-tooltip :content="String(activeRow.instrumentNameSummary ?? '')" :disabled="!activeRow.instrumentNameSummary" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.instrumentNameSummary }}</span></el-tooltip></el-descriptions-item>
    </el-descriptions>
    <el-table :data="activeRow.items" border>
      <el-table-column prop="productName" label="商品" />
      <el-table-column prop="batchNo" label="批号" />
      <el-table-column label="数量"><template #default="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template></el-table-column>
      <el-table-column prop="expiryDate" label="效期" />
      <!-- 待出库单尚无出库日期，不使用当前日期代填。 -->
      <el-table-column label="出库日期"><template #default>{{ activeRow.outboundTime }}</template></el-table-column>
    </el-table>
    <template #footer>
      <el-button :disabled="saving" @click="visible = false">取消</el-button>
      <el-button disabled>打印</el-button>
      <el-button type="primary" :loading="saving" :disabled="activeRow.status != '2'" @click="submit">确认出库</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
/* 固定描述列布局，长文本省略，避免撑宽弹窗或挤压标签。 */
.requisition-summary :deep(.el-descriptions__table) { table-layout: fixed; }
.requisition-summary :deep(.el-descriptions__label) { white-space: nowrap; }
.summary-value { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
</style>
