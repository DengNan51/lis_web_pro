<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { createTransfer, getAvailableStock, getEnabledWarehouseList, getInstrumentList } from "@/api/server/sjgl/reagentBaseData";

const emit = defineEmits(["saved"]);
const visible = ref(false);
const saving = ref(false);
const stockLoading = ref(false);
const formRef = ref();
const form = ref({});
const stocks = ref([]);
const warehouses = ref([]);
const instruments = ref([]);

// 仓库库存带出仪器位名称。
const locationText = (warehouseName, instrumentName) => instrumentName ? `${warehouseName} / ${instrumentName}` : warehouseName;
// 可用库存选项展示商品、批号、库位及数量。
const stockOptions = computed(() => stocks.value.map((item) => ({ label: `${item.productName} / 批号 ${item.batchNo} / ${locationText(item.warehouseName, item.instrumentName)} / 可用 ${item.quantity}${item.packageUnit}`, value: item.id })));
// 仓库下拉使用接口 ID。
const warehouseOptions = computed(() => warehouses.value.map((item) => ({ label: item.warehouseName, value: item.id })));
// 仪器下拉使用接口 ID。
const instrumentOptions = computed(() => instruments.value.map((item) => ({ label: item.tname, value: item.id })));
// 当前选择的可用库存。
const selectedStock = computed(() => stocks.value.find((item) => item.id == form.value.sourceStockId));

// 商品选择后批号、有效期、库位和数量由库存带出。
const formConfig = computed(() => [
  { type: "select", prop: "sourceStockId", label: "扫码/选择商品", labelPosition: "right", options: stockOptions.value, attrs: { placeholder: "输入商品名称/编码/批号搜索", filterable: true, remote: true, remoteMethod: searchStock, loading: stockLoading.value }, events: { change: changeStock } },
  { type: "input", prop: "batchNo", label: "批号", span: 12, labelPosition: "right", attrs: { readonly: true } },
  { type: "input", prop: "expiryDate", label: "有效期", span: 12, labelPosition: "right", attrs: { readonly: true } },
  { type: "input", prop: "sourceLocation", label: "当前库位", span: 12, labelPosition: "right", attrs: { readonly: true } },
  { type: "input", prop: "availableQuantity", label: "可移库数量", span: 12, labelPosition: "right", attrs: { readonly: true } },
  { type: "input-number", prop: "quantity", label: "移库数量", span: 12, labelPosition: "right", attrs: { min: 1, max: selectedStock.value?.quantity, precision: 0, controlsPosition: "right" } },
  { type: "select", prop: "targetWarehouseId", label: "目标仓库", span: 12, labelPosition: "right", options: warehouseOptions.value, attrs: { placeholder: "请选择目标仓库", filterable: true } },
  { type: "select", prop: "targetInstrumentId", label: "仪器位", span: 12, labelPosition: "right", options: instrumentOptions.value, attrs: { placeholder: "不选表示放在仓库内", filterable: true, clearable: true } }
]);
const formRules = {
  sourceStockId: [{ required: true, message: "请选择要移库的商品", trigger: "change" }],
  quantity: [{ required: true, message: "请输入移库数量", trigger: "change" }],
  targetWarehouseId: [{ required: true, message: "请选择目标仓库", trigger: "change" }]
};

// 按关键字搜索可用库存。
const searchStock = async (keyword) => {
  stockLoading.value = true;
  try {
    const res = await getAvailableStock({ keyword });
    stocks.value = res.data;
  } finally {
    stockLoading.value = false;
  }
};

// 选择库存后同步只读信息，并限制移库数量。
const changeStock = () => {
  const stock = selectedStock.value;
  form.value.batchNo = stock.batchNo;
  form.value.expiryDate = stock.expiryDate;
  form.value.sourceLocation = locationText(stock.warehouseName, stock.instrumentName);
  form.value.availableQuantity = `${stock.quantity}${stock.packageUnit}`;
  form.value.quantity = Math.min(form.value.quantity || 1, stock.quantity);
};

// 打开时重置表单，加载可用库存、启用仓库和仪器。
const open = async () => {
  form.value = { sourceStockId: undefined, batchNo: "", expiryDate: "", sourceLocation: "", availableQuantity: "", quantity: undefined, targetWarehouseId: undefined, targetInstrumentId: undefined };
  visible.value = true;
  const [, warehouseRes, instrumentRes] = await Promise.all([searchStock(""), getEnabledWarehouseList(), getInstrumentList({ status: 1 })]);
  warehouses.value = warehouseRes.data;
  instruments.value = instrumentRes.data;
};

// 校验通过后创建移库单，成功后通知页面刷新。
const submit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      const res = await createTransfer({ sourceStockId: form.value.sourceStockId, quantity: form.value.quantity, targetWarehouseId: form.value.targetWarehouseId, targetInstrumentId: form.value.targetInstrumentId });
      ElMessage.success(`提交成功，移库单号：${res.data}`);
      visible.value = false;
      emit("saved");
    } finally {
      saving.value = false;
    }
  });
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="新建移库单" width="800px" append-to-body destroy-on-close :close-on-click-modal="false">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" :gutter="24" :label-width="120" />
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :loading="saving" @click="submit">提交移库单</el-button></template>
  </el-dialog>
</template>
