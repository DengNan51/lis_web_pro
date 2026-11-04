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
    <el-descriptions :column="2" border>
      <el-descriptions-item label="申领单号">{{ activeRow.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="申领人">{{ activeRow.applyUserName }}</el-descriptions-item>
      <el-descriptions-item label="审批人">{{ activeRow.reviewUserName }}</el-descriptions-item>
      <el-descriptions-item label="用途">{{ activeRow.purpose }}</el-descriptions-item>
      <el-descriptions-item label="目标仪器">{{ activeRow.instrumentNameSummary }}</el-descriptions-item>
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
