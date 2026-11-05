<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { getEnabledProductList, getEnabledWarehouseList, registerStockIn } from "@/api/server/sjgl/reagentBaseData";

const props = defineProps({ typeOptions: { type: Array, required: true } });
const emit = defineEmits(["saved"]);
const visible = ref(false);
const loading = ref(false);
const saving = ref(false);
const productId = ref();
const productLoading = ref(false);
const productRequestId = ref(0);
const infoRef = ref();
const form = ref({});
const details = ref([]);
const warehouses = ref([]);
const products = ref([]);
const warehouseNameOverflow = ref(false);
let detailId = 0;

// 仓库下拉继续使用不涉及入库单结构的基础查询。
const warehouseOptions = computed(() => warehouses.value.map((item) => ({ label: item.warehouseName, value: item.id })));
// 确认页展示的汇总，服务端保存时按明细重新计算。
const totalQuantity = computed(() => details.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0));
// 金额按全部商品行合计并保留两位小数。
const totalAmount = computed(() => details.value.reduce((sum, item) => sum + Number(item.amount || 0), 0).toFixed(2));

// 入库信息沿用已有字段；每行条码策略在商品明细中选择。
const infoConfig = computed(() => [
  { type: "select", prop: "inType", label: "入库类型", span: 12, labelPosition: "right", options: props.typeOptions, attrs: { placeholder: "请选择入库类型" } },
  { type: "select", prop: "warehouseId", label: "入库仓库", span: 12, labelPosition: "right", options: warehouseOptions.value, attrs: { placeholder: "请选择入库仓库", filterable: true }, events: { change: changeWarehouse } }
]);
const infoRules = {
  inType: [{ required: true, message: "请选择入库类型", trigger: "change" }],
  warehouseId: [{ required: true, message: "请选择入库仓库", trigger: "change" }]
};

// 切换仓库时带出对应负责人。
const changeWarehouse = (value) => {
  const warehouse = warehouses.value.find((item) => item.id == value);
  form.value.keeperName = warehouse ? warehouse.managerName : "";
};

// 添加独立商品行，同一商品允许填写不同批号。
const addDetail = () => {
  if (!productId.value) {
    ElMessage.warning("请选择商品");
    return;
  }
  const product = products.value.find((item) => item.id == productId.value);
  details.value.push({ localId: ++detailId, productId: product.id, productName: product.productName, packageUnit: product.packageUnit, batchNo: "", expiryDate: "", quantity: undefined, amount: 0, barcodeStrategy: "1" });
  productId.value = undefined;
};

// 通过接口搜索名称和简称，避免仅能选择首批返回的商品。
const loadProducts = async (keyword = "") => {
  const requestId = ++productRequestId.value;
  productId.value = undefined;
  productLoading.value = true;
  try {
    const res = await getEnabledProductList(keyword);
    if (requestId == productRequestId.value && res.code == 200) products.value = res.data;
  } finally {
    if (requestId == productRequestId.value) productLoading.value = false;
  }
};

// 删除当前草稿行。
const removeDetail = (index) => {
  details.value.splice(index, 1);
};

// 每次打开清空草稿，加载启用的仓库和商品。
const open = async () => {
  form.value = { inType: "", warehouseId: undefined, keeperName: "" };
  details.value = [];
  detailId = 0;
  productId.value = undefined;
  visible.value = true;
  loading.value = true;
  try {
    const [warehouseRes] = await Promise.all([getEnabledWarehouseList(), loadProducts()]);
    warehouses.value = warehouseRes.data;
  } finally {
    loading.value = false;
  }
};

// 同屏提交前校验入库信息和全部商品行。
const submit = async () => {
  if (saving.value || loading.value) return;
  const valid = await infoRef.value.validate().catch(() => false);
  if (!valid) return;
  if (!details.value.length) {
    ElMessage.warning("请至少添加一行商品");
    return;
  }
  const index = details.value.findIndex((item) => !item.productId || !item.batchNo.trim() || !item.expiryDate || !item.quantity || item.quantity < 1 || !Number.isFinite(item.amount) || item.amount < 0);
  if (index >= 0) {
    ElMessage.warning(`请完整填写第 ${index + 1} 行商品、批号、效期、数量和金额`);
    return;
  }
  saving.value = true;
  try {
    const res = await registerStockIn({
      ...form.value,
      details: details.value.map((item) => ({ productId: item.productId, batchNo: item.batchNo.trim(), expiryDate: item.expiryDate, quantity: item.quantity, amount: item.amount, barcodeStrategy: item.barcodeStrategy }))
    });
    ElMessage.success(`登记成功，入库单号：${res.data}`);
    visible.value = false;
    emit("saved");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="手工登记入库" width="1200px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div v-loading="loading" class="min-h-[250px] max-h-[60vh] overflow-auto">
      <div class="section-title"><span>1</span>入库信息</div>
      <CustomForm ref="infoRef" :form-data="form" :form-config="infoConfig" :form-rules="infoRules" :gutter="24" />
      <div>
        <div class="section-title"><span>2</span>商品明细</div>
        <div class="flex gap-[12px] mb-[20px]">
          <el-select v-model="productId" filterable remote :remote-method="loadProducts" :loading="productLoading" placeholder="商品名称/简称" class="flex-1" :disabled="loading || saving">
            <el-option v-for="item in products" :key="item.id" :label="item.productName" :value="item.id" />
          </el-select>
          <el-button type="primary" :disabled="loading || productLoading || saving" @click="addDetail">添加商品</el-button>
        </div>
        <el-table :data="details" row-key="localId" border max-height="420px">
          <el-table-column type="index" label="行" width="50" />
          <el-table-column prop="productName" label="商品明细" min-width="230" show-overflow-tooltip />
          <el-table-column label="批号" min-width="140"><template #default="{ row }"><el-input v-model="row.batchNo" placeholder="请输入批号" maxlength="100" /></template></el-table-column>
          <el-table-column label="效期" width="160"><template #default="{ row }"><el-date-picker v-model="row.expiryDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择效期" class="!w-full" /></template></el-table-column>
          <el-table-column label="数量" width="110"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :precision="0" :controls="false" class="!w-full" /></template></el-table-column>
          <el-table-column label="条码策略" width="140"><template #default="{ row }"><el-select v-model="row.barcodeStrategy"><el-option label="批条码" value="1" /><el-option label="盒条码" value="2" /></el-select></template></el-table-column>
          <el-table-column label="金额" width="130"><template #default="{ row }"><el-input-number v-model="row.amount" :min="0" :precision="2" :controls="false" class="!w-full" /></template></el-table-column>
          <el-table-column label="操作" width="70" fixed="right"><template #default="{ $index }"><el-button link type="danger" @click="removeDetail($index)">删除</el-button></template></el-table-column>
        </el-table>
      </div>
      <div>
        <div class="section-title mt-[24px]"><span>3</span>确认信息</div>
        <el-descriptions :column="3" class="confirmation-info">
          <el-descriptions-item label="入库单号">提交后生成</el-descriptions-item>
          <el-descriptions-item label="入库类型">{{ typeOptions.find(item => item.value == form.inType)?.label }}</el-descriptions-item>
          <el-descriptions-item label="入库仓库">
            <!-- 名称占满单元格，仅实际溢出时显示完整名称提示。 -->
            <el-tooltip :disabled="!warehouseNameOverflow" :content="warehouseOptions.find(item => item.value == form.warehouseId)?.label" placement="top" :popper-style="{ maxWidth: '400px', overflowWrap: 'anywhere' }">
              <span class="block w-0 min-w-full truncate" @mouseenter="warehouseNameOverflow = $event.currentTarget.scrollWidth > $event.currentTarget.clientWidth">{{ warehouseOptions.find(item => item.value == form.warehouseId)?.label }}</span>
            </el-tooltip>
          </el-descriptions-item>
          <el-descriptions-item label="库管员">{{ form.keeperName }}</el-descriptions-item>
          <el-descriptions-item label="总数量">{{ totalQuantity }}</el-descriptions-item>
          <el-descriptions-item label="总金额">{{ totalAmount }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="saving" :disabled="loading" @click="submit">提交并生成标签</el-button>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.section-title { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; font-size: 16px; font-weight: bold; }
.section-title span { display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 50%; color: white; background: #50adea; }
.confirmation-info { padding: 16px; background: #f2f2f2; --el-descriptions-item-bordered-label-background: transparent; }
.confirmation-info :deep(.el-descriptions__body) { background: transparent; }
</style>
