<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import Big from "big.js";
import { getEnabledWarehouseList } from "@/api/server/sjgl/reagentBaseData";
import { ledger_batch_loss_out_api, ledger_batch_loss_preview_api } from "@/api/server/sjgl/reagentInventoryLedger";

const emit = defineEmits(["submit"]);
const visible = ref(false), loading = ref(false), saving = ref(false);
const stock = ref(null), items = ref([]), outType = ref("1"), keeperName = ref("");
const quantity = computed(() => items.value.reduce((sum, item) => sum + Number(item.quantity), 0));
const warehouseQuantities = computed(() => {
  const quantities = {};
  for (const item of items.value) {
    quantities[item.warehouseId] = (quantities[item.warehouseId] || 0) + Number(item.quantity);
  }
  return quantities;
});
const amount = computed(() => {
  const priced = items.value.filter((item) => item.unitPrice != null);
  if (!priced.length) return "";
  return priced.reduce((sum, item) => sum.plus(new Big(item.unitPrice)
    .times(item.quantity).round(2, Big.roundHalfUp)), new Big(0)).toFixed(2);
});
const typeName = computed(() => outType.value == "1" ? "报损出库" : "退货出库");

const open = async (row) => {
  stock.value = { ...row };
  items.value = [];
  outType.value = "1";
  keeperName.value = "";
  visible.value = true;
  loading.value = true;
  try {
    const [options, warehouses] = await Promise.all([
      ledger_batch_loss_preview_api(row.id),
      getEnabledWarehouseList()
    ]);
    if (options.code != 200) throw new Error();
    items.value = options.data || [];
    if (!items.value.length) {
      visible.value = false;
      ElMessage.warning("该批次已无库存，无法发起报损");
      return;
    }
    if (warehouses.code != 200) throw new Error();
    const warehouseIds = new Set(Object.keys(warehouseQuantities.value));
    const affected = (warehouses.data || []).filter((item) => warehouseIds.has(String(item.id)));
    if (affected.length !== warehouseIds.size) {
      visible.value = false;
      ElMessage.warning("批次涉及未启用的仓库，请核对仓库后再发起报损");
      return;
    }
    stock.value.warehouseNames = affected.map((item) => item.warehouseName).join("、");
    stock.value.warehouseSummary = affected.map((item) =>
      `${item.warehouseName}（${warehouseQuantities.value[item.id]}${row.packageUnit || ""}）`).join("、");
    keeperName.value = [...new Set(affected.map((item) => item.managerName).filter(Boolean))].join("、");
  } catch {
    visible.value = false;
    ElMessage.error("获取批次库存失败，请刷新后重试");
  } finally {
    loading.value = false;
  }
};

const submit = async () => {
  if (loading.value || saving.value || !stock.value || !quantity.value) return;
  saving.value = true;
  try {
    const res = await ledger_batch_loss_out_api({ stockId: stock.value.id, outType: outType.value,
      quantity: quantity.value, warehouseQuantities: warehouseQuantities.value, reason: stock.value.freezeReason, amount: amount.value || null });
    if (res.code != 200) return;
    ElMessage.success(res.data ? `单据提交成功：${res.data}` : "单据提交成功");
    visible.value = false;
    emit("submit");
  } finally {
    saving.value = false;
  }
};
defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="发起报损" width="min(1200px, 92vw)" :close-on-click-modal="false" append-to-body>
    <div v-loading="loading">
      <div class="section-title"><span>1</span>出库信息</div>
      <div class="info">
        <div>出库类型 <el-select v-model="outType" class="field"><el-option label="报损出库" value="1" /><el-option label="退货出库" value="3" /></el-select></div>
        <div>出库仓库 <el-input :model-value="stock?.warehouseNames" disabled class="field" /></div>
      </div>
      <div class="section-title"><span>2</span>报损商品明细</div>
      <el-table :data="stock ? [stock] : []" border>
        <el-table-column type="index" label="行" width="60" />
        <el-table-column prop="productName" label="商品明细" min-width="180" />
        <el-table-column prop="batchNo" label="批号" min-width="140" />
        <el-table-column prop="expiryDate" label="效期" min-width="140" />
        <el-table-column label="数量" width="110"><template #default>{{ quantity }}</template></el-table-column>
        <el-table-column prop="freezeReason" label="原因" min-width="180" />
        <el-table-column label="金额" width="140"><template #default>{{ amount }}</template></el-table-column>
      </el-table>
      <div class="section-title"><span>3</span>确认信息</div>
      <el-descriptions :column="3" direction="vertical" class="confirmation">
        <el-descriptions-item label="出库单号">提交后按仓库分别生成</el-descriptions-item>
        <el-descriptions-item label="出库类型">{{ typeName }}</el-descriptions-item>
        <el-descriptions-item label="出库仓库及数量">{{ stock?.warehouseSummary }}</el-descriptions-item>
        <el-descriptions-item label="库管员">{{ keeperName }}</el-descriptions-item>
        <el-descriptions-item label="总数量">{{ quantity }}</el-descriptions-item>
        <el-descriptions-item label="总金额">{{ amount }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <template #footer><el-button :disabled="saving" @click="visible = false">取消</el-button><el-button type="primary" :loading="saving" :disabled="loading" @click="submit">提交</el-button></template>
  </el-dialog>
</template>

<style scoped>
.section-title { display: flex; align-items: center; gap: 8px; margin: 16px 0; font-weight: 600; }
.section-title span { padding: 4px 9px; color: #3664f5; background: #edf3ff; border-radius: 4px; }
.info { display: flex; gap: 32px; padding: 20px; background: #f7f9fc; }
.info > div { display: flex; align-items: center; gap: 12px; flex: 1; white-space: nowrap; }
.field { flex: 1; }
.confirmation { padding: 16px; background: #f7f9fc; }
</style>
