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
  receipt: { type: Boolean, default: false },
  reasons: { type: Array, default: () => [] }
});
const emit = defineEmits(["submit"]);
const visible = ref(false);
const step = ref(0);
const detailRef = ref();
const form = ref({});
const warehouses = ref([]);
const products = ref([]);
const productIndex = ref();
const saving = ref(false);
const loading = ref(false);
const productRequestId = ref(0);
// 两个页面分别使用接口定义的类型字段。
const typeField = computed(() => props.direction == "出库" ? "outType" : "inType");

// 切换类型或仓库后重新查询商品，不保留其他批次的字段。
const loadProducts = async (keyword = "") => {
  const requestId = ++productRequestId.value;
  products.value = [];
  productIndex.value = undefined;
  form.value.productId = undefined;
  form.value.stockId = undefined;
  form.value.productName = "";
  form.value.batchNo = "";
  form.value.expiryDate = "";
  form.value.quantity = undefined;
  form.value.unit = "";
  const type = form.value[typeField.value];
  if (!type) return;
  loading.value = true;
  try {
    const res = await (props.direction == "出库" ? getLossOutProductOptions : getInOrderProductOptions)({ [typeField.value]: type, keyword, ...(props.direction == "出库" ? { warehouseId: form.value.warehouseId } : {}) });
    // 仅使用最近一次查询结果，避免快速搜索回填旧批次。
    if (requestId == productRequestId.value && res.code == 200) products.value = res.data;
  } finally {
    if (requestId == productRequestId.value) loading.value = false;
  }
};

// 选项按库存批次区分，数量由用户填写，出库不可超过可用量。
const selectProduct = (index) => {
  const row = products.value[index];
  form.value.productId = row.productId;
  form.value.stockId = row.stockId;
  form.value.productName = row.productName;
  form.value.batchNo = row.batchNo;
  form.value.expiryDate = row.expiryDate;
  form.value.unit = row.unit;
  form.value.quantity = undefined;
};

// 信息、商品明细和确认信息沿用现有三步流程。
const infoConfig = computed(() => [
  { type: "select", prop: typeField.value, label: `${props.direction}类型`, span: 12, labelPosition: "right", options: props.types, events: { change: () => loadProducts() } },
  { type: "select", prop: "warehouseId", label: `${props.direction}仓库`, span: 12, labelPosition: "right", options: warehouses.value, events: { change: () => loadProducts() } },
  { type: "input", prop: "keeperName", label: "库管员", span: 12, labelPosition: "right", attrs: { placeholder: "请输入" } },
  { type: props.reasons.length ? "select" : "input", prop: "reason", label: "原因", span: 12, labelPosition: "right", hidden: props.receipt, options: props.reasons.map((value) => ({ label: value, value })) }
]);
// 校验接口要求的商品明细。
const detailRules = {
  batchNo: [{ required: true, message: "请输入批号", trigger: "blur" }],
  expiryDate: [{ required: true, message: "请选择有效期", trigger: "change" }],
  quantity: [{ required: true, message: "请输入数量", trigger: "change" }]
};
// 出库批号、效期由库存回填；入库允许填写。
const detailConfig = computed(() => [
  { type: "slot", prop: "productId", label: "商品名称", span: 12, labelPosition: "right" },
  { type: "input", prop: "batchNo", label: "批号", span: 12, labelPosition: "right", attrs: { readonly: props.direction == "出库" } },
  { type: "date", prop: "expiryDate", label: "有效期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD", disabled: props.direction == "出库" } },
  { type: "input-number", prop: "quantity", label: "数量", span: 12, labelPosition: "right", attrs: { min: 1, precision: 0, max: props.direction == "出库" ? products.value[productIndex.value]?.quantity : undefined, controlsPosition: "right" } }
]);

// 打开时清空上次草稿，取消不影响外部列表。
const open = async () => {
  productRequestId.value++;
  loading.value = false;
  form.value = { [typeField.value]: "", warehouseId: undefined, keeperName: "", reason: "", productName: "", batchNo: "", expiryDate: "", quantity: undefined };
  products.value = [];
  productIndex.value = undefined;
  step.value = 0;
  visible.value = true;
  const res = await getEnabledWarehouseList();
  if (res.code == 200) warehouses.value = res.data.map((item) => ({ label: item.warehouseName, value: item.id }));
};

// 先校验类型和仓库，再校验商品明细。
const next = () => {
  if (loading.value) return;
  if (step.value == 0) {
    if (!form.value[typeField.value] || !form.value.warehouseId) {
      ElMessage.warning("请选择类型和仓库");
      return;
    }
    step.value = 1;
    return;
  }
  if (!form.value.productId || (props.direction == "出库" && !form.value.stockId)) {
    ElMessage.warning("请选择商品批次");
    return;
  }
  if (!form.value.quantity || form.value.quantity < 0 || (props.direction == "出库" && form.value.quantity > products.value[productIndex.value].quantity)) {
    ElMessage.warning("请填写有效数量，出库数量不能超过库存");
    return;
  }
  detailRef.value.validate((valid) => {
    if (valid) step.value = 2;
  });
};

// 单价、金额按用户确认暂不传入，保存成功后刷新列表。
const submit = async () => {
  saving.value = true;
  try {
    const { inType, outType, warehouseId, keeperName, productId, stockId, batchNo, expiryDate, quantity, unit, reason } = form.value;
    const data = props.direction == "出库" ? { outType, stockId, quantity, keeperName, reason } : { inType, warehouseId, keeperName, productId, batchNo, expiryDate, quantity, unit, reason };
    const res = await (props.direction == "出库" ? createLossOut : createInOrder)(data);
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
  <el-dialog v-model="visible" :title="title" width="840px" append-to-body destroy-on-close :close-on-click-modal="false">
    <el-steps :active="step" finish-status="success" align-center class="mb-[24px]">
      <el-step :title="`${direction}信息`" /><el-step title="商品明细" /><el-step title="确认信息" />
    </el-steps>
    <div class="min-h-[250px]">
      <CustomForm v-if="step == 0" :form-data="form" :form-config="infoConfig" :gutter="24" />
      <CustomForm v-if="step == 1" ref="detailRef" :form-data="form" :form-config="detailConfig" :form-rules="detailRules" :gutter="24">
        <template #productId>
          <el-select v-model="productIndex" filterable remote :remote-method="loadProducts" :loading="loading" placeholder="商品名称/简称/编码" @change="selectProduct">
            <el-option v-for="(item, index) in products" :key="index" :label="`${item.productName}（${item.batchNo}）`" :value="index" />
          </el-select>
        </template>
      </CustomForm>
      <el-descriptions v-if="step == 2" :column="2" border>
        <el-descriptions-item :label="`${direction}类型`">{{ types.find(item => item.value == form[typeField])?.label }}</el-descriptions-item>
        <el-descriptions-item :label="`${direction}仓库`">{{ warehouses.find(item => item.value == form.warehouseId)?.label }}</el-descriptions-item>
        <el-descriptions-item label="库管员">{{ form.keeperName }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ form.productName }}</el-descriptions-item>
        <el-descriptions-item label="批号">{{ form.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="有效期">{{ form.expiryDate }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ form.quantity }}</el-descriptions-item>
        <el-descriptions-item v-if="!receipt" label="原因">{{ form.reason }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button v-if="step > 0" @click="step--">上一步</el-button>
      <el-button v-if="step < 2" type="primary" @click="next">下一步</el-button>
      <el-button v-else-if="receipt" type="primary" disabled>提交并生成标签</el-button>
      <el-button v-else type="primary" :loading="saving" @click="submit">提交</el-button>
    </template>
  </el-dialog>
</template>
