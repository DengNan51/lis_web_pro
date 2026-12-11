<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { Delete } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import HttpSelect from "@/components/httpSelect/httpSelect.vue";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl.js";
import { getBusinessPermissionByCode } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { getProductPage } from "@/api/server/sjgl/reagentBaseData";
import { createRequisition, updateRequisition, getRequisitionDetail, getAvailableStock, getCombinationPackages, getPackageItems, getProductInstruments } from "@/api/server/sjgl/reagentRequisition";

const emit = defineEmits(["submit"]);
const visible = ref(false);
const mode = ref("product");
const editingId = ref(null);
const form = ref({ packageId: "" });
const applyUserId = ref("");
const currentUser = JSON.parse(localStorage.getItem("user-info") || "{}").data;
const applicantLocked = ref(true);
const productId = ref("");
const items = ref([]);
const packages = ref([]);
const missingProjects = ref([]);
const saving = ref(false);
const initializing = ref(false);
const loading = ref(false);
// 超库存预警只展示在当前正在输入数量的明细行。
const activeQuantityItem = ref();
const editDrafts = new Map();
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
      .filter((stock) => stock.stockId && (!row.isPackage || !row.instrumentId || stock.instrumentId == row.instrumentId))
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
        row.allocations.push({ stockId: stock.stockId, batchNo: stock.batchNo, expiryDate: stock.expiryDate, warehouseName: stock.warehouseName, itemId: stock.itemId, quantity });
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

const requiresInstrument = (item) => ['1', '3'].includes(String(item.category));
// 同一商品的不同明细不能选择同一台仪器；其他商品不受影响。
const isInstrumentUsed = (item, instrumentId) => items.value.some((row) =>
  row !== item && row.productId == item.productId && row.instrumentId && row.instrumentId == instrumentId
);
// 优先保留其他行已分配库存，未确认的输入数量不占用其他行库存。
const maxQuantity = (item) => {
  const stocks = new Map(item.stocks.filter((stock) => stock.stockId).map((stock) => [String(stock.stockId), stock]));
  const total = [...stocks.values()].reduce((sum, stock) => sum + Number(stock.availableQuantity || 0), 0);
  const other = items.value.filter((row) => row !== item && row.productId == item.productId)
    .reduce((sum, row) => sum + row.allocations.reduce((quantity, stock) => quantity + stock.quantity, 0), 0);
  return Math.max(0, total - other);
};
// 输入和加减按钮统一在数量变更时校验，超库存则提示并调整为最大可申领量。
const normalizeQuantity = (item) => {
  const maximum = maxQuantity(item);
  if (item.quantity > maximum) {
    ElMessage.warning(`${item.productName}：超出可用总库存，申领数量已调整为 ${maximum}${item.packageUnit || ''}`);
    item.quantity = maximum;
  }
  allocate();
};
// 选中商品后加载完整库存批次和关联仪器，不改动已有明细。
const addProduct = async ([product]) => {
  if (!product || loading.value || saving.value) return;
  productId.value = "";
  const version = ++requestVersion;
  loading.value = true;
  try {
    const [stockRes, instrumentRes] = await Promise.all([
      getAvailableStock({ productId: product.id, requisitionId: editingId.value || undefined }),
      getProductInstruments(product.id)
    ]);
    if (version != requestVersion || !visible.value) return;
    items.value.push({
        productId: product.id,
        productName: product.productName,
        productCode: product.productCode,
        category: product.category,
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
  missingProjects.value = [];
  if (!form.value.packageId) {
    loading.value = false;
    return;
  }
  loading.value = true;
  try {
    const res = await getPackageItems(form.value.packageId, editingId.value || undefined);
    if (version != requestVersion || !visible.value) return;
    const products = new Map();
    for (const project of res.data) {
      for (const stock of project.stocks || []) {
        const key = String(stock.productId);
        if (!products.has(key)) {
          products.set(key, {
            productId: stock.productId, productName: stock.productName,
            productCode: stock.productCode, category: stock.category, packageUnit: stock.packageUnit,
            quantity: 0, instrumentId: "", stocks: [], instruments: [],
            allocations: [], availableQuantity: 0, isPackage: true, projectNames: []
          });
        }
        const entry = products.get(key);
        if (project.itemName && !entry.projectNames.includes(project.itemName)) {
          entry.projectNames.push(project.itemName);
        }
        entry.stocks.push({ ...stock, itemId: project.itemId });
      }
    }
    for (const row of products.values()) {
      row.instruments = [...new Map(row.stocks.map((stock) => [String(stock.instrumentId), { id: stock.instrumentId, tname: stock.instrumentName }])).values()];
      if (row.instruments.length == 1) row.instrumentId = row.instruments[0].id;
    }
    items.value = [...products.values()];
    allocate();
    missingProjects.value = res.data.filter((project) => !project.stocks?.length);
  } finally {
    if (version == requestVersion) loading.value = false;
  }
};

// 编辑时按申领方式保存明细，切回时恢复本次编辑进度。
const changeMode = (nextMode) => {
  if (initializing.value) return;
  ++requestVersion;
  if (editingId.value) {
    const previousMode = nextMode == "product" ? "package" : "product";
    editDrafts.set(previousMode, {
      items: items.value,
      missingProjects: missingProjects.value,
      packageId: loading.value ? "" : form.value.packageId
    });
  }
  const draft = editDrafts.get(nextMode);
  loading.value = false;
  items.value = draft ? draft.items : [];
  missingProjects.value = draft ? draft.missingProjects : [];
  productId.value = "";
  form.value.packageId = draft ? draft.packageId : "";
  activeQuantityItem.value = undefined;
};

// 新建申请重置表单，套餐选项只读取真实接口数据。
const open = async (row) => {
  const version = ++requestVersion;
  editDrafts.clear();
  visible.value = true;
  initializing.value = true;
  loading.value = false;
  mode.value = "product";
  editingId.value = row?.id || null;
  form.value = { packageId: "" };
  applyUserId.value = currentUser.userId;
  applicantLocked.value = true;
  productId.value = "";
  items.value = [];
  packages.value = [];
  missingProjects.value = [];
  try {
    const [res, detail, params] = await Promise.all([
      getCombinationPackages(),
      row?.id ? getRequisitionDetail(row.id) : Promise.resolve(null),
      getBusinessPermissionByCode(["sjgl_005"])
    ]);
    if (version != requestVersion || !visible.value) return;
    packages.value = res.data;
    // 参数开启时固定当前登录人，关闭后允许选择申领人。
    applicantLocked.value = params.data.sjgl_005.paramValue == "1";
    if (detail) {
      // 待审批和已驳回单均允许修改，详情状态用于校验列表数据是否已过期。
      if (detail.data.status != "1" && detail.data.status != "3") {
        visible.value = false;
        ElMessage.warning("该领用单已不是待审批或已驳回状态，请刷新列表");
        emit("submit");
        return;
      }
      // 套餐申请使用项目关联库存回填，保留原申请数量，不重新生成套餐商品。
      const isPackage = !!detail.data.packageId;
      form.value.packageId = detail.data.packageId;
      const packageItems = isPackage ? await getPackageItems(form.value.packageId, editingId.value) : null;
      if (version != requestVersion || !visible.value) return;
      mode.value = isPackage ? "package" : "product";
      if (isPackage) missingProjects.value = packageItems.data.filter((project) => !project.stocks?.length);
      // 同一商品和申领仪器的多个批次合并为一条编辑明细。
      const groups = new Map();
      for (const item of detail.data.items || []) {
        const key = `${item.productId}:${item.instrumentId || ""}`;
        if (!groups.has(key)) groups.set(key, { ...item, quantity: 0 });
        groups.get(key).quantity += Number(item.quantity);
      }
      const rows = await Promise.all([...groups.values()].map(async (item) => {
        const [stocks, instruments] = await Promise.all([
          getAvailableStock({ productId: item.productId, requisitionId: editingId.value }), getProductInstruments(item.productId)
        ]);
        const packageStocks = isPackage ? packageItems.data.flatMap((project) =>
          project.stocks.filter((stock) => stock.productId == item.productId)
            .map((stock) => ({ ...stock, itemId: project.itemId }))
        ) : [];
        const projectNames = isPackage ? [...new Set(packageItems.data
          .filter((project) => (project.stocks || []).some((stock) => stock.productId == item.productId))
          .map((project) => project.itemName)
          .filter(Boolean))] : [];
        return {
          ...item,
          isPackage,
          projectNames,
          instruments: isPackage ? [...new Map(packageStocks.map((stock) => [String(stock.instrumentId), { id: stock.instrumentId, tname: stock.instrumentName }])).values()] : instruments.data,
          stocks: isPackage ? packageStocks : stocks.data.filter((stock) => stock.productId == item.productId)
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
  (editingId.value || applyUserId.value) &&
  selectedItems.value.length > 0 && selectedItems.value.every((item) =>
    Number.isInteger(item.quantity) && item.allocations.reduce((sum, stock) => sum + stock.quantity, 0) == item.quantity &&
    (!requiresInstrument(item) || item.instrumentId) &&
    (!item.instrumentId || !isInstrumentUsed(item, item.instrumentId)) &&
    (!item.instrumentId || item.instruments.some((instrument) => instrument.id == item.instrumentId))
  )
);

// 按分配结果提交库存批次，并保存所选申领人。
const submit = async () => {
  allocate();
  if (!canSubmit.value) return;
  const payloadItems = selectedItems.value.flatMap((item, index) => item.allocations.map((stock) => ({
    rowNo: index + 1,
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
      applyUserId: editingId.value ? undefined : applyUserId.value,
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
      <div v-if="!editingId" class="mb-[12px] flex items-center gap-[12px]">
        <span class="shrink-0">申领人</span>
        <HttpSelect v-model="applyUserId" :http-fn="getUserPage" list-name="records" page-key="pageNum" page-size-key="pageSize" label="name" value="id" :defaults="[{ id: currentUser.userId, name: currentUser.name }]" :send-data="{ status: 1 }" pre-load placeholder="请选择申领人" :disabled="applicantLocked || initializing || saving" class="!w-[300px]" />
      </div>
      <el-tabs v-model="mode" @tab-change="changeMode">
        <el-tab-pane label="按商品申领" name="product" :disabled="initializing || saving" />
        <el-tab-pane label="按套餐申领" name="package" :disabled="initializing || saving" />
      </el-tabs>
      <!-- 商品不按专业组筛选，打开弹窗即可查询。 -->
      <HttpSelect v-if="mode == 'product'" v-model="productId" :http-fn="getProductPage" list-name="records" page-key="pageNum" page-size-key="pageSize" label="productName" value="id" pre-load clearable placeholder="请选择商品，可输入名称、编码或简称查询" :disabled="initializing || saving || loading" @change="addProduct" />
      <div v-else class="flex items-center gap-[12px]">
        <span>选择项目套餐</span>
        <el-select v-model="form.packageId" placeholder="请选择项目套餐" clearable :disabled="initializing || saving" class="!w-[300px]" @change="loadPackage">
          <el-option v-for="item in packages" :key="item.id" :label="item.tname" :value="item.id" />
        </el-select>
      </div>
      <el-alert v-if="missingProjects.length" class="missing-projects" type="warning" :closable="false" show-icon>
        <template #title>以下项目未配置对应试剂</template>
        <div class="missing-projects__names">
          <span v-for="project in missingProjects" :key="project.itemId" class="missing-projects__name">{{ project.itemName }}</span>
        </div>
      </el-alert>
      <div class="details-heading">申领明细 <span>{{ items.length }}</span></div>
      <div v-loading="loading" class="details-list">
        <div v-for="(item, index) in items" :key="index" class="product-card">
          <div class="product-card__top">
            <div class="product-card__info">
              <div class="product-card__name" :class="{ 'stock-empty': maxQuantity(item) == 0 }">{{ item.productName }}</div>
              <div class="product-card__meta">
                <span>{{ item.productCode }}</span>
                <span v-if="item.projectNames?.length">关联项目：{{ item.projectNames.join("、") }}</span>
                <span>可用库存 <strong :class="{ 'stock-empty': maxQuantity(item) == 0 }">{{ maxQuantity(item) }}</strong> {{ item.packageUnit }}</span>
              </div>
            </div>
          </div>
          <div class="product-card__controls">
            <div class="product-card__field">
              <span class="field-label"><span v-if="requiresInstrument(item)" class="required-mark" aria-label="必选">*</span>申领仪器</span>
              <el-select v-model="item.instrumentId" placeholder="请选择仪器" clearable :disabled="saving" class="instrument-select" @change="allocate">
                <el-option v-for="instrument in item.instruments" :key="instrument.id" :label="instrument.tname" :value="instrument.id" :disabled="isInstrumentUsed(item, instrument.id)" />
              </el-select>
              <span v-if="item.instrumentId && isInstrumentUsed(item, item.instrumentId)" class="allocation__warning">该商品已选择此仪器</span>
            </div>
            <div class="product-card__field">
              <span class="field-label">申领数量</span>
              <el-input-number v-model="item.quantity" :min="0" :precision="0" :disabled="saving" class="!w-[140px]" @focus="activeQuantityItem = item" @change="activeQuantityItem = item; normalizeQuantity(item)" />
              <span class="unit-label">{{ item.packageUnit }}</span>
            </div>
            <el-tooltip content="删除明细" placement="top">
              <el-button class="remove-item" type="danger" plain :icon="Delete" :disabled="saving" aria-label="删除明细" @click="removeItem(index)" />
            </el-tooltip>
          </div>
          <div v-if="activeQuantityItem == item && item.quantity > maxQuantity(item)" class="stock-warning" role="alert">
            超出可用总库存，当前最多可申领 {{ maxQuantity(item) }} {{ item.packageUnit }}
          </div>
          <div v-if="item.allocations.length" class="allocation">
            <span class="allocation__label">智能分配</span>
            <div v-if="item.allocations.length" class="allocation__batches">
              <div v-for="stock in item.allocations" :key="stock.stockId" class="allocation__batch">
                <span>批号 {{ stock.batchNo }} · {{ stock.quantity }} {{ item.packageUnit }}</span>
                <span>有效期 {{ stock.expiryDate || '未设置' }}</span>
                <span>出库仓库 {{ stock.warehouseName || '-' }}</span>
              </div>
            </div>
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
.missing-projects { margin-top: 14px; align-items: flex-start; }
.missing-projects__names { display: flex; flex-wrap: wrap; gap: 6px; max-height: 112px; margin-top: 6px; overflow: auto; }
.missing-projects__name { padding: 2px 8px; border: 1px solid #f5d7a4; border-radius: 4px; background: #fff; color: #946118; line-height: 20px; overflow-wrap: anywhere; }
.details-heading span { padding: 1px 7px; border-radius: 10px; background: #eef3ff; color: #409eff; font-size: 12px; }
.details-list { max-height: min(450px, 48vh); min-height: 100px; overflow: auto; padding-right: 6px; }
.product-card { display: grid; grid-template-columns: minmax(160px, 1fr) auto; align-items: center; gap: 12px 24px; margin-bottom: 10px; padding: 16px 18px; border: 1px solid #e5eaf2; border-radius: 6px; background: #fff; }
.product-card__top { min-width: 0; }
.product-card__info { min-width: 0; }
.product-card__name { color: #303133; font-size: 15px; font-weight: 600; overflow-wrap: anywhere; }
.product-card__meta { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-top: 6px; color: #909399; font-size: 13px; overflow-wrap: anywhere; }
.product-card__meta strong { color: #303133; font-weight: 600; }
.product-card__meta strong.stock-empty { color: #f56c6c; }
.product-card__name.stock-empty { color: #f56c6c; }
.product-card__controls { display: flex; flex-wrap: wrap; align-items: center; gap: 10px 20px; }
.product-card__field { display: flex; align-items: center; gap: 8px; }
.field-label { flex-shrink: 0; color: #606266; }
.required-mark { margin-right: 4px; color: #f56c6c; }
.instrument-select { width: 180px; }
.unit-label { color: #606266; }
.remove-item { flex-shrink: 0; width: 30px; height: 30px; margin: 0; padding: 0; border-radius: 4px; }
.stock-warning { grid-column: 1 / -1; padding: 8px 12px; border-radius: 4px; background: #fef0f0; color: #f56c6c; font-size: 13px; line-height: 20px; overflow-wrap: anywhere; }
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
