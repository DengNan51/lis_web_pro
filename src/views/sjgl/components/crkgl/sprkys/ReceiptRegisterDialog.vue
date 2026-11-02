<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { getEnabledProductList, getEnabledWarehouseList, registerStockIn } from "@/api/server/sjgl/reagentBaseData";

const props = defineProps({ typeOptions: { type: Array, required: true } });
const emit = defineEmits(["saved"]);
const visible = ref(false);
const saving = ref(false);
const step = ref(0);
const infoRef = ref();
const detailRef = ref();
const form = ref({});
const warehouses = ref([]);
const products = ref([]);
// 条码策略暂作静态选择，接口字段确认后再随入库单提交。
const barcodeStrategy = ref("batch");

const warehouseOptions = computed(() => warehouses.value.map((item) => ({ label: item.warehouseName, value: item.id })));
const productOptions = computed(() => products.value.map((item) => ({ label: `${item.productName}（${item.specification || item.productCode}）`, value: item.id })));
const labelOf = (options, value) => options.find((item) => item.value == value)?.label || "";

// 入库信息：入库类型、入库仓库必填，库管员不填时后端取仓库负责人。
const infoConfig = computed(() => [
  { type: "select", prop: "inType", label: "入库类型", span: 12, labelPosition: "right", options: props.typeOptions, attrs: { placeholder: "请选择入库类型" } },
  { type: "select", prop: "warehouseId", label: "入库仓库", span: 12, labelPosition: "right", options: warehouseOptions.value, attrs: { placeholder: "请选择入库仓库", filterable: true }, events: { change: changeWarehouse } },
  { type: "input", prop: "keeperName", label: "库管员", span: 12, labelPosition: "right", attrs: { placeholder: "默认取仓库负责人", maxlength: 50 } }
]);
const infoRules = {
  inType: [{ required: true, message: "请选择入库类型", trigger: "change" }],
  warehouseId: [{ required: true, message: "请选择入库仓库", trigger: "change" }]
};
// 商品明细：商品、批号、有效期、数量必填。
const detailConfig = computed(() => [
  { type: "select", prop: "productId", label: "商品名称", span: 24, labelPosition: "right", options: productOptions.value, attrs: { placeholder: "请选择商品", filterable: true } },
  { type: "input", prop: "batchNo", label: "批号", span: 12, labelPosition: "right", attrs: { placeholder: "请输入批号", maxlength: 100 } },
  { type: "date", prop: "productionDate", label: "生产日期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD", placeholder: "请选择生产日期" } },
  { type: "date", prop: "expiryDate", label: "有效期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD", placeholder: "请选择有效期" } },
  { type: "input-number", prop: "quantity", label: "数量", span: 12, labelPosition: "right", attrs: { min: 1, precision: 0, controlsPosition: "right" } },
  { type: "input-number", prop: "unitPrice", label: "单价", span: 12, labelPosition: "right", attrs: { min: 0, precision: 2, controlsPosition: "right" } }
]);
const detailRules = {
  productId: [{ required: true, message: "请选择商品", trigger: "change" }],
  batchNo: [{ required: true, message: "请输入批号", trigger: "blur" }],
  expiryDate: [{ required: true, message: "请选择有效期", trigger: "change" }],
  quantity: [{ required: true, message: "请输入数量", trigger: "change" }]
};

const selectedProduct = computed(() => products.value.find((item) => item.id == form.value.productId));
const amount = computed(() => (form.value.unitPrice != null && form.value.quantity ? (form.value.unitPrice * form.value.quantity).toFixed(2) : ""));

// 选择仓库后，库管员为空时带出仓库负责人。
const changeWarehouse = (value) => {
  const warehouse = warehouses.value.find((item) => item.id == value);
  if (warehouse && !form.value.keeperName) form.value.keeperName = warehouse.managerName || "";
};

// 打开时清空上次草稿，仓库和商品只列出已启用的。
const open = async () => {
  form.value = { inType: props.typeOptions[0]?.value || "", warehouseId: undefined, keeperName: "", productId: undefined, batchNo: "", productionDate: "", expiryDate: "", quantity: undefined, unitPrice: undefined };
  step.value = 0;
  barcodeStrategy.value = "batch";
  visible.value = true;
  const [warehouseRes, productRes] = await Promise.all([getEnabledWarehouseList(), getEnabledProductList()]);
  warehouses.value = warehouseRes.data || [];
  products.value = productRes.data || [];
};

// 当前步骤校验通过后进入下一步。
const next = () => {
  const formRef = step.value == 0 ? infoRef : detailRef;
  formRef.value.validate((valid) => {
    if (!valid) return;
    if (step.value == 1 && form.value.productionDate && form.value.expiryDate && form.value.productionDate > form.value.expiryDate) {
      ElMessage.warning("生产日期不能晚于有效期");
      return;
    }
    step.value++;
  });
};

// 提交后生成未验收的入库单，失败时保留弹窗。标签打印尚未实现。
const submit = async () => {
  saving.value = true;
  try {
    const res = await registerStockIn({ ...form.value });
    ElMessage.success(`登记成功，入库单号：${res.data}`);
    ElMessage.info("标签生成暂未接入，未生成实际标签");
    visible.value = false;
    emit("saved");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="手工登记入库" width="840px" append-to-body destroy-on-close :close-on-click-modal="false">
    <el-steps :active="step" finish-status="success" align-center class="mb-[24px]">
      <el-step title="入库信息" /><el-step title="商品明细" /><el-step title="确认信息" />
    </el-steps>
    <div class="min-h-[250px]">
      <CustomForm v-show="step == 0" ref="infoRef" :form-data="form" :form-config="infoConfig" :form-rules="infoRules" :gutter="24" />
      <div v-if="step == 0" class="flex items-center gap-[16px] mb-[16px]">
        <span>条码策略：</span>
        <el-radio-group v-model="barcodeStrategy" aria-label="条码策略">
          <el-radio value="batch">批条码（整批入库）</el-radio>
          <el-radio value="box">盒条码（一盒一码）</el-radio>
        </el-radio-group>
      </div>
      <CustomForm v-show="step == 1" ref="detailRef" :form-data="form" :form-config="detailConfig" :form-rules="detailRules" :gutter="24" />
      <el-descriptions v-if="step == 2" :column="2" border>
        <el-descriptions-item label="入库类型">{{ labelOf(typeOptions, form.inType) }}</el-descriptions-item>
        <el-descriptions-item label="入库仓库">{{ labelOf(warehouseOptions, form.warehouseId) }}</el-descriptions-item>
        <el-descriptions-item label="库管员">{{ form.keeperName }}</el-descriptions-item>
        <el-descriptions-item label="条码策略">{{ barcodeStrategy == 'batch' ? '批条码（整批入库）' : '盒条码（一盒一码）' }}</el-descriptions-item>
        <el-descriptions-item label="商品名称">{{ selectedProduct?.productName }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ selectedProduct?.specification }}</el-descriptions-item>
        <el-descriptions-item label="批号">{{ form.batchNo }}</el-descriptions-item>
        <el-descriptions-item label="生产日期">{{ form.productionDate }}</el-descriptions-item>
        <el-descriptions-item label="有效期">{{ form.expiryDate }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ form.quantity }}{{ selectedProduct?.packageUnit || "" }}</el-descriptions-item>
        <el-descriptions-item label="金额">{{ amount }}</el-descriptions-item>
      </el-descriptions>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button v-if="step > 0" @click="step--">上一步</el-button>
      <el-button v-if="step < 2" type="primary" @click="next">下一步</el-button>
      <el-button v-else type="primary" :loading="saving" @click="submit">提交并生成标签</el-button>
    </template>
  </el-dialog>
</template>
