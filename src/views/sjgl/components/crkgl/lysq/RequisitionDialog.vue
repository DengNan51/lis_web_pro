<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { Delete } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import HttpSelect from "@/components/httpSelect/httpSelect.vue";
import { getProductPage } from "@/api/server/sjgl/reagentBaseData";
import { createRequisition, updateRequisition, getRequisitionDetail, getAvailableStock, getCombinationPackages, getPackageItems, getProductInstruments } from "@/api/server/sjgl/reagentRequisition";

const emit = defineEmits(["submit"]);
const visible = ref(false);
const mode = ref("product");
const editingId = ref(null);
const form = ref({ packageId: "" });
const productId = ref("");
const items = ref([]);
const packages = ref([]);
const saving = ref(false);
const initializing = ref(false);
const loading = ref(false);
let requestVersion = 0;

// 同一商品的批次按效期排序，无效期的批次排在最后。
const compareExpiry = (left, right) => {
  if (!left.expiryDate && right.expiryDate) return 1;
  if (left.expiryDate && !right.expiryDate) return -1;
  if (left.expiryDate && right.expiryDate && left.expiryDate != right.expiryDate) {
    return left.expiryDate.localeCompare(right.expiryDate);
  }
  return String(left.stockId).localeCompare(String(right.stockId), undefined, { numeric: true });
};

// 商品和套餐均遵循 FEFO；多个套餐项目共用批次剩余库存。
const allocate = () => {
  const used = new Map();
  for (const row of items.value) {
    const stocks = [...new Map(row.stocks
      .filter((stock) => stock.stockId && (!row.isPackage || stock.instrumentId == row.instrumentId))
      .map((stock) => [String(stock.stockId), stock])).values()].sort(compareExpiry);
    row.availableQuantity = 0;
    row.allocations = [];
    let remaining = row.quantity;
    for (const stock of stocks) {
      const key = String(stock.stockId);
      if (!used.has(key)) used.set(key, 0);
      const availableQuantity = Math.max(0, stock.availableQuantity - used.get(key));
      row.availableQuantity += availableQuantity;
      const quantity = Math.min(remaining, availableQuantity);
      if (quantity > 0) {
        row.allocations.push({ stockId: stock.stockId, batchNo: stock.batchNo, expiryDate: stock.expiryDate, itemId: stock.itemId, quantity });
        used.set(key, used.get(key) + quantity);
        remaining -= quantity;
      }
    }
  }
};

// 删除明细后重新分配 FEFO 库存，释放该商品占用的批次。
const removeItem = (index) => {
  if (saving.value) return;
  items.value.splice(index, 1);
  allocate();
};

// 已添加商品禁止重复选择，删除明细后自动恢复可选。
const isProductDisabled = (product) => items.value.some((item) => item.productId == product.id);

// 选中商品后加载完整库存批次和关联仪器，不改动已有明细。
const addProduct = async ([product]) => {
  if (!product || loading.value || saving.value) return;
  productId.value = "";
  if (isProductDisabled(product)) return;
  const version = ++requestVersion;
  loading.value = true;
  try {
    const [stockRes, instrumentRes] = await Promise.all([
      getAvailableStock({ keyword: product.productCode }),
      getProductInstruments(product.id)
    ]);
    if (version != requestVersion || !visible.value) return;
    items.value.push({
        productId: product.id,
        productName: product.productName,
        productCode: product.productCode,
        packageUnit: product.packageUnit,
        quantity: 0,
        instrumentId: "",
        instruments: instrumentRes.data,
        // 库存接口的 id/quantity 转为申领明细需要的 stockId/availableQuantity。
        stocks: stockRes.data.filter((stock) => stock.productId == product.id)
          .map((stock) => ({ ...stock, stockId: stock.id, availableQuantity: stock.quantity })),
        allocations: [],
        availableQuantity: 0
    });
    allocate();
  } finally {
    if (version == requestVersion) loading.value = false;
  }
};

// 套餐按检测项目和商品展开，仪器只能选择该项目与试剂共同关联的仪器。
const loadPackage = async () => {
  const version = ++requestVersion;
  items.value = [];
  if (!form.value.packageId) {
    loading.value = false;
    return;
  }
  loading.value = true;
  try {
    const res = await getPackageItems(form.value.packageId);
    if (version != requestVersion || !visible.value) return;
    const products = new Map();
    for (const project of res.data) {
      for (const stock of project.stocks || []) {
        if (!stock.stockId || Number(stock.availableQuantity) <= 0) continue;
        const key = String(stock.productId);
        if (!products.has(key)) {
          products.set(key, {
            productId: stock.productId, productName: stock.productName,
            productCode: stock.productCode, packageUnit: stock.packageUnit,
            quantity: 0, instrumentId: "", stocks: [], instruments: [],
            allocations: [], availableQuantity: 0, isPackage: true
          });
        }
        products.get(key).stocks.push({ ...stock, itemId: project.itemId });
      }
    }
    for (const row of products.values()) {
      row.instruments = [...new Map(row.stocks.map((stock) => [String(stock.instrumentId), { id: stock.instrumentId, tname: stock.instrumentName }])).values()];
      if (row.instruments.length == 1) row.instrumentId = row.instruments[0].id;
    }
    items.value = [...products.values()];
    allocate();
    if (res.data.some((project) => !project.stocks.length)) ElMessage.warning("部分检测项目未配置关联试剂");
  } finally {
    if (version == requestVersion) loading.value = false;
  }
};

// 切换申领方式时清空前一种方式的明细，避免混合提交。
const changeMode = () => {
  ++requestVersion;
  loading.value = false;
  items.value = [];
  productId.value = "";
  form.value.packageId = "";
};

// 新建申请重置表单，套餐选项只读取真实接口数据。
const open = async (row) => {
  const version = ++requestVersion;
  visible.value = true;
  initializing.value = true;
  loading.value = false;
  mode.value = "product";
  editingId.value = row?.id || null;
  form.value = { packageId: "" };
  productId.value = "";
  items.value = [];
  packages.value = [];
  try {
    const [res, detail] = await Promise.all([
      getCombinationPackages(),
      row?.id ? getRequisitionDetail(row.id) : Promise.resolve(null)
    ]);
    if (version != requestVersion || !visible.value) return;
    packages.value = res.data;
    if (detail) {
      if (detail.data.status != "1") {
        visible.value = false;
        ElMessage.warning("该领用单已不是待审批状态，请刷新列表");
        emit("submit");
        return;
      }
      // 历史明细未保存套餐项目，按商品和申领仪器合并批次回填。
      const groups = new Map();
      for (const item of detail.data.items || []) {
        const key = `${item.productId}:${item.instrumentId || ""}`;
        if (!groups.has(key)) groups.set(key, { ...item, quantity: 0 });
        groups.get(key).quantity += Number(item.quantity);
      }
      const rows = await Promise.all([...groups.values()].map(async (item) => {
        const [stocks, instruments] = await Promise.all([
          getAvailableStock({ keyword: item.productCode }), getProductInstruments(item.productId)
        ]);
        return {
          ...item,
          instruments: instruments.data,
          stocks: stocks.data.filter((stock) => stock.productId == item.productId)
            .map((stock) => ({ ...stock, stockId: stock.id, availableQuantity: stock.quantity })),
          allocations: [], availableQuantity: 0
        };
      }));
      if (version != requestVersion || !visible.value) return;
      items.value = rows;
      allocate();
    }
  } finally {
    if (version == requestVersion) initializing.value = false;
  }
};

// 关闭弹窗使在途查询失效，不允许下一次打开时写入旧数据。
const close = () => {
  ++requestVersion;
  loading.value = false;
  initializing.value = false;
};

// 只提交数量大于零的商品，FEFO 分配必须覆盖全部申领数量。
const selectedItems = computed(() => items.value.filter((item) => item.quantity > 0));
const canSubmit = computed(() => !initializing.value && !loading.value && !saving.value &&
  selectedItems.value.length > 0 && selectedItems.value.every((item) =>
    Number.isInteger(item.quantity) && item.allocations.reduce((sum, stock) => sum + stock.quantity, 0) == item.quantity &&
    item.instrumentId &&
    (!item.instrumentId || item.instruments.some((instrument) => instrument.id == item.instrumentId))
  )
);

// 按分配结果提交库存批次，后端取当前登录用户作为申领人。
const submit = async () => {
  allocate();
  if (!canSubmit.value) return;
  const payloadItems = selectedItems.value.flatMap((item) => item.allocations.map((stock) => ({
    stockId: stock.stockId,
    quantity: stock.quantity,
    instrumentId: item.instrumentId || undefined,
    itemId: stock.itemId
  })));
  if (payloadItems.length > 100) {
    ElMessage.warning("单次最多申领100条商品批次，请分批申领");
    return;
  }
  saving.value = true;
  try {
    const data = {
      packageId: mode.value == "package" ? form.value.packageId : undefined,
      items: payloadItems
    };
    if (editingId.value) await updateRequisition(editingId.value, data);
    else await createRequisition(data);
    ElMessage.success(editingId.value ? "修改成功" : "申领成功");
    visible.value = false;
    emit("submit");
  } finally {
    saving.value = false;
  }
};

onBeforeUnmount(close);
defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="editingId ? '修改领用申请' : '新建领用申请'" width="min(1000px, 94vw)" append-to-body destroy-on-close :close-on-click-modal="false" :show-close="!saving" :close-on-press-escape="!saving" @close="close">
    <div v-loading="initializing">
      <el-tabs v-model="mode" @tab-change="changeMode">
        <el-tab-pane label="按商品申领" name="product" :disabled="initializing || saving" />
        <el-tab-pane label="按套餐申领" name="package" :disabled="initializing || saving" />
      </el-tabs>
      <!-- 商品不按专业组筛选，打开弹窗即可查询。 -->
      <HttpSelect v-if="mode == 'product'" v-model="productId" :http-fn="getProductPage" list-name="records" page-key="pageNum" page-size-key="pageSize" label="productName" value="id" pre-load :option-disabled="isProductDisabled" clearable placeholder="请选择商品，可输入名称、编码或简称查询" :disabled="initializing || saving || loading" @change="addProduct" />
      <div v-else class="flex items-center gap-[12px]">
        <span>选择项目套餐</span>
        <el-select v-model="form.packageId" placeholder="请选择项目套餐" clearable :disabled="initializing || saving" class="!w-[300px]" @change="loadPackage">
          <el-option v-for="item in packages" :key="item.id" :label="item.tname" :value="item.id" />
        </el-select>
      </div>
      <div class="details-heading">申领明细 <span>{{ items.length }}</span></div>
      <div v-loading="loading" class="details-list">
        <div v-for="(item, index) in items" :key="item.productId + ':' + (item.instrumentId || '')" class="product-card">
          <div class="product-card__top">
            <div class="product-card__info">
              <div class="product-card__name">{{ item.productName }}</div>
              <div class="product-card__meta"><span>{{ item.productCode }}</span><span>可用库存 <strong>{{ item.availableQuantity }}</strong> {{ item.packageUnit }}</span></div>
            </div>
            <el-tooltip content="删除明细" placement="top">
              <el-button class="remove-item" type="danger" plain :icon="Delete" :disabled="saving" aria-label="删除明细" @click="removeItem(index)" />
            </el-tooltip>
          </div>
          <div class="product-card__controls">
            <div class="product-card__field">
              <span class="field-label">申领仪器</span>
              <el-select v-model="item.instrumentId" placeholder="请选择仪器" clearable :disabled="saving" class="instrument-select" @change="allocate">
                <el-option v-for="instrument in item.instruments" :key="instrument.id" :label="instrument.tname" :value="instrument.id" />
              </el-select>
            </div>
            <div class="product-card__field">
              <span class="field-label">申领数量</span>
              <el-input-number v-model="item.quantity" :min="0" :max="Math.max(item.quantity || 0, item.availableQuantity)" :precision="0" :disabled="saving" class="!w-[140px]" @change="allocate" />
              <span class="unit-label">{{ item.packageUnit }}</span>
            </div>
          </div>
          <div v-if="item.allocations.length || item.quantity > item.availableQuantity" class="allocation">
            <span class="allocation__label">智能分配</span>
            <div v-if="item.allocations.length" class="allocation__batches">
              <div v-for="stock in item.allocations" :key="stock.stockId" class="allocation__batch">
                <span>批号 {{ stock.batchNo }} · {{ stock.quantity }} {{ item.packageUnit }}</span>
                <span>有效期 {{ stock.expiryDate || '未设置' }}</span>
              </div>
            </div>
            <span v-if="item.quantity > item.availableQuantity" class="allocation__warning">可用库存不足</span>
          </div>
        </div>
        <div v-if="!items.length && !loading" class="py-[32px] text-center text-[#8c8c8c]">暂无申领明细</div>
      </div>
      <div class="mt-[12px] text-[#8c8c8c]">遵循FEFO原则，先到期先出</div>
    </div>
    <template #footer>
      <el-button :disabled="saving" @click="visible = false">取消</el-button>
      <el-button type="primary" :disabled="!canSubmit" :loading="saving" @click="submit">{{ editingId ? "保存修改" : "提交申领单" }}</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.details-heading { display: flex; align-items: center; gap: 8px; margin: 18px 0 12px; color: #303133; font-weight: 600; }
.details-heading span { padding: 1px 7px; border-radius: 10px; background: #eef3ff; color: #409eff; font-size: 12px; }
.details-list { max-height: min(450px, 48vh); min-height: 100px; overflow: auto; padding-right: 6px; }
.product-card { position: relative; display: grid; grid-template-columns: minmax(160px, 1fr) auto; align-items: center; gap: 12px 24px; margin-bottom: 10px; padding: 16px 58px 16px 18px; border: 1px solid #e5eaf2; border-radius: 6px; background: #fff; }
.product-card__top { min-width: 0; }
.product-card__info { min-width: 0; }
.product-card__name { color: #303133; font-size: 15px; font-weight: 600; overflow-wrap: anywhere; }
.product-card__meta { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 6px; color: #909399; font-size: 13px; overflow-wrap: anywhere; }
.product-card__meta strong { color: #303133; font-weight: 600; }
.product-card__controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; }
.product-card__field { display: flex; align-items: center; gap: 8px; }
.field-label { flex-shrink: 0; color: #606266; }
.instrument-select { width: 180px; }
.unit-label { color: #606266; }
.remove-item { position: absolute; top: 14px; right: 14px; width: 30px; height: 30px; margin: 0; padding: 0; border-radius: 4px; }
.allocation { grid-column: 1 / -1; display: flex; align-items: flex-start; gap: 12px; padding-top: 10px; border-top: 1px solid #f0f2f5; font-size: 13px; }
.allocation__label { flex-shrink: 0; color: #909399; }
.allocation__batches { display: flex; flex-wrap: wrap; gap: 6px 16px; min-width: 0; }
.allocation__batch { display: flex; flex-wrap: wrap; gap: 4px 12px; color: #606266; overflow-wrap: anywhere; }
.allocation__batch + .allocation__batch { padding-left: 16px; border-left: 1px solid #e5e6eb; }
.allocation__warning { color: #f56c6c; }
@media (max-width: 900px) {
  .product-card { grid-template-columns: minmax(0, 1fr); }
  .product-card__controls { grid-column: 1; }
}
@media (max-width: 600px) {
  .product-card__controls { align-items: flex-start; flex-direction: column; }
  .instrument-select { width: min(180px, 48vw); }
  .allocation__batch + .allocation__batch { padding-left: 0; border-left: 0; }
}
</style>
