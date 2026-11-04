<script setup>
import { computed, onBeforeUnmount, ref } from "vue";
import { Delete } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { createRequisition, updateRequisition, getRequisitionDetail, getAvailableStock, getCombinationPackages, getPackageItems, getProductInstruments } from "@/api/server/sjgl/reagentRequisition";

const emit = defineEmits(["submit"]);
const visible = ref(false);
const mode = ref("product");
const editingId = ref(null);
const form = ref({ profession: "", purpose: "", packageId: "" });
const productKeyword = ref("");
const items = ref([]);
const packages = ref([]);
const saving = ref(false);
const initializing = ref(false);
const loading = ref(false);
let requestVersion = 0;
let searchTimer;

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
      .filter((stock) => stock.stockId && (!row.itemId || stock.instrumentId == row.instrumentId))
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
        row.allocations.push({ stockId: stock.stockId, batchNo: stock.batchNo, expiryDate: stock.expiryDate, quantity });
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

// 输入名称、编码或批号后查询商品，再按商品编码取得完整可用批次。
const loadProducts = async () => {
  const version = ++requestVersion;
  const keyword = productKeyword.value.trim();
  if (!keyword) {
    items.value = items.value.filter((item) => item.quantity > 0);
    allocate();
    loading.value = false;
    return;
  }
  loading.value = true;
  try {
    const res = await getAvailableStock({ keyword });
    const products = [...new Map(res.data.map((stock) => [String(stock.productId), stock])).values()];
    const rows = await Promise.all(products.map(async (product) => {
      const [stockRes, instrumentRes] = await Promise.all([
        getAvailableStock({ keyword: product.productCode }),
        getProductInstruments(product.productId)
      ]);
      return {
        productId: product.productId,
        productName: product.productName,
        productCode: product.productCode,
        packageUnit: product.packageUnit,
        quantity: 0,
        instrumentId: "",
        instruments: instrumentRes.data,
        // 库存接口的 id/quantity 转为申领明细需要的 stockId/availableQuantity。
        stocks: stockRes.data.filter((stock) => stock.productId == product.productId)
          .map((stock) => ({ ...stock, stockId: stock.id, availableQuantity: stock.quantity })),
        allocations: [],
        availableQuantity: 0
      };
    }));
    if (version != requestVersion || !visible.value) return;
    const selected = items.value.filter((item) => item.quantity > 0);
    for (const row of rows) {
      const index = selected.findIndex((item) => item.productId == row.productId);
      if (index < 0) {
        selected.push(row);
      } else {
        selected[index] = { ...row, quantity: selected[index].quantity, instrumentId: selected[index].instrumentId };
      }
    }
    items.value = selected;
    allocate();
  } finally {
    if (version == requestVersion) loading.value = false;
  }
};

// 连续输入只执行最后一次检索，旧请求不能覆盖当前商品。
const queueSearch = () => {
  ++requestVersion;
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadProducts, 300);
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
    const rows = [];
    for (const project of res.data) {
      const products = new Map();
      for (const stock of project.stocks) {
        const key = String(stock.productId);
        if (!products.has(key)) {
          products.set(key, {
            itemId: project.itemId,
            itemName: project.itemName,
            productId: stock.productId,
            productName: stock.productName,
            productCode: stock.productCode,
            packageUnit: stock.packageUnit,
            quantity: 0,
            instrumentId: "",
            stocks: [],
            instruments: [],
            allocations: [],
            availableQuantity: 0
          });
        }
        products.get(key).stocks.push(stock);
      }
      for (const row of products.values()) {
        row.instruments = [...new Map(row.stocks.map((stock) => [String(stock.instrumentId), { id: stock.instrumentId, tname: stock.instrumentName }])).values()];
        if (row.instruments.length == 1) row.instrumentId = row.instruments[0].id;
        rows.push(row);
      }
    }
    items.value = rows;
    allocate();
    if (res.data.some((project) => !project.stocks.length)) ElMessage.warning("部分检测项目未配置关联试剂");
  } finally {
    if (version == requestVersion) loading.value = false;
  }
};

// 切换申领方式时清空前一种方式的明细，避免混合提交。
const changeMode = () => {
  ++requestVersion;
  clearTimeout(searchTimer);
  loading.value = false;
  items.value = [];
  productKeyword.value = "";
  form.value.packageId = "";
};

// 新建申请重置表单，套餐选项只读取真实接口数据。
const open = async (row) => {
  const version = ++requestVersion;
  clearTimeout(searchTimer);
  visible.value = true;
  initializing.value = true;
  loading.value = false;
  mode.value = "product";
  editingId.value = row?.id || null;
  form.value = { profession: "", purpose: "", packageId: "" };
  productKeyword.value = "";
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
      form.value.profession = detail.data.profession;
      form.value.purpose = detail.data.purpose || "";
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
  clearTimeout(searchTimer);
  loading.value = false;
  initializing.value = false;
};

// 只提交数量大于零的商品，FEFO 分配必须覆盖全部申领数量。
const selectedItems = computed(() => items.value.filter((item) => item.quantity > 0));
const canSubmit = computed(() => !initializing.value && !loading.value && !saving.value && form.value.profession &&
  selectedItems.value.length > 0 && selectedItems.value.every((item) =>
    Number.isInteger(item.quantity) && item.allocations.reduce((sum, stock) => sum + stock.quantity, 0) == item.quantity &&
    (!item.itemId || item.instrumentId) &&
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
    itemId: item.itemId
  })));
  if (payloadItems.length > 100) {
    ElMessage.warning("单次最多申领100条商品批次，请分批申领");
    return;
  }
  saving.value = true;
  try {
    const data = {
      profession: form.value.profession,
      purpose: form.value.purpose,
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
  <el-dialog v-model="visible" :title="editingId ? '修改领用申请' : '新建领用申请'" width="1000px" append-to-body destroy-on-close :close-on-click-modal="false" :show-close="!saving" :close-on-press-escape="!saving" @close="close">
    <div v-loading="initializing">
      <div class="mb-[16px] flex flex-wrap items-center gap-[12px]">
        <span>专业组<span class="text-red-500"> *</span></span>
        <el-select v-model="form.profession" placeholder="请选择专业组" :disabled="saving" class="!w-[160px]">
          <el-option v-for="item in ['生化组', '免疫组', '临检组']" :key="item" :label="item" :value="item" />
        </el-select>
        <span>用途</span>
        <el-input v-model="form.purpose" placeholder="请输入用途" maxlength="500" :disabled="saving" class="!w-[360px]" />
      </div>
      <el-tabs v-model="mode" @tab-change="changeMode">
        <el-tab-pane label="按商品申领" name="product" :disabled="initializing || saving" />
        <el-tab-pane label="按套餐申领" name="package" :disabled="initializing || saving" />
      </el-tabs>
      <el-input v-if="mode == 'product'" v-model="productKeyword" placeholder="扫码/选择商品" clearable :disabled="initializing || saving" @input="queueSearch" />
      <div v-else class="flex items-center gap-[12px]">
        <span>选择项目套餐</span>
        <el-select v-model="form.packageId" placeholder="请选择项目套餐" clearable :disabled="initializing || saving" class="!w-[300px]" @change="loadPackage">
          <el-option v-for="item in packages" :key="item.id" :label="item.tname" :value="item.id" />
        </el-select>
      </div>
      <div class="my-[16px] font-bold">申领明细（{{ items.length }}）</div>
      <div v-loading="loading" class="max-h-[450px] min-h-[120px] overflow-auto">
        <div v-for="(item, index) in items" :key="item.itemId ? item.itemId + ':' + item.productId : item.productId + ':' + (item.instrumentId || '')" class="product-card">
          <div class="product-card__header">
            <div class="product-card__info">
              <div class="mb-[8px] text-[16px] font-bold">{{ item.productName }}</div>
              <div class="text-[#8c8c8c]">{{ item.productCode }}<span v-if="item.itemId"> · {{ item.itemName }}</span></div>
              <div class="mt-[12px]">可用总库存：{{ item.availableQuantity }} {{ item.packageUnit }}</div>
            </div>
            <div class="product-card__quantity">
              <span>申领数量</span>
              <el-input-number v-model="item.quantity" :min="0" :max="Math.max(item.quantity || 0, item.availableQuantity)" :precision="0" :disabled="saving" class="!w-[140px]" @change="allocate" />
              <span>{{ item.packageUnit }}</span>
            </div>
            <el-tooltip content="删除明细" placement="top">
              <el-button class="remove-item" type="danger" plain :icon="Delete" :disabled="saving" aria-label="删除明细" @click="removeItem(index)" />
            </el-tooltip>
          </div>
          <div class="mt-[16px] flex items-center gap-[12px]">
            <span>申领仪器</span>
            <el-select v-model="item.instrumentId" placeholder="请选择仪器" clearable :disabled="saving" class="!w-[240px]" @change="allocate">
              <el-option v-for="instrument in item.instruments" :key="instrument.id" :label="instrument.tname" :value="instrument.id" />
            </el-select>
          </div>
          <div class="mt-[16px] border-t border-[#dedede] pt-[12px]">
            <div class="mb-[8px]">智能分配：</div>
            <div v-for="stock in item.allocations" :key="stock.stockId" class="mb-[6px] flex justify-between gap-[16px]">
              <span>批号 {{ stock.batchNo }} × {{ stock.quantity }}{{ item.packageUnit }}</span>
              <span>有效期 {{ stock.expiryDate }}</span>
            </div>
            <div v-if="item.quantity > item.availableQuantity" class="text-red-500">可用库存不足</div>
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
.product-card { margin-bottom: 16px; padding: 16px; border: 1px solid #e5e6eb; border-radius: 4px; background: white; }
/* 数量和删除按钮各占独立列，同高对齐，避免覆盖单位。 */
.product-card__header { display: grid; grid-template-columns: minmax(0, 1fr) auto 32px; align-items: start; gap: 16px; }
.product-card__info { min-width: 0; }
.product-card__quantity { display: flex; align-items: center; gap: 8px; white-space: nowrap; }
.remove-item { width: 32px; height: 32px; margin: 0; padding: 0; border-radius: 4px; font-size: 18px; }
</style>
