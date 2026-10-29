<script setup>
import { computed, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { useSso } from "@/stores/sso";
import {
  createRequisition,
  getAvailableStock,
  getRequisitionDetail,
  getCombinationPackages,
  getPackageItems,
  getProductInstruments
} from "@/api/server/sjgl/reagentRequisition";

const emit = defineEmits(["submit"]);
const sso = useSso();
const visible = ref(false);
const mode = ref("product");
const form = ref({});
const productKeyword = ref("");
const items = ref([]);
const packages = ref([]);
const saving = ref(false);
const initializing = ref(false);
const loading = ref(false);
let openVersion = 0;
let requestVersion = 0;
let searchTimer;
const formConfig = [
  { type: "input", prop: "applicant", label: "申领人", span: 12, labelPosition: "right", attrs: { readonly: true } },
  {
    type: "select",
    prop: "group",
    label: "专业组",
    span: 12,
    labelPosition: "right",
    options: ["生化组", "免疫组", "临检组"].map((value) => ({ label: value, value }))
  },
  { type: "input", prop: "purpose", label: "用途", labelPosition: "right", attrs: { maxlength: 500 } }
];

// 页面字段保留 unit/instrument，接口字段转换集中在初始化和提交时处理。
const stockRow = (stock) => ({
  stockId: stock.id,
  productId: stock.productId,
  productName: stock.productName,
  productCode: stock.productCode,
  batchNo: stock.batchNo,
  expiryDate: stock.expiryDate,
  availableQuantity: stock.quantity,
  unit: stock.packageUnit,
  quantity: 0,
  instrument: ""
});
// 商品的多个库存批次共用一次关联查询；未配置时保持空选项，不回退全量仪器。
const loadProductInstruments = async (rows) => {
  const requests = new Map();
  return Promise.all(
    rows.map(async (row) => {
      const key = String(row.productId);
      if (!row.productId) {
        return { ...row, instruments: [], instrument: "" };
      }
      if (!requests.has(key)) {
        requests.set(key, getProductInstruments(row.productId));
      }
      const res = await requests.get(key);
      const options = res.data || [];
      const selected = options.find((option) => String(option.id) === String(row.instrument));
      return { ...row, instruments: options, instrument: selected?.id || "" };
    })
  );
};
// 查询商品库存并保留已填写数量的明细，旧搜索结果不覆盖当前页面。
const loadProducts = async (keyword) => {
  const version = ++requestVersion;
  if (!keyword.trim()) {
    items.value = items.value.filter((item) => item.quantity > 0);
    loading.value = false;
    return;
  }
  loading.value = true;
  try {
    const res = await getAvailableStock({ keyword: keyword.trim() });
    if (version !== requestVersion || !visible.value || mode.value !== "product") {
      return;
    }
    const rows = await loadProductInstruments((res.data || []).map(stockRow));
    if (version !== requestVersion || !visible.value || mode.value !== "product") {
      return;
    }
    // 保留已填写数量的明细；搜索出的批次沿用现有表格让用户填写数量。
    const selected = items.value.filter((item) => item.quantity > 0);
    const selectedIds = new Set(selected.map((item) => String(item.stockId)));
    items.value = [...selected, ...rows.filter((row) => !selectedIds.has(String(row.stockId)))];
  } finally {
    if (version === requestVersion) {
      loading.value = false;
    }
  }
};
watch(productKeyword, (keyword) => {
  clearTimeout(searchTimer);
  if (!visible.value || mode.value !== "product" || initializing.value) {
    return;
  }
  // 扫码或输入后查询真实库存，不新增选择控件。
  searchTimer = setTimeout(() => loadProducts(keyword).catch(() => {}), 300);
});

// 商品申领取商品关联仪器，套餐申领取检测项目与试剂共同关联的仪器。
const instrumentOptions = (row) => {
  if (!row.itemId) {
    return row.instruments || [];
  }
  return [
    ...new Map((row.stocks || []).map((stock) => [String(stock.instrumentId), { id: stock.instrumentId, tname: stock.instrumentName }])).values()
  ];
};
// 所有套餐项目共用本单剩余库存，避免多个检测项目重复占用同一个批次。
const allocatePackageItems = () => {
  const used = new Map();
  for (const row of items.value) {
    if (!row.itemId) {
      continue;
    }
    const remainingOf = (stock) => Math.max(0, Number(stock.availableQuantity || 0) - (used.get(String(stock.stockId)) || 0));
    const groups = new Map();
    for (const stock of row.stocks || []) {
      if (String(stock.instrumentId) !== String(row.instrument) || !stock.stockId || Number(stock.availableQuantity || 0) <= 0) {
        continue;
      }
      const key = `${stock.productId || stock.stockId}:${stock.packageUnit || ""}`;
      if (!groups.has(key)) {
        groups.set(key, new Map());
      }
      groups.get(key).set(String(stock.stockId), stock);
    }
    // 同一商品跨批次分配，不混用商品或包装单位。
    const choices = [...groups.values()].map((group) => [...group.values()]);
    const total = (stocks) => stocks.reduce((sum, stock) => sum + remainingOf(stock), 0);
    const stocks = choices.find((group) => total(group) >= Number(row.quantity || 0)) || choices[0] || [];
    row.stockId = stocks[0]?.stockId;
    row.expiryDate = [...new Set(stocks.map((stock) => stock.expiryDate).filter(Boolean))].join("、");
    row.availableQuantity = total(stocks);
    row.unit = stocks[0]?.packageUnit || row.packageUnit || "";
    let remaining = Number(row.quantity || 0);
    row.allocations = [];
    for (const stock of stocks) {
      const quantity = Math.min(remaining, remainingOf(stock));
      if (quantity > 0) {
        row.allocations.push({ stockId: stock.stockId, quantity });
      }
      remaining -= quantity;
      if (remaining <= 0) {
        break;
      }
    }
    if (remaining > 0) {
      row.allocations = [];
    }
    const allocatedIds = new Set(row.allocations.map((batch) => String(batch.stockId)));
    const shown = stocks.filter((stock) => (allocatedIds.size ? allocatedIds.has(String(stock.stockId)) : remainingOf(stock) > 0));
    row.stockId = shown[0]?.stockId;
    row.expiryDate = [...new Set(shown.map((stock) => stock.expiryDate).filter(Boolean))].join("、");
    for (const batch of row.allocations) {
      const key = String(batch.stockId);
      used.set(key, (used.get(key) || 0) + batch.quantity);
    }
  }
};
// 修改申领仪器或数量后重新分配套餐库存。
const selectInstrument = (row) => {
  if (row.itemId) {
    allocatePackageItems();
  }
};
// 按检测项目关联的试剂展开套餐，多个库存批次合并到同一商品行。
const loadPackage = async (id) => {
  const version = ++requestVersion;
  items.value = [];
  if (!id) {
    loading.value = false;
    return;
  }
  loading.value = true;
  try {
    const res = await getPackageItems(id);
    if (version !== requestVersion || !visible.value || mode.value !== "package") {
      return;
    }
    // 一条检测项目关联几种试剂，就展示几行商品；仪器与批次作为该试剂行的选项。
    const rows = [];
    for (const project of res.data || []) {
      const products = new Map();
      for (const stock of project.stocks || []) {
        const key = String(stock.productId);
        if (!products.has(key)) {
          products.set(key, {
            itemId: project.itemId,
            productId: stock.productId,
            productName: stock.productName,
            productCode: stock.productCode,
            packageUnit: stock.packageUnit,
            unit: stock.packageUnit,
            stocks: [],
            quantity: 0,
            instrument: ""
          });
        }
        products.get(key).stocks.push(stock);
      }
      for (const row of products.values()) {
        const options = instrumentOptions(row);
        if (options.length === 1) {
          row.instrument = options[0].id;
        }
        rows.push(row);
      }
    }
    items.value = rows;
    allocatePackageItems();
    if ((res.data || []).some((project) => !(project.stocks || []).length)) {
      ElMessage.warning("部分检测项目未配置关联试剂");
    } else if (items.value.some((row) => !row.stocks.some((stock) => stock.stockId && Number(stock.availableQuantity) > 0))) {
      ElMessage.warning("部分关联试剂暂无可用库存");
    }
  } finally {
    if (version === requestVersion) {
      loading.value = false;
    }
  }
};
watch(
  () => form.value.packageName,
  (id) => {
    if (visible.value && mode.value === "package") {
      // 请求异常由统一拦截器提示，加载状态在 loadPackage 的 finally 中恢复。
      loadPackage(id).catch(() => {});
    }
  }
);
watch(mode, () => {
  ++requestVersion;
  clearTimeout(searchTimer);
  loading.value = false;
  items.value = [];
  productKeyword.value = "";
  form.value.packageName = "";
});

// 新建或再次申领时重置草稿，并加载套餐选项及原申请明细。
const open = async (row) => {
  const version = ++openVersion;
  ++requestVersion;
  clearTimeout(searchTimer);
  visible.value = true;
  initializing.value = true;
  loading.value = false;
  mode.value = "product";
  productKeyword.value = "";
  form.value = {
    applicant: sso.ssoData?.data?.name || sso.ssoData?.user?.name || "",
    group: row?.profession || "",
    purpose: row?.purpose || "",
    packageName: ""
  };
  items.value = [];
  try {
    const [packageRes, detailRes] = await Promise.all([getCombinationPackages(), row ? getRequisitionDetail(row.id) : Promise.resolve(null)]);
    if (version !== openVersion || !visible.value) {
      return;
    }
    packages.value = packageRes.data || [];
    if (detailRes && mode.value === "product") {
      const rows = await loadProductInstruments(
        detailRes.data.items.map((item) => ({ ...item, unit: item.packageUnit, instrument: item.instrumentId }))
      );
      if (version !== openVersion || !visible.value || mode.value !== "product") {
        return;
      }
      items.value = rows;
    }
  } catch {
    if (version === openVersion && visible.value) {
      ElMessage.error("申请数据加载失败，请稍后重试");
      visible.value = false;
    }
  } finally {
    if (version === openVersion) {
      initializing.value = false;
    }
  }
};
watch(visible, (value) => {
  if (!value) {
    ++openVersion;
    ++requestVersion;
    clearTimeout(searchTimer);
    initializing.value = false;
    loading.value = false;
  }
});
// 数量为0表示本次不申领，保留展示关联记录但不提交零库存行。
const selectedItems = computed(() => items.value.filter((item) => item.quantity > 0));
// 只有明细数量、商品仪器关联和套餐库存分配都有效时才允许提交。
const canSubmit = computed(
  () =>
    !initializing.value &&
    !loading.value &&
    !saving.value &&
    selectedItems.value.length > 0 &&
    selectedItems.value.every(
      (item) =>
        item.stockId &&
        Number.isInteger(item.quantity) &&
        item.quantity > 0 &&
        (!item.instrument || instrumentOptions(item).some((option) => String(option.id) === String(item.instrument))) &&
        (!item.itemId || (item.instrument && item.allocations?.reduce((sum, batch) => sum + batch.quantity, 0) === item.quantity))
    )
);
// 按库存批次提交明细，防止重复提交；申领人身份由后端取当前登录用户。
const submit = async () => {
  if (mode.value === "package") {
    allocatePackageItems();
  }
  if (!canSubmit.value) {
    return;
  }
  if (!form.value.group) {
    ElMessage.warning("请选择专业组");
    return;
  }
  const payloadItems = selectedItems.value.flatMap((item) =>
    item.itemId
      ? item.allocations.map((batch) => ({ ...batch, instrumentId: item.instrument, itemId: item.itemId }))
      : [{ stockId: item.stockId, quantity: item.quantity, instrumentId: item.instrument || null, itemId: null }]
  );
  if (payloadItems.length > 100) {
    ElMessage.warning("分配的商品批次超过单次申领上限100条，请分批申领");
    return;
  }
  const version = openVersion;
  saving.value = true;
  try {
    await createRequisition({
      profession: form.value.group,
      purpose: form.value.purpose,
      packageId: mode.value === "package" ? form.value.packageName : null,
      items: payloadItems
    });
    ElMessage.success("申领成功");
    if (version === openVersion) {
      visible.value = false;
    }
    emit("submit");
  } finally {
    saving.value = false;
  }
};
defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="新建领用申请" width="1200px" append-to-body destroy-on-close :close-on-click-modal="false">
    <CustomForm :form-data="form" :form-config="formConfig" :gutter="24" />
    <el-tabs v-model="mode">
      <el-tab-pane label="按商品申领" name="product" />
      <el-tab-pane label="按套餐申领" name="package" />
    </el-tabs>
    <el-input v-if="mode === 'product'" v-model="productKeyword" placeholder="扫码/选择商品" class="mb-[16px]" />
    <el-select v-else v-model="form.packageName" placeholder="请选择项目套餐" class="mb-[16px] !w-[300px]">
      <el-option v-for="item in packages" :key="item.id" :label="item.tname" :value="item.id" />
    </el-select>
    <div class="text-[14px] font-bold mb-[8px]">申领明细（{{ items.length }}）</div>
    <el-table :data="items" border height="260px">
      <el-table-column prop="productName" label="商品名称" min-width="210" />
      <el-table-column prop="productCode" label="商品编码" min-width="140" />
      <el-table-column prop="expiryDate" label="有效期" min-width="120" />
      <el-table-column prop="availableQuantity" label="实时可用库存" width="120" />
      <el-table-column label="申领数量" width="150">
        <template #default="{ row }">
          <el-input-number v-model="row.quantity" @change="selectInstrument(row)" :min="0" :controls="false" class="!w-full" />
        </template>
      </el-table-column>
      <el-table-column prop="unit" label="单位" width="70" />
      <el-table-column label="申领仪器" min-width="150">
        <template #default="{ row }">
          <el-select v-model="row.instrument" placeholder="请选择仪器" @change="selectInstrument(row)">
            <el-option v-for="item in instrumentOptions(row)" :key="item.id" :label="item.tname" :value="item.id" />
          </el-select>
        </template>
      </el-table-column>
    </el-table>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :disabled="!canSubmit" :loading="saving" @click="submit">提交申领单</el-button>
    </template>
  </el-dialog>
</template>
