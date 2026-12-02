<script setup>
import { computed, ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import HttpSelect from "@/components/httpSelect/httpSelect.vue";
import DocumentBarcodeScan from "./DocumentBarcodeScan.vue";
import { ElMessage } from "element-plus";
import { getEnabledWarehouseList } from "@/api/server/sjgl/reagentBaseData";
import { getInOrderProductOptions, scanInOrderStock, createInOrder, getInOrderDetail, updateInOrder } from "@/api/server/sjgl/reagentAdjustment";

const props = defineProps({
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
const barcodeScan = ref();
const saving = ref(false);
const loading = ref(false);
const warehouseNameOverflow = ref(false);
let detailId = 0;
// 退库候选按商品区分，盘盈候选按库存批次区分。
const productValueField = computed(() => form.value.inType == "1" ? "productId" : "stockId");
// 确认区域随商品明细实时汇总。
const totalQuantity = computed(() => details.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0));
// 金额按全部商品行合计并保留两位小数。
const totalAmount = computed(() => details.value.reduce((sum, item) => sum + Number(item.amount || 0), 0).toFixed(2));
// 确认区显示当前仓库名称，溢出时通过提示查看全文。
const warehouseName = computed(() => warehouses.value.find((item) => item.id == form.value.warehouseId)?.warehouseName);

// 候选接口返回完整数组，按 httpSelect 的分页协议提供商品批次选项。
const getProductOptions = async ({ keyword, pageNum, pageSize }) => {
  const res = await getInOrderProductOptions({ inType: form.value.inType, keyword });
  const start = (pageNum - 1) * pageSize;
  return { data: { list: res.data.slice(start, start + pageSize).map((item) => ({ ...item, optionLabel: `${item.productName}（${item.batchNo}）` })), total: res.data.length } };
};

// 退库和盘盈共用入库扫码接口，由后端按入库类型查询。
const scanProduct = (barcode) => scanInOrderStock({ inType: form.value.inType, warehouseId: form.value.warehouseId, barcode });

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
  form.value.inReason = "";
  changeInfo();
};

// 入库原因编码首位对应入库类型。
const infoConfig = computed(() => [
  { type: "select", prop: "inType", label: "入库类型", span: 8, labelPosition: "right", options: props.types, events: { change: changeType } },
  { type: "select", prop: "warehouseId", label: "入库仓库", span: 8, labelPosition: "right", options: warehouses.value.map((item) => ({ label: item.warehouseName, value: item.id })), events: { change: changeInfo } },
  {
    type: "select", prop: "inReason", label: "入库原因", span: 8, labelPosition: "right",
    options: props.reasons.filter((item) => item.value[0] == form.value.inType),
    attrs: { labelKey: "name", disabled: !form.value.inType, placeholder: "请选择入库原因" }
  }
]);

// 有条码的批次按条码去重，无条码的明细沿用手工候选的选择规则。
const isProductDisabled = (product) => details.value.some((item) => product.barcode
  ? item.barcode == product.barcode
  : !item.barcode && item[productValueField.value] == product[productValueField.value]);

// 选中后直接添加商品批次，并清空选择以便继续添加。
const addDetail = (rows) => {
  const product = rows[0];
  if (!product || isProductDisabled(product)) return;
  details.value.push({ ...product, localId: ++detailId, quantity: undefined, amount: 0 });
  productValue.value = undefined;
};
// 删除草稿行后汇总自动更新。
const removeDetail = (index) => { details.value.splice(index, 1); };

// 新建清空草稿，编辑读取最新入库单据。
const open = async (id) => {
  editingId.value = id;
  form.value = { inType: "", warehouseId: undefined, keeperName: "", inReason: "" };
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
      const result = await getInOrderDetail(id);
      if (result.code != 200) return;
      const order = result.data;
      form.value = { inType: order.inType, warehouseId: order.warehouseId, keeperName: order.keeperName, inReason: order.inReason };
      details.value = order.details.map((item) => ({ ...item, localId: ++detailId }));
    }
  } finally {
    loading.value = false;
  }
};

// 校验入库商品明细后一次提交整张单据。
const submit = async () => {
  if (saving.value || loading.value || barcodeScan.value?.scanning) return;
  if (!form.value.inType || !form.value.warehouseId) {
    ElMessage.warning("请选择类型和仓库");
    return;
  }
  if (!details.value.length) {
    ElMessage.warning("请至少添加一行商品");
    return;
  }
  const index = details.value.findIndex((item) => !item.batchNo || !item.batchNo.trim() || !item.expiryDate || !item.quantity || item.quantity < 1 || item.amount < 0);
  if (index >= 0) {
    ElMessage.warning(`请检查第 ${index + 1} 行批号、效期、数量和金额`);
    return;
  }
  saving.value = true;
  try {
    const api = editingId.value ? updateInOrder : createInOrder;
    const res = await api({
      ...(editingId.value ? { id: editingId.value } : {}),
      ...form.value,
      details: details.value.map((item) => ({ productId: item.productId, batchNo: item.batchNo.trim(), expiryDate: item.expiryDate, quantity: item.quantity, unit: item.unit, amount: item.amount, barcode: item.barcode }))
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
  <el-dialog v-model="visible" :title="editingId ? '编辑单据' : '新建单据'" width="min(1440px, calc(100% - 32px))" append-to-body destroy-on-close :close-on-click-modal="false">
    <div v-loading="loading" class="document-content">
      <div class="section-title"><span class="section-number">1</span>入库信息</div>
      <div class="document-info"><CustomForm :form-data="form" :form-config="infoConfig" :gutter="24" :label-width="80" /></div>
      <div class="section-title"><span class="section-number">2</span>商品明细<el-tag class="ml-auto" size="small" type="info" effect="plain">共 {{ details.length }} 项</el-tag></div>
      <DocumentBarcodeScan v-if="visible" ref="barcodeScan" :key="`${form.inType}-${form.warehouseId}`" :disabled="!form.inType || !form.warehouseId || saving || loading" :scan="scanProduct" :is-product-disabled="isProductDisabled" duplicate-message="该条码已添加，请在明细中调整数量" empty-message="未找到此条码对应的入库批次" @add="addDetail([$event])">
        <HttpSelect v-if="visible && form.inType && form.warehouseId" :key="`${form.inType}-${form.warehouseId}`" v-model="productValue" :http-fn="getProductOptions" page-key="pageNum" page-size-key="pageSize" label="optionLabel" :value="productValueField" :option-disabled="isProductDisabled" placeholder="商品名称/简称" class="min-w-0 flex-1" :disabled="saving || loading" @change="addDetail" />
        <el-input v-else disabled placeholder="请先选择类型和仓库" class="min-w-0 flex-1" />
      </DocumentBarcodeScan>
      <el-table :data="details" row-key="localId" border max-height="360px" class="document-table">
        <el-table-column type="index" label="行" width="50" />
        <el-table-column prop="productName" label="商品明细" min-width="200" show-overflow-tooltip />
        <!-- 修改批号或效期后清除原批次的条码。 -->
        <el-table-column label="批号" min-width="140"><template #default="{ row }"><el-input v-model="row.batchNo" maxlength="100" placeholder="请输入批号" @change="row.barcode = undefined" /></template></el-table-column>
        <el-table-column label="效期" width="160"><template #default="{ row }"><el-date-picker v-model="row.expiryDate" type="date" value-format="YYYY-MM-DD" placeholder="请选择效期" class="!w-full" @change="row.barcode = undefined" /></template></el-table-column>
        <el-table-column label="数量" width="130"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :precision="0" controls-position="right" class="!w-full" /></template></el-table-column>
        <el-table-column prop="barcode" label="盒/批条码" min-width="140" show-overflow-tooltip />
        <el-table-column label="金额" width="130"><template #default="{ row }"><el-input-number v-model="row.amount" :min="0" :precision="2" :controls="false" class="!w-full" /></template></el-table-column>
        <el-table-column label="操作" width="70" fixed="right"><template #default="{ $index }"><el-button link type="danger" @click="removeDetail($index)">删除</el-button></template></el-table-column>
        <template #empty><el-empty :image-size="48" description="请先搜索商品并添加明细" /></template>
      </el-table>
      <div class="section-title mt-[20px]"><span class="section-number">3</span>确认信息</div>
      <el-descriptions :column="3" direction="vertical" class="confirmation-info">
        <el-descriptions-item label="入库单号"><span class="text-[var(--el-text-color-secondary)]">提交后生成</span></el-descriptions-item>
        <el-descriptions-item label="入库类型">{{ types.find(item => item.value == form.inType)?.label }}</el-descriptions-item>
        <el-descriptions-item label="入库仓库">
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
      <el-button type="primary" :loading="saving" :disabled="loading || barcodeScan?.scanning" @click="submit">提交</el-button>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
@use "./document-dialog";
</style>
