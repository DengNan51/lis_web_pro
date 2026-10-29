<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import StockPage from "./StockPage.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { cancelTransfer, confirmTransfer, createTransfer, getAvailableStock, getEnabledWarehouseList, getInstrumentList, getReagentEnums, getTransferPage } from "@/api/server/sjgl/reagentBaseData";

const pageRef = ref();
const formRef = ref();
const visible = ref(false);
const saving = ref(false);
const form = ref({});
const rows = ref([]);
const total = ref(0);
const loading = ref(false);
const stocks = ref([]);
const warehouses = ref([]);
const instruments = ref([]);
const filters = ref([{ prop: "status", placeholder: "全部状态", options: [] }]);
// 移库状态编码：1-未完成，2-已完成，3-已撤销
const PENDING = "1";
const COMPLETED = "2";

const columns = [
  { prop: "orderNo", label: "移库单号", minWidth: 180 }, { prop: "createdAt", label: "移库时间", minWidth: 160 },
  { prop: "productName", label: "商品", minWidth: 240 }, { prop: "batchNo", label: "批号", minWidth: 120 },
  { prop: "quantityText", label: "数量", width: 80 }, { prop: "sourceWarehouse", label: "移出", minWidth: 150 },
  { prop: "targetWarehouse", label: "移入", minWidth: 150 }, { prop: "operator", label: "操作人", width: 90 },
  { prop: "status", label: "状态", width: 100 }, { prop: "confirmation", label: "确认移库", width: 100 },
  { prop: "operation", label: "操作", width: 140, fixed: "right" }
];

// 库位 = 仓库，放在仪器上时带仪器名称。
const locationText = (warehouseName, instrumentName) => (instrumentName ? `${warehouseName || ""} / ${instrumentName}` : warehouseName || "");

const stockOptions = computed(() => stocks.value.map((item) => ({
  label: `${item.productName} / 批号 ${item.batchNo} / ${locationText(item.warehouseName, item.instrumentName)} / 可用 ${item.quantity}${item.packageUnit || ""}`,
  value: item.id
})));
const warehouseOptions = computed(() => warehouses.value.map((item) => ({ label: item.warehouseName, value: item.id })));
const instrumentOptions = computed(() => instruments.value.map((item) => ({ label: item.tname, value: item.id })));
const selectedStock = computed(() => stocks.value.find((item) => item.id == form.value.sourceStockId));

// 商品从可用库存中选择，批号、有效期、当前库位、可移库数量随之带出。
const formConfig = computed(() => [
  { type: "select", prop: "sourceStockId", label: "扫码/选择商品", labelPosition: "right", options: stockOptions.value, attrs: { placeholder: "输入商品名称/编码/批号搜索", filterable: true, remote: true, remoteMethod: searchStock, loading: false }, events: { change: changeStock } },
  { type: "input", prop: "batchNo", label: "批号", span: 12, labelPosition: "right", attrs: { readonly: true } },
  { type: "input", prop: "expiryDate", label: "有效期", span: 12, labelPosition: "right", attrs: { readonly: true } },
  { type: "input", prop: "sourceLocation", label: "当前库位", span: 12, labelPosition: "right", attrs: { readonly: true } },
  { type: "input", prop: "availableQuantity", label: "可移库数量", span: 12, labelPosition: "right", attrs: { readonly: true } },
  { type: "input-number", prop: "quantity", label: "移库数量", span: 12, labelPosition: "right", attrs: { min: 1, max: selectedStock.value?.quantity || 1, precision: 0, controlsPosition: "right" } },
  { type: "select", prop: "targetWarehouseId", label: "目标仓库", span: 12, labelPosition: "right", options: warehouseOptions.value, attrs: { placeholder: "请选择目标仓库", filterable: true } },
  { type: "select", prop: "targetInstrumentId", label: "仪器位", span: 12, labelPosition: "right", options: instrumentOptions.value, attrs: { placeholder: "不选表示放在仓库内", filterable: true, clearable: true } }
]);
const formRules = {
  sourceStockId: [{ required: true, message: "请选择要移库的商品", trigger: "change" }],
  quantity: [{ required: true, message: "请输入移库数量", trigger: "change" }],
  targetWarehouseId: [{ required: true, message: "请选择目标仓库", trigger: "change" }]
};

// 接口字段转换为列表展示字段，状态列显示中文名称。
const toRow = (item) => ({
  ...item,
  statusCode: item.status,
  status: item.statusName,
  createdAt: item.createTime,
  quantityText: `${item.quantity}${item.packageUnit || ""}`,
  sourceWarehouse: locationText(item.sourceWarehouseName, item.sourceInstrumentName),
  targetWarehouse: locationText(item.targetWarehouseName, item.targetInstrumentName),
  operator: item.operatorName,
  confirmation: item.status == COMPLETED ? "已确认" : item.status == PENDING ? "未确认" : "—"
});

// 按列表条件查询移库单，日期为区间。
const loadPage = async (query) => {
  loading.value = true;
  try {
    const res = await getTransferPage({
      pageNum: query.page,
      pageSize: query.size,
      keyword: query.keyword?.trim(),
      status: query.status || "",
      startDate: query.date?.[0],
      endDate: query.date?.[1]
    });
    rows.value = (res.data?.records || []).map(toRow);
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};

// 可用库存按关键字远程搜索。
const searchStock = async (keyword) => {
  const res = await getAvailableStock({ keyword });
  stocks.value = res.data || [];
};

// 选择库存后带出批号、有效期、当前库位和可移库数量。
const changeStock = () => {
  const stock = selectedStock.value;
  form.value.batchNo = stock?.batchNo || "";
  form.value.expiryDate = stock?.expiryDate || "";
  form.value.sourceLocation = stock ? locationText(stock.warehouseName, stock.instrumentName) : "";
  form.value.availableQuantity = stock ? `${stock.quantity}${stock.packageUnit || ""}` : "";
  form.value.quantity = stock ? Math.min(form.value.quantity || 1, stock.quantity) : undefined;
};

// 打开时清空表单，加载可用库存、目标仓库和仪器。
const open = async () => {
  form.value = { sourceStockId: undefined, batchNo: "", expiryDate: "", sourceLocation: "", availableQuantity: "", quantity: undefined, targetWarehouseId: undefined, targetInstrumentId: undefined };
  visible.value = true;
  const [, warehouseRes, instrumentRes] = await Promise.all([searchStock(""), getEnabledWarehouseList(), getInstrumentList({ status: 1 })]);
  warehouses.value = warehouseRes.data || [];
  instruments.value = instrumentRes.data || [];
};

// 提交后扣减移出库位库存，生成未完成的移库单。
const submit = () => {
  formRef.value.validate(async (valid) => {
    if (!valid) return;
    saving.value = true;
    try {
      const res = await createTransfer({ sourceStockId: form.value.sourceStockId, quantity: form.value.quantity, targetWarehouseId: form.value.targetWarehouseId, targetInstrumentId: form.value.targetInstrumentId });
      ElMessage.success(`提交成功，移库单号：${res.data}`);
      visible.value = false;
      pageRef.value.reload();
    } finally {
      saving.value = false;
    }
  });
};

// 确认移库：库存加到移入库位。
const confirmRow = async (row) => {
  try {
    await ElMessageBox.confirm(`确认移库单 ${row.orderNo} 已移入 ${row.targetWarehouse} 吗？`, "提示", { type: "warning" });
  } catch (e) {
    return;
  }
  await confirmTransfer(row.id);
  ElMessage.success("确认成功");
  pageRef.value.refresh();
};

// 撤销未完成的移库单：库存退回移出库位。
const cancelRow = async (row) => {
  try {
    await ElMessageBox.confirm(`确定撤销移库单 ${row.orderNo} 吗？库存将退回 ${row.sourceWarehouse}`, "提示", { type: "warning" });
  } catch (e) {
    return;
  }
  await cancelTransfer(row.id);
  ElMessage.success("撤销成功");
  pageRef.value.refresh();
};

onMounted(async () => {
  const enums = await getReagentEnums();
  filters.value[0].options = enums.ReagentTransferStatusEnum;
});
</script>

<template>
  <StockPage ref="pageRef" title="商品移库" subtitle="中心库 → 科室二级库 → 专业组 → 仪器，四级库间调拨" :columns="columns" :rows="rows" :filters="filters" remote :total="total" :loading="loading" @query="loadPage">
    <template #actions><el-button type="primary" @click="open">新建移库</el-button></template>
    <template #tabs><div class="text-[14px] font-bold py-[4px]">移库记录</div></template>
    <template #operation="{ row }">
      <el-button link type="primary" :disabled="row.statusCode != PENDING" @click="confirmRow(row)">确认移库</el-button>
      <el-button link type="danger" :disabled="row.statusCode != PENDING" @click="cancelRow(row)">撤销</el-button>
    </template>
    <template #dialogs>
      <el-dialog v-model="visible" title="新建移库单" width="800px" append-to-body destroy-on-close :close-on-click-modal="false">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" :gutter="24" :label-width="120" />
        <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" :loading="saving" @click="submit">提交移库单</el-button></template>
      </el-dialog>
    </template>
  </StockPage>
</template>
