<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { createRequisition, getAvailableStock, getRequisitionDetail, getCombinationPackages, getCombinationItems } from "@/api/server/sjgl/reagentRequisition";
import { getInstrumentList, getItemProductDetail } from "@/api/server/sjgl/instrumentReagent";
const mode = ref("product"), packages = ref([]), projects = ref([]), packageId = ref(), packageInstrument = ref();
const packagesLoading = ref(false);
let packageVersion = 0;
let packageSearchVersion = 0;
const searchPackages = async keyword => {
  const version = ++packageSearchVersion;
  const res = await getCombinationPackages(keyword);
  if (version === packageSearchVersion && visible.value) packages.value = res.data.records || [];
};
const selectPackage = async id => {
  const version = ++packageVersion;
  projects.value = [];
  if (!id) { packagesLoading.value = false; return; }
  packagesLoading.value = true;
  try {
    // 递归展开嵌套组合，路径集合防止错误配置的循环引用。
    const expand = async (itemId, path = new Set()) => {
      const key = String(itemId);
      if (path.has(key)) throw new Error("套餐项目存在循环关联");
      const next = new Set(path); next.add(key);
      const children = await getCombinationItems(itemId);
      const rows = [];
      for (const child of children) {
        const nested = await expand(child.groupId, next);
        rows.push(...(nested.length ? nested : [{ ...child, projectId: child.groupId }]));
      }
      return rows;
    };
    const rows = await expand(id);
    if (version === packageVersion) projects.value = [...new Map(rows.map(row => [String(row.projectId), row])).values()];
  } catch (error) { ElMessage.error(error.message || "套餐项目加载失败"); }
  finally { if (version === packageVersion) packagesLoading.value = false; }
};
const chooseProject = async project => {
  if (!packageInstrument.value) return ElMessage.warning("请先选择申领仪器");
  const instrumentId = packageInstrument.value;
  const currentPackage = packageVersion;
  const version = ++searchVersion;
  const detail = await getItemProductDetail({ instrumentId, itemId: project.projectId });
  const products = detail.data.productList || [];
  if (!products.length) return ElMessage.warning("该检测项目尚未配置仪器试剂关联");
  const stocks = [];
  for (const product of products) {
    const res = await getAvailableStock(product.productCode || product.productName);
    stocks.push(...(res.data || []).filter(stock => String(stock.productId) === String(product.productId)));
  }
  if (!visible.value || version !== searchVersion || currentPackage !== packageVersion || instrumentId !== packageInstrument.value) return;
  options.value = [...new Map(stocks.map(stock => [String(stock.id), stock])).values()];
  if (!options.value.length) ElMessage.warning("该项目关联试剂暂无可用库存");
};
const emit = defineEmits(["submit"]);
const visible = ref(false), saving = ref(false), loading = ref(false), initializing = ref(false);
let openVersion = 0;
const form = ref({}), items = ref([]), options = ref([]), instruments = ref([]), selected = ref();
let searchVersion = 0;
const searchStock = async keyword => {
  const version = ++searchVersion;
  loading.value = true;
  try { const res = await getAvailableStock(keyword); if (version === searchVersion && visible.value) options.value = res.data || []; }
  finally { if (version === searchVersion) loading.value = false; }
};
// 初始化结果只允许写回当前打开的申请，避免快速关闭/重开后旧明细覆盖新申请。
const open = async row => {
  const version = ++openVersion;
  ++packageVersion;
  ++searchVersion;
  packagesLoading.value = false;
  mode.value = "product";
  packageId.value = undefined;
  projects.value = [];
  packageInstrument.value = undefined;
  form.value = { profession: row?.profession || "", purpose: row?.purpose || "" };
  items.value = [];
  options.value = [];
  selected.value = undefined;
  visible.value = true;
  initializing.value = true;
  try {
    const [stocks, instrumentRes, detailRes] = await Promise.all([
      getAvailableStock(""),
      getInstrumentList({ status: 1 }),
      row ? getRequisitionDetail(row.id) : Promise.resolve(null)
    ]);
    if (version !== openVersion || !visible.value) return;
    options.value = stocks.data || [];
    instruments.value = instrumentRes.data || [];
    if (detailRes) items.value = detailRes.data.items.map(item => ({
      ...item,
      availableQuantity: options.value.find(stock => String(stock.id) === String(item.stockId))?.quantity
    }));
  } catch {
    if (version === openVersion && visible.value) {
      ElMessage.error("申请数据加载失败，请重新打开后重试");
      visible.value = false;
    }
  } finally {
    if (version === openVersion) initializing.value = false;
  }
};
const add = id => {
  const stock = options.value.find(s => s.id === id);
  if (stock && !items.value.some(i => String(i.stockId) === String(id) && String(i.instrumentId || "") === String((mode.value === "package" ? packageInstrument.value : undefined) || ""))) items.value.push({ stockId: stock.id, productName: stock.productName, productCode: stock.productCode, batchNo: stock.batchNo, expiryDate: stock.expiryDate, packageUnit: stock.packageUnit, quantity: 1, instrumentId: mode.value === "package" ? packageInstrument.value : undefined, availableQuantity: stock.quantity });
  selected.value = undefined;
};
const submit = async () => {
  if (initializing.value || saving.value) return;
  if (!form.value.profession || !items.value.length || items.value.some(i => !Number.isInteger(i.quantity) || i.quantity < 1)) return ElMessage.warning("请填写专业组和有效申领数量");
  const version = openVersion;
  saving.value = true;
  try { await createRequisition({ ...form.value, items: items.value.map(({ stockId, quantity, instrumentId }) => ({ stockId, quantity, instrumentId })) }); ElMessage.success("申领成功"); if (version === openVersion) visible.value = false; emit("submit"); }
  finally { saving.value = false; }
};
const invalidatePackageRequest = () => {
  if (visible.value) return;
  ++openVersion;
  ++packageVersion;
  ++packageSearchVersion;
  ++searchVersion;
  packagesLoading.value = false;
  initializing.value = false;
};
defineExpose({ open });
</script>
<template>
  <el-dialog v-model="visible" @closed="invalidatePackageRequest" title="新建领用申请" width="1100px" append-to-body :close-on-click-modal="false">
    <el-tabs v-model="mode"><el-tab-pane label="按商品申领" name="product" /><el-tab-pane label="按套餐申领" name="package" /></el-tabs>
    <div v-if="mode === 'package'" class="mb-[16px]">
      <el-select @visible-change="shown => shown && searchPackages('')" v-model="packageId" filterable remote :remote-method="searchPackages" clearable placeholder="请选择LIS组合套餐" @change="selectPackage"><el-option v-for="p in packages" :key="p.id" :value="p.id" :label="p.tname" /></el-select>
      <el-select v-model="packageInstrument" clearable placeholder="请选择申领仪器"><el-option v-for="i in instruments" :key="i.id" :value="i.id" :label="i.tname" /></el-select>
      <el-table v-loading="packagesLoading" :data="projects" border max-height="220"><el-table-column prop="code" label="检测项目编码" /><el-table-column prop="tname" label="检测项目名称" /><el-table-column label="操作"><template #default="{row}"><el-button link type="primary" @click="chooseProject(row)">选择关联试剂批次</el-button></template></el-table-column></el-table>
    </div>
    <el-form :disabled="initializing || saving" label-width="80px">
      <el-form-item label="专业组" required><el-select v-model="form.profession"><el-option v-for="name in ['生化组','免疫组','临检组','微生物培养室']" :key="name" :label="name" :value="name" /></el-select></el-form-item>
      <el-form-item label="用途"><el-input v-model="form.purpose" maxlength="500" /></el-form-item>
      <el-form-item label="商品批次"><el-select v-model="selected" filterable remote :remote-method="searchStock" :loading="loading" placeholder="输入商品名称、编码或批号" class="!w-full" @change="add"><el-option v-for="s in options" :key="s.id" :value="s.id" :label="`${s.productName} / ${s.batchNo} / ${s.warehouseName} / 库存${s.quantity}`" /></el-select></el-form-item>
    </el-form>
    <el-table :data="items" border>
      <el-table-column prop="productName" label="商品" min-width="180" /><el-table-column prop="batchNo" label="批号" /><el-table-column prop="expiryDate" label="有效期" /><el-table-column prop="availableQuantity" label="可用库存" /><el-table-column prop="packageUnit" label="单位" width="60" />
      <el-table-column label="申领数量" width="130"><template #default="{row}"><el-input-number v-model="row.quantity" :min="1" :precision="0" :controls="false" class="!w-full" /></template></el-table-column>
      <el-table-column label="申领仪器" min-width="140"><template #default="{row}"><el-select v-model="row.instrumentId" clearable><el-option v-for="i in instruments" :key="i.id" :value="i.id" :label="i.tname" /></el-select></template></el-table-column>
      <el-table-column width="70"><template #default="{$index}"><el-button link type="danger" @click="items.splice($index,1)">移除</el-button></template></el-table-column>
    </el-table>
    <template #footer><el-button @click="visible=false">取消</el-button><el-button type="primary" :loading="saving" :disabled="initializing" @click="submit">提交申领单</el-button></template>
  </el-dialog>
</template>
