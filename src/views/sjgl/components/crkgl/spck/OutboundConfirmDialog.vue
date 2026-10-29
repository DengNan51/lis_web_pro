<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { printOutbound } from "./printOutbound";
import { getRequisitionDetail, issueRequisition } from "@/api/server/sjgl/reagentRequisition";
const emit = defineEmits(["success"]);
const visible = ref(false), saving = ref(false), activeRow = ref({});
let openVersion = 0;
const open = async row => {
  if (saving.value) return ElMessage.warning("正在确认出库，请稍候");
  const version = ++openVersion;
  const detail = (await getRequisitionDetail(row.id)).data;
  if (version !== openVersion) return;
  activeRow.value = detail;
  visible.value = true;
};
const submit = async () => {
  if (saving.value) return;
  // 固定本次出库对象，网络请求完成后不再读取可变的当前行。
  const requisitionId = activeRow.value.id;
  // 在用户点击事件内创建打印窗口，避免出库请求完成后被浏览器拦截。
  const target = window.open("", "_blank");
  if (!target) return ElMessage.warning("请允许弹出打印窗口后重试");
  target.document.body.textContent = "正在确认出库，请稍候…";
  saving.value = true;
  let issued = false;
  try {
    const res = await issueRequisition(requisitionId);
    issued = true;
    visible.value = false;
    emit("success");
    ElMessage.success("出库成功");
    const detail = (await getRequisitionDetail(requisitionId)).data;
    printOutbound(target, detail, res.data);
  } catch (error) {
    if (issued) {
      if (!target.closed) target.document.body.textContent = "出库已成功，打印失败。请从出库记录重新打印，勿重复出库。";
      ElMessage.warning("出库已成功，打印失败，可从出库记录重新打印");
    } else target.close();
  } finally { saving.value = false; }
};
defineExpose({ open });
</script>
<template>
  <el-dialog v-model="visible" :title="`确认出库 ${activeRow.orderNo}`" width="900px" append-to-body :close-on-click-modal="false" :close-on-press-escape="!saving" :show-close="!saving">
    <el-descriptions :column="2" border><el-descriptions-item label="申领人">{{ activeRow.applyUserName }}</el-descriptions-item><el-descriptions-item label="审批人">{{ activeRow.reviewUserName }}</el-descriptions-item><el-descriptions-item label="用途">{{ activeRow.purpose }}</el-descriptions-item></el-descriptions>
    <el-table :data="activeRow.items" border><el-table-column prop="productName" label="商品" /><el-table-column prop="batchNo" label="批号" /><el-table-column prop="quantity" label="数量" /><el-table-column prop="packageUnit" label="单位" /><el-table-column prop="expiryDate" label="有效期" /><el-table-column prop="instrumentName" label="申领仪器" /></el-table>
    <template #footer><el-button :disabled="saving" @click="visible=false">取消</el-button><el-button type="primary" :loading="saving" :disabled="activeRow.statusCode !== '2'" @click="submit">确认出库并打印</el-button></template>
  </el-dialog>
</template>
