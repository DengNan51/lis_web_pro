<script setup>
import { computed, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import HttpSelect from "@/components/httpSelect/httpSelect.vue";
import { ElMessage } from "element-plus";
import { getEnabledWarehouseList } from "@/api/server/sjgl/reagentBaseData";
import { getInOrderProductOptions, getLossOutProductOptions, createInOrder, createLossOut, getInOrderDetail, getLossOutDetail, updateInOrder, updateLossOut } from "@/api/server/sjgl/reagentAdjustment";

const props = defineProps({
  title: { type: String, required: true },
  direction: { type: String, default: "入库" },
  types: { type: Array, required: true },
  reasons: { type: Array, default: () => [] }
});
const emit = defineEmits(["submit"]);
const visible = ref(false);
const editingId = ref();
const form = ref({});
const warehouses = ref([]);
const details = ref([]);
const productValue = ref();
const saving = ref(false);
const loading = ref(false);
const warehouseNameOverflow = ref(false);
let detailId = 0;
// 两类单据使用接口各自定义的类型字段。
const typeField = computed(() => props.direction == "出库" ? "outType" : "inType");
// 退库候选按商品区分，盘盈及出库候选按库存批次区分。
const productValueField = computed(() => props.direction == "入库" && form.value.inType == "1" ? "productId" : "stockId");
// 确认区域随商品明细实时汇总。
const totalQuantity = computed(() => details.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0));
// 金额按全部商品行合计并保留两位小数。
const totalAmount = computed(() => details.value.reduce((sum, item) => sum + Number(item.amount || 0), 0).toFixed(2));
// 确认区显示当前仓库名称，溢出时通过提示查看全文。
const warehouseName = computed(() => warehouses.value.find((item) => item.id == form.value.warehouseId)?.warehouseName);

// 候选接口返回完整数组，按 httpSelect 的分页协议提供商品批次选项。
const getProductOptions = async ({ keyword, pageNum, pageSize }) => {
  const res = await (props.direction == "出库" ? getLossOutProductOptions : getInOrderProductOptions)({ [typeField.value]: form.value[typeField.value], keyword, ...(props.direction == "出库" ? { warehouseId: form.value.warehouseId } : {}) });
  const start = (pageNum - 1) * pageSize;
  return { data: { list: res.data.slice(start, start + pageSize).map((item) => ({ ...item, optionLabel: `${item.productName}（${item.batchNo}）` })), total: res.data.length } };
};

// 类型或仓库变化后清空明细，避免提交其他仓库的库存。
const changeInfo = () => {
  details.value = [];
  productValue.value = undefined;
  warehouseNameOverflow.value = false;
  const warehouse = warehouses.value.find((item) => item.id == form.value.warehouseId);
  form.value.keeperName = warehouse ? warehouse.managerName : "";
};
// 切换入库类型时清空原类型的原因，切换仓库时保留原因。
const changeType = () => {
  if (props.direction == "入库") form.value.inReason = "";
  changeInfo();
};

// 枚举接口只返回名称和编码，入库原因编码首位对应入库类型。
const infoConfig = computed(() => {
  const inbound = props.direction == "入库";
  const span = inbound ? 8 : 12;
  const config = [
    { type: "select", prop: typeField.value, label: `${props.direction}类型`, span, labelPosition: "right", options: props.types, events: { change: changeType } },
    { type: "select", prop: "warehouseId", label: `${props.direction}仓库`, span, labelPosition: "right", options: warehouses.value.map((item) => ({ label: item.warehouseName, value: item.id })), events: { change: changeInfo } }
  ];
  if (inbound) {
    config.push({
      type: "select", prop: "inReason", label: "入库原因", span, labelPosition: "right",
      options: props.reasons.filter((item) => item.value[0] == form.value.inType),
      attrs: { labelKey: "name", disabled: !form.value.inType, placeholder: "请选择入库原因" }
    });
  }
  return config;
});

// 已添加的候选不可重复选择，删除明细后自动恢复可选。
const isProductDisabled = (product) => details.value.some((item) => item[productValueField.value] == product[productValueField.value]);

// 选中后直接添加商品批次，并清空选择以便继续添加。
const addDetail = (rows) => {
  const product = rows[0];
  if (!product || isProductDisabled(product)) return;
  details.value.push({ ...product, localId: ++detailId, availableQuantity: product.quantity, quantity: undefined, amount: 0, reason: "" });
  productValue.value = undefined;
};
// 删除草稿行后汇总自动更新。
const removeDetail = (index) => { details.value.splice(index, 1); };

// 新建清空草稿；编辑读取最新单据，并以当前库存校验出库数量。
const open = async (id) => {
  editingId.value = id;
  form.value = { [typeField.value]: "", warehouseId: undefined, keeperName: "" };
  if (props.direction == "入库") form.value.inReason = "";
  details.value = [];
  productValue.value = undefined;
  warehouseNameOverflow.value = false;
  detailId = 0;
  visible.value = true;
  loading.value = true;
  try {
    const res = await getEnabledWarehouseList();
    if (res.code == 200) warehouses.value = res.data;
    if (id) {
      const result = await (props.direction == "出库" ? getLossOutDetail : getInOrderDetail)(id);
      if (result.code != 200) return;
      const order = result.data;
      form.value = { [typeField.value]: order[typeField.value], warehouseId: order.warehouseId, keeperName: order.keeperName };
      if (props.direction == "入库") form.value.inReason = order.inReason;
      if (props.direction == "出库") {
        const stocks = await getLossOutProductOptions({ outType: order.outType, warehouseId: order.warehouseId });
        if (stocks.code != 200) return;
        details.value = order.details.map((item) => ({ ...item, localId: ++detailId, availableQuantity: stocks.data.find((stock) => stock.stockId == item.stockId)?.quantity }));
      } else {
        details.value = order.details.map((item) => ({ ...item, localId: ++detailId }));
      }
    }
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
  const index = details.value.findIndex((item) => (props.direction == "入库" && (!item.batchNo || !item.batchNo.trim() || !item.expiryDate)) || !item.quantity || item.quantity < 1 || item.amount < 0 || (props.direction == "出库" && (!item.reason || !item.availableQuantity || details.value.filter((row) => row.stockId == item.stockId).reduce((sum, row) => sum + Number(row.quantity || 0), 0) > item.availableQuantity)));
  if (index >= 0) {
    ElMessage.warning(`请检查第 ${index + 1} 行批号、效期、数量和金额，出库须填写原因且合计数量不能超过库存`);
    return;
  }
  saving.value = true;
  try {
    const api = editingId.value ? (props.direction == "出库" ? updateLossOut : updateInOrder) : (props.direction == "出库" ? createLossOut : createInOrder);
    const res = await api({
      ...(editingId.value ? { id: editingId.value } : {}),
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
  <el-dialog v-model="visible" :title="editingId ? '编辑单据' : title" width="1200px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div v-loading="loading" class="document-content">
      <div class="section-title"><span class="section-number">1</span>{{ direction }}信息</div>
      <div class="document-info"><CustomForm :form-data="form" :form-config="infoConfig" :gutter="24" :label-width="80" /></div>
      <div class="section-title"><span class="section-number">2</span>商品明细<el-tag class="ml-auto" size="small" type="info" effect="plain">共 {{ details.length }} 项</el-tag></div>
      <div class="product-toolbar">
        <HttpSelect v-if="visible && form[typeField] && form.warehouseId" :key="`${form[typeField]}-${form.warehouseId}`" v-model="productValue" :http-fn="getProductOptions" page-key="pageNum" page-size-key="pageSize" label="optionLabel" :value="productValueField" :option-disabled="isProductDisabled" placeholder="商品名称/简称" class="min-w-0 flex-1" :disabled="saving || loading" @change="addDetail" />
        <el-input v-else disabled placeholder="请先选择类型和仓库" class="min-w-0 flex-1" />
      </div>
      <el-table :data="details" row-key="localId" border max-height="360px" class="document-table">
        <el-table-column type="index" label="行" width="50" />
        <el-table-column prop="productName" label="商品明细" min-width="200" show-overflow-tooltip />
        <el-table-column label="批号" min-width="140"><template #default="{ row }"><el-input v-if="direction == '入库'" v-model="row.batchNo" maxlength="100" placeholder="请输入批号" /><span v-else>{{ row.batchNo }}</span></template></el-table-column>
        <el-table-column label="效期" width="160"><template #default="{ row }"><el-date-picker v-if="direction == '入库'" v-model="row.expiryDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择效期" class="!w-full" /><span v-else>{{ row.expiryDate }}</span></template></el-table-column>
        <el-table-column label="数量" width="130"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :precision="0" :max="direction == '出库' ? row.availableQuantity : undefined" controls-position="right" class="!w-full" /></template></el-table-column>
        <el-table-column v-if="direction == '出库'" label="原因" width="130"><template #default="{ row }"><el-select v-model="row.reason" placeholder="请选择"><el-option v-for="item in reasons" :key="item.value" :label="item.name" :value="item.value" /></el-select></template></el-table-column>
        <el-table-column label="金额" width="130"><template #default="{ row }"><el-input-number v-model="row.amount" :min="0" :precision="2" :controls="false" class="!w-full" /></template></el-table-column>
        <el-table-column label="操作" width="70" fixed="right"><template #default="{ $index }"><el-button link type="danger" @click="removeDetail($index)">删除</el-button></template></el-table-column>
        <template #empty><el-empty :image-size="48" description="请先搜索商品并添加明细" /></template>
      </el-table>
      <div class="section-title mt-[20px]"><span class="section-number">3</span>确认信息</div>
      <el-descriptions :column="3" direction="vertical" class="confirmation-info">
        <el-descriptions-item :label="`${direction}单号`"><span class="text-[var(--el-text-color-secondary)]">提交后生成</span></el-descriptions-item>
        <el-descriptions-item :label="`${direction}类型`">{{ types.find(item => item.value == form[typeField])?.label }}</el-descriptions-item>
        <el-descriptions-item :label="`${direction}仓库`">
          <!-- 限制长仓库名占用的宽度，仅实际溢出时展示全文提示。 -->
          <el-tooltip :disabled="!warehouseNameOverflow" :content="warehouseName" placement="top" :popper-style="{ maxWidth: '400px', overflowWrap: 'anywhere' }">
            <span class="block truncate" @mouseenter="warehouseNameOverflow = $event.currentTarget.scrollWidth > $event.currentTarget.clientWidth">{{ warehouseName }}</span>
          </el-tooltip>
        </el-descriptions-item>
        <el-descriptions-item label="库管员">{{ form.keeperName }}</el-descriptions-item>
        <el-descriptions-item label="总数量"><span class="summary-value">{{ totalQuantity }}</span></el-descriptions-item>
        <el-descriptions-item label="总金额"><span class="summary-value">{{ totalAmount }}</span></el-descriptions-item>
      </el-descriptions>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="saving" :disabled="loading" @click="submit">提交</el-button>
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
