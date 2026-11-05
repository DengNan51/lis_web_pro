<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import HttpSelect from "@/components/httpSelect/httpSelect.vue";
import { getEnabledProductList, getEnabledWarehouseList, registerStockIn } from "@/api/server/sjgl/reagentBaseData";

const props = defineProps({ typeOptions: { type: Array, required: true } });
const emit = defineEmits(["saved"]);
const visible = ref(false);
const loading = ref(false);
const saving = ref(false);
const productId = ref();
const infoRef = ref();
const form = ref({});
const details = ref([]);
const warehouses = ref([]);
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

// 已添加商品在下拉中禁用，删除明细后恢复可选。
const isProductDisabled = (product) => details.value.some((item) => item.productId == product.id);

// 选中后直接添加商品，并清空选择以便继续添加。
const addDetail = (rows) => {
  const product = rows[0];
  if (!product || isProductDisabled(product)) return;
  details.value.push({ localId: ++detailId, productId: product.id, productName: product.productName, packageUnit: product.packageUnit, batchNo: "", expiryDate: "", quantity: undefined, amount: 0, barcodeStrategy: "1" });
  productId.value = undefined;
};

// 商品接口返回完整数组，按 httpSelect 的分页协议提供选项。
const getProductOptions = async ({ keyword, pageNum, pageSize }) => {
  const res = await getEnabledProductList(keyword);
  const start = (pageNum - 1) * pageSize;
  return { data: { list: res.data.slice(start, start + pageSize), total: res.data.length } };
};

// 删除当前草稿行。
const removeDetail = (index) => {
  details.value.splice(index, 1);
};

// 每次打开清空草稿，加载启用的仓库。
const open = async () => {
  form.value = { inType: "", warehouseId: undefined, keeperName: "" };
  details.value = [];
  detailId = 0;
  productId.value = undefined;
  warehouseNameOverflow.value = false;
  visible.value = true;
  loading.value = true;
  try {
    const warehouseRes = await getEnabledWarehouseList();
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
    <div v-loading="loading" class="document-content">
      <div class="section-title"><span class="section-number">1</span>入库信息</div>
      <div class="document-info"><CustomForm ref="infoRef" :form-data="form" :form-config="infoConfig" :form-rules="infoRules" :gutter="24" :label-width="80" /></div>
      <div>
        <div class="section-title"><span class="section-number">2</span>商品明细<el-tag class="ml-auto" size="small" type="info" effect="plain">共 {{ details.length }} 项</el-tag></div>
        <div class="product-toolbar">
          <HttpSelect v-if="visible" v-model="productId" :http-fn="getProductOptions" page-key="pageNum" page-size-key="pageSize" label="productName" value="id" :option-disabled="isProductDisabled" placeholder="商品名称/简称" class="min-w-0 flex-1" :disabled="loading || saving" @change="addDetail" />
        </div>
        <el-table :data="details" row-key="localId" border max-height="360px" class="document-table">
          <el-table-column type="index" label="行" width="50" />
          <el-table-column prop="productName" label="商品明细" min-width="230" show-overflow-tooltip />
          <el-table-column label="批号" min-width="140"><template #default="{ row }"><el-input v-model="row.batchNo" placeholder="请输入批号" maxlength="100" /></template></el-table-column>
          <el-table-column label="效期" width="160"><template #default="{ row }"><el-date-picker v-model="row.expiryDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择效期" class="!w-full" /></template></el-table-column>
          <el-table-column label="数量" width="110"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :precision="0" :controls="false" class="!w-full" /></template></el-table-column>
          <el-table-column label="条码策略" width="140"><template #default="{ row }"><el-select v-model="row.barcodeStrategy"><el-option label="批条码" value="1" /><el-option label="盒条码" value="2" /></el-select></template></el-table-column>
          <el-table-column label="金额" width="130"><template #default="{ row }"><el-input-number v-model="row.amount" :min="0" :precision="2" :controls="false" class="!w-full" /></template></el-table-column>
          <el-table-column label="操作" width="70" fixed="right"><template #default="{ $index }"><el-button link type="danger" @click="removeDetail($index)">删除</el-button></template></el-table-column>
          <template #empty><el-empty :image-size="48" description="请先搜索商品并添加明细" /></template>
        </el-table>
      </div>
      <div>
        <div class="section-title mt-[20px]"><span class="section-number">3</span>确认信息</div>
        <el-descriptions :column="3" direction="vertical" class="confirmation-info">
          <el-descriptions-item label="入库单号"><span class="text-[var(--el-text-color-secondary)]">提交后生成</span></el-descriptions-item>
          <el-descriptions-item label="入库类型">{{ typeOptions.find(item => item.value == form.inType)?.label }}</el-descriptions-item>
          <el-descriptions-item label="入库仓库">
            <!-- 名称占满单元格，仅实际溢出时显示完整名称提示。 -->
            <el-tooltip :disabled="!warehouseNameOverflow" :content="warehouseOptions.find(item => item.value == form.warehouseId)?.label" placement="top" :popper-style="{ maxWidth: '400px', overflowWrap: 'anywhere' }">
              <span class="block truncate" @mouseenter="warehouseNameOverflow = $event.currentTarget.scrollWidth > $event.currentTarget.clientWidth">{{ warehouseOptions.find(item => item.value == form.warehouseId)?.label }}</span>
            </el-tooltip>
          </el-descriptions-item>
          <el-descriptions-item label="库管员">{{ form.keeperName }}</el-descriptions-item>
          <el-descriptions-item label="总数量"><span class="summary-value">{{ totalQuantity }}</span></el-descriptions-item>
          <el-descriptions-item label="总金额"><span class="summary-value">{{ totalAmount }}</span></el-descriptions-item>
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
.document-content { max-height: 65vh; overflow: auto; padding: 4px 8px 0 0; color: var(--el-text-color-primary); }
.section-title { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; font-size: 14px; font-weight: 600; line-height: 24px; }
.section-number { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 4px; color: var(--el-color-primary); background: var(--el-color-primary-light-9); font-size: 13px; }
.document-info { margin-bottom: 20px; padding: 16px; border: 1px solid var(--el-border-color-lighter); border-radius: 4px; background: #f8fafc; }
.document-info :deep(.el-form-item) { margin-bottom: 0; }
.product-toolbar { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
.document-table { border-radius: 4px; }
.document-table :deep(.el-empty) { padding: 20px 0; }
.document-table :deep(.el-empty__description) { margin-top: 8px; }
.confirmation-info { padding: 16px 20px 4px; border: 1px solid var(--el-border-color-lighter); border-radius: 4px; background: #f8fafc; }
.confirmation-info :deep(.el-descriptions__body) { background: transparent; }
// 固定三列宽度，长文本不能挤压相邻信息。
.confirmation-info :deep(.el-descriptions__table) { table-layout: fixed; }
.confirmation-info :deep(.el-descriptions__cell) { padding-right: 20px; vertical-align: top; overflow-wrap: anywhere; }
.confirmation-info :deep(.el-descriptions__label) { padding-bottom: 4px !important; color: var(--el-text-color-secondary); font-size: 12px; font-weight: 400; white-space: nowrap; }
.summary-value { color: var(--el-color-primary); font-size: 18px; font-weight: 600; font-variant-numeric: tabular-nums; }
</style>
