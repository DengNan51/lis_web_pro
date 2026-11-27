<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { getRequisitionDetail, previewRequisitionIssue, issueRequisition } from "@/api/server/sjgl/reagentRequisition";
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
  const [res, preview] = await Promise.all([getRequisitionDetail(row.id), previewRequisitionIssue(row.id)]);
  if (version != openVersion) {
    return;
  }
  const estimated = res.data.items || [];
  const actual = preview.data || [];
  const totals = (items) => {
    const result = {};
    items.forEach((item) => {
      const key = `${item.stockId}:${item.instrumentId || ""}`;
      result[key] = (result[key] || 0) + Number(item.quantity);
    });
    return Object.entries(result).sort(([a], [b]) => a.localeCompare(b));
  };
  if (JSON.stringify(totals(estimated)) !== JSON.stringify(totals(actual))) {
    ElMessage.warning("库存已变化，请确认本次出库批次和数量");
  }
  activeRow.value = { ...res.data, printTemplateId: row.printTemplateId, items: actual };
  visible.value = true;
};
// 确认出库成功后，把单据 ID 和列表返回的模板 ID 交给打印流程。
const submit = async () => {
  if (saving.value) {
    return;
  }
  // 固定本次出库对象，网络请求完成后不再读取可变的当前行。
  const requisitionId = activeRow.value.id;
  saving.value = true;
  try {
    await issueRequisition(requisitionId, {
      items: activeRow.value.items.map(({ stockId, instrumentId, quantity }) => ({ stockId, instrumentId, quantity }))
    });
    visible.value = false;
    emit("success", { id: requisitionId, printTemplateId: activeRow.value.printTemplateId });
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
      <el-table-column show-overflow-tooltip prop="productName" label="商品" />
      <el-table-column show-overflow-tooltip prop="batchNo" label="批号" />
      <el-table-column show-overflow-tooltip prop="warehouseName" label="出库库房" />
      <el-table-column show-overflow-tooltip prop="instrumentName" label="使用仪器" />
      <el-table-column show-overflow-tooltip label="数量"><template #default="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template></el-table-column>
      <el-table-column show-overflow-tooltip prop="expiryDate" label="效期" />
      <!-- 待出库单尚无出库日期，不使用当前日期代填。 -->
      <el-table-column show-overflow-tooltip label="出库日期"><template #default>{{ activeRow.outboundTime }}</template></el-table-column>
    </el-table>
    <template #footer>
      <el-button :disabled="saving" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="saving" :disabled="activeRow.status != '2'" @click="submit">确认出库并打印</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
/* 固定描述列布局，长文本省略，避免撑宽弹窗或挤压标签。 */
.requisition-summary :deep(.el-descriptions__table) { table-layout: fixed; }
.requisition-summary :deep(.el-descriptions__label) { white-space: nowrap; }
.summary-value { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
</style>
