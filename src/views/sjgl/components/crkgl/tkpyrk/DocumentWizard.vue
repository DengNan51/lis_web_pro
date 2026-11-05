<script setup>
import { computed, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ElMessage } from "element-plus";
import { getEnabledWarehouseList } from "@/api/server/sjgl/reagentBaseData";
import { getInOrderProductOptions, getLossOutProductOptions, createInOrder, createLossOut } from "@/api/server/sjgl/reagentAdjustment";

const props = defineProps({
  title: { type: String, required: true },
  direction: { type: String, default: "入库" },
  types: { type: Array, required: true },
  reasons: { type: Array, default: () => [] }
});
const emit = defineEmits(["submit"]);
const visible = ref(false);
const form = ref({});
const warehouses = ref([]);
const products = ref([]);
const details = ref([]);
const productIndex = ref();
const saving = ref(false);
const loading = ref(false);
const productRequestId = ref(0);
let detailId = 0;
// 两类单据使用接口各自定义的类型字段。
const typeField = computed(() => props.direction == "出库" ? "outType" : "inType");
// 确认区域随商品明细实时汇总。
const totalQuantity = computed(() => details.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0));
// 金额按全部商品行合计并保留两位小数。
const totalAmount = computed(() => details.value.reduce((sum, item) => sum + Number(item.amount || 0), 0).toFixed(2));

// 搜索只更新候选项，不清除已经添加的明细。
const loadProducts = async (keyword = "") => {
  const requestId = ++productRequestId.value;
  products.value = [];
  productIndex.value = undefined;
  loading.value = false;
  if (!form.value[typeField.value] || !form.value.warehouseId) return;
  loading.value = true;
  try {
    const res = await (props.direction == "出库" ? getLossOutProductOptions : getInOrderProductOptions)({ [typeField.value]: form.value[typeField.value], keyword, ...(props.direction == "出库" ? { warehouseId: form.value.warehouseId } : {}) });
    if (requestId == productRequestId.value && res.code == 200) products.value = res.data;
  } finally {
    if (requestId == productRequestId.value) loading.value = false;
  }
};

// 类型或仓库变化后清空明细，避免提交其他仓库的库存。
const changeInfo = () => {
  details.value = [];
  const warehouse = warehouses.value.find((item) => item.id == form.value.warehouseId);
  form.value.keeperName = warehouse ? warehouse.managerName : "";
  loadProducts();
};
// 顶部仅展示类型和仓库，库管员由仓库负责人带出。
const infoConfig = computed(() => [
  { type: "select", prop: typeField.value, label: `${props.direction}类型`, span: 12, labelPosition: "right", options: props.types, events: { change: changeInfo } },
  { type: "select", prop: "warehouseId", label: `${props.direction}仓库`, span: 12, labelPosition: "right", options: warehouses.value.map((item) => ({ label: item.warehouseName, value: item.id })), events: { change: changeInfo } }
]);

// 每次添加保留独立的商品批次和库存上限。
const addDetail = () => {
  const product = products.value[productIndex.value];
  if (!product) {
    ElMessage.warning("请选择商品批次");
    return;
  }
  details.value.push({ ...product, localId: ++detailId, availableQuantity: product.quantity, quantity: undefined, amount: 0, reason: "" });
  productIndex.value = undefined;
};
// 删除草稿行后汇总自动更新。
const removeDetail = (index) => { details.value.splice(index, 1); };

// 每次打开清空草稿并重新加载启用的仓库。
const open = async () => {
  productRequestId.value++;
  form.value = { [typeField.value]: "", warehouseId: undefined, keeperName: "" };
  details.value = [];
  products.value = [];
  productIndex.value = undefined;
  detailId = 0;
  visible.value = true;
  loading.value = true;
  try {
    const res = await getEnabledWarehouseList();
    if (res.code == 200) warehouses.value = res.data;
  } finally {
    loading.value = false;
  }
};

// 一张单据一次提交所有明细，同一库存的重复行按合计数量校验。
const submit = async () => {
  if (saving.value || loading.value) return;
  if (!form.value[typeField.value] || !form.value.warehouseId) {
    ElMessage.warning("请选择类型和仓库");
    return;
  }
  if (!details.value.length) {
    ElMessage.warning("请至少添加一行商品");
    return;
  }
  const index = details.value.findIndex((item) => (props.direction == "入库" && (!item.batchNo || !item.batchNo.trim() || !item.expiryDate)) || !item.quantity || item.quantity < 1 || !Number.isFinite(item.amount) || item.amount < 0 || (props.direction == "出库" && (!item.reason || details.value.filter((row) => row.stockId == item.stockId).reduce((sum, row) => sum + Number(row.quantity || 0), 0) > item.availableQuantity)));
  if (index >= 0) {
    ElMessage.warning(`请检查第 ${index + 1} 行批号、效期、数量和金额，出库须填写原因且合计数量不能超过库存`);
    return;
  }
  saving.value = true;
  try {
    const res = await (props.direction == "出库" ? createLossOut : createInOrder)({
      ...form.value,
      details: details.value.map((item) => props.direction == "出库" ? { stockId: item.stockId, quantity: item.quantity, reason: item.reason, amount: item.amount } : { productId: item.productId, batchNo: item.batchNo.trim(), expiryDate: item.expiryDate, quantity: item.quantity, unit: item.unit, amount: item.amount })
    });
    if (res.code != 200) return;
    ElMessage.success("单据提交成功");
    visible.value = false;
    emit("submit");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="title" width="1200px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div v-loading="loading" class="max-h-[60vh] overflow-auto">
      <div class="section-title"><span>1</span>{{ direction }}信息</div>
      <CustomForm :form-data="form" :form-config="infoConfig" :gutter="24" />
      <div class="section-title"><span>2</span>商品明细</div>
      <div class="flex gap-[12px] mb-[20px]">
        <el-select v-model="productIndex" filterable remote :remote-method="loadProducts" :loading="loading" placeholder="商品名称/简称" class="flex-1" :disabled="!form[typeField] || !form.warehouseId || saving">
          <el-option v-for="(item, index) in products" :key="index" :label="`${item.productName}（${item.batchNo}）`" :value="index" />
        </el-select>
        <el-button type="primary" :disabled="loading || saving" @click="addDetail">添加商品</el-button>
      </div>
      <el-table :data="details" row-key="localId" border max-height="360px">
        <el-table-column type="index" label="行" width="50" />
        <el-table-column prop="productName" label="商品明细" min-width="200" show-overflow-tooltip />
        <el-table-column label="批号" min-width="140"><template #default="{ row }"><el-input v-if="direction == '入库'" v-model="row.batchNo" maxlength="100" /><span v-else>{{ row.batchNo }}</span></template></el-table-column>
        <el-table-column label="效期" width="160"><template #default="{ row }"><el-date-picker v-if="direction == '入库'" v-model="row.expiryDate" type="date" value-format="YYYY-MM-DD" class="!w-full" /><span v-else>{{ row.expiryDate }}</span></template></el-table-column>
        <el-table-column label="数量" width="130"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :precision="0" :max="direction == '出库' ? row.availableQuantity : undefined" controls-position="right" class="!w-full" /></template></el-table-column>
        <el-table-column v-if="direction == '出库'" label="原因" width="130"><template #default="{ row }"><el-select v-model="row.reason" placeholder="请选择"><el-option v-for="item in reasons" :key="item" :label="item" :value="item" /></el-select></template></el-table-column>
        <el-table-column label="金额" width="130"><template #default="{ row }"><el-input-number v-model="row.amount" :min="0" :precision="2" :controls="false" class="!w-full" /></template></el-table-column>
        <el-table-column label="操作" width="70" fixed="right"><template #default="{ $index }"><el-button link type="danger" @click="removeDetail($index)">删除</el-button></template></el-table-column>
      </el-table>
      <div class="section-title mt-[24px]"><span>3</span>确认信息</div>
      <el-descriptions :column="3" class="confirmation-info">
        <el-descriptions-item :label="`${direction}单号`">提交后生成</el-descriptions-item>
        <el-descriptions-item :label="`${direction}类型`">{{ types.find(item => item.value == form[typeField])?.label }}</el-descriptions-item>
        <el-descriptions-item :label="`${direction}仓库`">{{ warehouses.find(item => item.id == form.warehouseId)?.warehouseName }}</el-descriptions-item>
        <el-descriptions-item label="库管员">{{ form.keeperName }}</el-descriptions-item>
        <el-descriptions-item label="总数量">{{ totalQuantity }}</el-descriptions-item>
        <el-descriptions-item label="总金额">{{ totalAmount }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="saving" :disabled="loading" @click="submit">提交</el-button>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.section-title { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; font-size: 16px; font-weight: bold; }
.section-title span { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; color: white; background: #50adea; }
.confirmation-info { padding: 16px; background: #f2f2f2; }
.confirmation-info :deep(.el-descriptions__body) { background: transparent; }
</style>
