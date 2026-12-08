<script setup>
import { computed, ref } from "vue";
import Big from "big.js";
import CustomForm from "@/components/CustomForm/index.vue";
import HttpSelect from "@/components/httpSelect/httpSelect.vue";
import DocumentBarcodeScan from "./DocumentBarcodeScan.vue";
import { ElMessage } from "element-plus";
import { getEnabledWarehouseList } from "@/api/server/sjgl/reagentBaseData";
import { getLossOutProductOptions, scanLossOutStock, createLossOut, getLossOutDetail, updateLossOut } from "@/api/server/sjgl/reagentAdjustment";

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
// 确认区域随商品明细实时汇总。
const totalQuantity = computed(() => details.value.reduce((sum, item) => sum + Number(item.quantity || 0), 0));
// 单行金额由库存单价和出库数量计算，缺少单价或数量时留空。
const getAmount = (item) => item.unitPrice == null || !item.quantity ? null : new Big(item.unitPrice).times(item.quantity).toFixed(2);
// 所有明细都有金额时才显示单据合计。
const totalAmount = computed(() => {
  const amounts = details.value.map(getAmount);
  if (amounts.some((amount) => amount == null)) return "—";
  return amounts.reduce((sum, amount) => sum.plus(amount), new Big(0)).toFixed(2);
});
// 确认区显示当前仓库名称，溢出时通过提示查看全文。
const warehouseName = computed(() => warehouses.value.find((item) => item.id == form.value.warehouseId)?.warehouseName);

// 候选接口返回完整数组，按 httpSelect 的分页协议提供商品批次选项。
const getProductOptions = async ({ keyword, pageNum, pageSize }) => {
  const res = await getLossOutProductOptions({ outType: form.value.outType, keyword, warehouseId: form.value.warehouseId });
  const start = (pageNum - 1) * pageSize;
  return { data: { list: res.data.slice(start, start + pageSize).map((item) => ({ ...item, optionLabel: `${item.productName}（${item.batchNo}）` })), total: res.data.length } };
};

// 出库扫码按所选仓库查询该条码对应的库存。
const scanProduct = (barcode) => scanLossOutStock({ barcode, warehouseId: form.value.warehouseId });

// 类型或仓库变化后清空明细，避免提交其他仓库的库存。
const changeInfo = () => {
  details.value = [];
  productValue.value = undefined;
  warehouseNameOverflow.value = false;
  const warehouse = warehouses.value.find((item) => item.id == form.value.warehouseId);
  form.value.keeperName = warehouse ? warehouse.managerName : "";
};
// 出库原因在商品明细中填写。
const infoConfig = computed(() => [
  { type: "select", prop: "outType", label: "出库类型", span: 12, labelPosition: "right", options: props.types, events: { change: changeInfo } },
  { type: "select", prop: "warehouseId", label: "出库仓库", span: 12, labelPosition: "right", options: warehouses.value.map((item) => ({ label: item.warehouseName, value: item.id })), events: { change: changeInfo } }
]);

// 已添加的候选不可重复选择，删除明细后自动恢复可选。
const isProductDisabled = (product) => details.value.some((item) => item.stockId == product.stockId);

// 选中后直接添加商品批次，并清空选择以便继续添加。
const addDetail = (rows) => {
  const product = rows[0];
  if (!product || isProductDisabled(product)) return;
  details.value.push({ ...product, localId: ++detailId, availableQuantity: product.quantity, quantity: undefined, reason: "" });
  productValue.value = undefined;
};

// 删除草稿行后汇总自动更新。
const removeDetail = (index) => { details.value.splice(index, 1); };

// 新建清空草稿；编辑读取最新单据，并以当前库存校验出库数量。
const open = async (id) => {
  editingId.value = id;
  form.value = { outType: "", warehouseId: undefined, keeperName: "" };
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
      const result = await getLossOutDetail(id);
      if (result.code != 200) return;
      const order = result.data;
      form.value = { outType: order.outType, warehouseId: order.warehouseId, keeperName: order.keeperName };
      const stocks = await getLossOutProductOptions({ outType: order.outType, warehouseId: order.warehouseId });
      if (stocks.code != 200) return;
      details.value = order.details.map((item) => {
        const stock = stocks.data.find((stock) => stock.stockId == item.stockId);
        return { ...item, localId: ++detailId, availableQuantity: stock?.quantity, unitPrice: stock?.unitPrice };
      });
    }
  } finally {
    loading.value = false;
  }
};

// 一张单据一次提交所有明细，同一库存的重复行按合计数量校验。
const submit = async () => {
  if (saving.value || loading.value || barcodeScan.value?.scanning) return;
  if (!form.value.outType || !form.value.warehouseId) {
    ElMessage.warning("请选择类型和仓库");
    return;
  }
  if (!details.value.length) {
    ElMessage.warning("请至少添加一行商品");
    return;
  }
  // 按明细顺序提示首个未通过的校验。
  for (const [index, item] of details.value.entries()) {
    if (!item.quantity || item.quantity < 1) {
      ElMessage.warning(`第 ${index + 1} 行出库数量必须大于等于 1`);
      return;
    }
    if (!item.reason) {
      ElMessage.warning(`请选择第 ${index + 1} 行的出库原因`);
      return;
    }
    const stockQuantity = details.value.filter((row) => row.stockId == item.stockId).reduce((sum, row) => sum + Number(row.quantity || 0), 0);
    if (!item.availableQuantity || stockQuantity > item.availableQuantity) {
      ElMessage.warning(`第 ${index + 1} 行所选库存的出库数量合计超过可用库存`);
      return;
    }
  }
  saving.value = true;
  try {
    const api = editingId.value ? updateLossOut : createLossOut;
    const res = await api({
      ...(editingId.value ? { id: editingId.value } : {}),
      ...form.value,
      details: details.value.map((item) => ({ stockId: item.stockId, barcode: item.barcode, quantity: item.quantity, reason: item.reason }))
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
      <div class="section-title"><span class="section-number">1</span>出库信息</div>
      <div class="document-info"><CustomForm :form-data="form" :form-config="infoConfig" :gutter="24" :label-width="80" /></div>
      <div class="section-title"><span class="section-number">2</span>商品明细<el-tag class="ml-auto" size="small" type="info" effect="plain">共 {{ details.length }} 项</el-tag></div>
      <DocumentBarcodeScan v-if="visible" ref="barcodeScan" :key="`${form.outType}-${form.warehouseId}`" :disabled="!form.outType || !form.warehouseId || saving || loading" :scan="scanProduct" :is-product-disabled="isProductDisabled" duplicate-message="该库存已添加，请在明细中调整数量" empty-message="当前仓库未找到此条码对应的库存" @add="addDetail([$event])">
        <HttpSelect v-if="visible && form.outType && form.warehouseId" :key="`${form.outType}-${form.warehouseId}`" v-model="productValue" :http-fn="getProductOptions" page-key="pageNum" page-size-key="pageSize" label="optionLabel" value="stockId" :option-disabled="isProductDisabled" placeholder="商品名称/简称" class="min-w-0 flex-1" :disabled="saving || loading" @change="addDetail" />
        <el-input v-else disabled placeholder="请先选择类型和仓库" class="min-w-0 flex-1" />
      </DocumentBarcodeScan>
      <el-table :data="details" row-key="localId" border max-height="360px" class="document-table">
        <el-table-column type="index" label="行" width="50" />
        <el-table-column prop="productName" label="商品明细" min-width="200" show-overflow-tooltip />
        <el-table-column prop="batchNo" label="批号" min-width="180" show-overflow-tooltip />
        <el-table-column prop="expiryDate" label="效期" width="160" />
        <el-table-column label="数量" width="130"><template #default="{ row }"><el-input-number v-model="row.quantity" :min="1" :precision="0" :max="row.availableQuantity" controls-position="right" class="!w-full" /></template></el-table-column>
        <el-table-column prop="availableQuantity" label="库存数量" width="100" />
        <el-table-column prop="barcode" label="盒/批条码" min-width="140" show-overflow-tooltip />
        <el-table-column label="原因" width="130"><template #default="{ row }"><el-select v-model="row.reason" placeholder="请选择"><el-option v-for="item in reasons" :key="item.value" :label="item.name" :value="item.value" /></el-select></template></el-table-column>
        <el-table-column label="单价" width="100"><template #default="{ row }">{{ row.unitPrice == null ? '—' : Number(row.unitPrice).toFixed(2) }}</template></el-table-column>
        <el-table-column label="金额" width="130"><template #default="{ row }">{{ getAmount(row) ?? '—' }}</template></el-table-column>
        <el-table-column label="操作" width="70" fixed="right"><template #default="{ $index }"><el-button link type="danger" @click="removeDetail($index)">删除</el-button></template></el-table-column>
        <template #empty><el-empty :image-size="48" description="请先搜索商品并添加明细" /></template>
      </el-table>
      <div class="section-title mt-[20px]"><span class="section-number">3</span>确认信息</div>
      <el-descriptions :column="3" direction="vertical" class="confirmation-info">
        <el-descriptions-item label="出库单号"><span class="text-[var(--el-text-color-secondary)]">提交后生成</span></el-descriptions-item>
        <el-descriptions-item label="出库类型">{{ types.find(item => item.value == form.outType)?.label }}</el-descriptions-item>
        <el-descriptions-item label="出库仓库">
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
