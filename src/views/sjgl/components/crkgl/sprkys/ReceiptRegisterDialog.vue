<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { getEnabledProductList, getEnabledWarehouseList, registerStockIn } from "@/api/server/sjgl/reagentBaseData";
import ReceiptItemsTable from "./ReceiptItemsTable.vue";

const props = defineProps({ typeOptions: { type: Array, required: true } });
const emit = defineEmits(["saved"]);
const visible = ref(false);
const loading = ref(false);
const saving = ref(false);
const step = ref(0);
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
const totalAmount = computed(() => details.value.reduce((sum, item) => sum + Number(item.amount || 0), 0).toFixed(2));

// 入库信息沿用已有字段；每行条码策略在商品明细中选择。
const infoConfig = computed(() => [
  { type: "select", prop: "inType", label: "入库类型", span: 12, labelPosition: "right", options: props.typeOptions, attrs: { placeholder: "请选择入库类型" } },
  { type: "select", prop: "warehouseId", label: "入库仓库", span: 12, labelPosition: "right", options: warehouseOptions.value, attrs: { placeholder: "请选择入库仓库", filterable: true }, events: { change: changeWarehouse } },
  { type: "input", prop: "keeperName", label: "库管员", span: 12, labelPosition: "right", attrs: { placeholder: "默认取仓库负责人", maxlength: 50 } }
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
  details.value.push({ localId: ++detailId, productId: undefined, productName: "", packageUnit: "", batchNo: "", expiryDate: "", quantity: undefined, amount: 0, barcodeStrategy: "1" });
};

// 商品名称与单位取自用户实际选择的商品。
const changeProduct = (row) => {
  const product = products.value.find((item) => item.id == row.productId);
  row.productName = product.productName;
  row.packageUnit = product.packageUnit;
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
  addDetail();
  step.value = 0;
  visible.value = true;
  loading.value = true;
  try {
    const [warehouseRes, productRes] = await Promise.all([getEnabledWarehouseList(), getEnabledProductList()]);
    warehouses.value = warehouseRes.data;
    products.value = productRes.data;
  } finally {
    loading.value = false;
  }
};

// 按步骤校验，所有商品行填写完整后才能确认。
const next = () => {
  if (step.value == 0) {
    infoRef.value.validate((valid) => {
      if (valid) step.value++;
    });
    return;
  }
  if (!details.value.length) {
    ElMessage.warning("请至少添加一行商品");
    return;
  }
  const index = details.value.findIndex((item) => !item.productId || !item.batchNo.trim() || !item.expiryDate || !item.quantity || item.quantity < 1 || !Number.isFinite(item.amount) || item.amount < 0);
  if (index >= 0) {
    ElMessage.warning(`请完整填写第 ${index + 1} 行商品、批号、效期、数量和金额`);
    return;
  }
  step.value++;
};

// 一次提交整张入库单，后端同时生成标签；失败时保留弹窗。
const submit = async () => {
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
    <el-steps :active="step" finish-status="success" align-center class="mb-[24px]">
      <el-step title="入库信息" /><el-step title="商品明细" /><el-step title="确认信息" />
    </el-steps>
    <div v-loading="loading" class="min-h-[250px] max-h-[60vh] overflow-auto">
      <CustomForm v-show="step == 0" ref="infoRef" :form-data="form" :form-config="infoConfig" :form-rules="infoRules" :gutter="24" />
      <div v-if="step == 1">
        <el-table :data="details" row-key="localId" border max-height="420px">
          <el-table-column type="index" label="行" width="50" />
          <el-table-column label="商品明细" min-width="230">
            <template #default="{ row }"><el-select v-model="row.productId" filterable placeholder="请选择商品" @change="changeProduct(row)"><el-option v-for="item in products" :key="item.id" :label="item.productName" :value="item.id" /></el-select></template>
          </el-table-column>
          <el-table-column label="批号" min-width="140"><template #default="{ row }"><el-input v-model="row.batchNo" placeholder="请输入批号" maxlength="100" /></template></el-table-column>
          <el-table-column label="效期" width="160"><template #default="{ row }"><el-date-picker v-model="row.expiryDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择效期" class="!w-full" /></template></el-table-column>
          <el-table-column label="数量" width="110"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :precision="0" :controls="false" class="!w-full" /></template></el-table-column>
          <el-table-column label="条码策略" width="180"><template #default="{ row }"><el-radio-group v-model="row.barcodeStrategy" :aria-label="`第${row.localId}行条码策略`"><el-radio value="1">批条码</el-radio><el-radio value="2">盒条码</el-radio></el-radio-group></template></el-table-column>
          <el-table-column label="金额" width="130"><template #default="{ row }"><el-input-number v-model="row.amount" :min="0" :precision="2" :controls="false" class="!w-full" /></template></el-table-column>
          <el-table-column label="操作" width="70" fixed="right"><template #default="{ $index }"><el-button link type="danger" @click="removeDetail($index)">删除</el-button></template></el-table-column>
        </el-table>
        <el-button type="primary" plain class="mt-[12px]" @click="addDetail">添加商品</el-button>
      </div>
      <template v-if="step == 2">
        <el-descriptions :column="2" border class="mb-[16px]">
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
        <ReceiptItemsTable :details="details" />
      </template>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button v-if="step > 0" @click="step--">上一步</el-button>
      <el-button v-if="step < 2" type="primary" :disabled="loading" @click="next">下一步</el-button>
      <el-button v-else type="primary" :loading="saving" @click="submit">提交并生成标签</el-button>
    </template>
  </el-dialog>
</template>
