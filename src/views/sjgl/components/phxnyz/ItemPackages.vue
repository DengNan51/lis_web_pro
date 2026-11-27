<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import VerificationIcon from "./VerificationIcon.vue";
import StatisticCard from "./StatisticCard.vue";
import { getInstrumentList } from "@/api/server/sjgl/instrumentReagent";
import { getVerifyInstrumentItems, getVerifyPackageList, removeVerifyPackages, saveVerifyPackage } from "@/api/server/sjgl/reagentVerify";

const loading = ref(false);
const packages = ref([]);
const instruments = ref([]);
const filterInstrumentId = ref(null);
const keyword = ref("");

// 同一项目跨套餐只计一次。
const itemTotal = computed(() => new Set(packages.value.flatMap((pkg) => pkg.items.map((item) => item.itemId))).size);
const itemLabel = (item) => item.itemShortName || item.itemName || item.itemCode;

const loadPackages = async () => {
  loading.value = true;
  try {
    const res = await getVerifyPackageList({ instrumentId: filterInstrumentId.value || undefined, keyword: keyword.value.trim() || undefined });
    packages.value = res.data || [];
  } finally {
    loading.value = false;
  }
};

// ---------------- 新增/编辑套餐 ----------------
const dialogVisible = ref(false);
const saving = ref(false);
const itemsLoading = ref(false);
let instrumentItemsRequestVersion = 0;
const form = ref({ id: null, packageName: "", instrumentId: null, remark: "" });
const tea = ref(null);
const itemKeyword = ref("");
// 仪器已关联的全部项目，checked 表示纳入套餐。
const items = ref([]);
const visibleItems = computed(() => {
  const kw = itemKeyword.value.trim().toUpperCase();
  if (!kw) return items.value;
  return items.value.filter((item) => [item.itemCode, item.itemName, item.itemShortName].some((text) => (text || "").toUpperCase().includes(kw)));
});
const checkedCount = computed(() => items.value.filter((item) => item.checked).length);
const allVisibleChecked = computed(() => visibleItems.value.length > 0 && visibleItems.value.every((item) => item.checked));
const toggleVisible = (checked) => { visibleItems.value.forEach((item) => { item.checked = checked; }); };

// 只使用最新的仪器项目结果，已选项目排在前面并保持原顺序。
const loadInstrumentItems = async (instrumentId, existing = []) => {
  const version = ++instrumentItemsRequestVersion;
  items.value = [];
  itemsLoading.value = !!instrumentId;
  if (!instrumentId) return;
  try {
    const res = await getVerifyInstrumentItems(instrumentId);
    if (version != instrumentItemsRequestVersion) return;
    const settings = new Map(existing.map((item, index) => [item.itemId, { ...item, index }]));
    items.value = (res.data || []).map((item) => {
      const setting = settings.get(item.itemId);
      // 新选项目使用比对项目的 TEa，已有套餐项目使用套餐保存的值。
      const itemTea = setting ? setting.tea : item.tea;
      return { ...item, checked: !!setting, compareFlag: setting ? setting.compareFlag : 1, tea: itemTea ? Number(itemTea) : null, order: setting ? setting.index : Number.MAX_SAFE_INTEGER };
    }).sort((a, b) => a.order - b.order);
  } finally {
    if (version == instrumentItemsRequestVersion) itemsLoading.value = false;
  }
};

const openDialog = async (row) => {
  form.value = row ? { id: row.id, packageName: row.packageName, instrumentId: row.instrumentId, remark: row.remark || "" } : { id: null, packageName: "", instrumentId: filterInstrumentId.value, remark: "" };
  tea.value = null;
  itemKeyword.value = "";
  dialogVisible.value = true;
  await loadInstrumentItems(form.value.instrumentId, row ? row.items : []);
};

// 批量设置已勾选项目的允许误差。
const applyTea = () => {
  if (tea.value === null || tea.value === undefined) return ElMessage.warning("请输入 TEa");
  const targets = items.value.filter((item) => item.checked);
  if (!targets.length) return ElMessage.warning("请先勾选项目");
  targets.forEach((item) => { item.tea = tea.value; });
};

const submit = async () => {
  if (!form.value.packageName.trim()) return ElMessage.warning("请输入套餐名称");
  if (!form.value.instrumentId) return ElMessage.warning("请选择关联仪器");
  const selected = items.value.filter((item) => item.checked);
  if (!selected.length) return ElMessage.warning("请至少勾选一个项目");
  const missing = selected.find((item) => !(item.tea > 0));
  if (missing) return ElMessage.warning(`请设置 ${itemLabel(missing)} 的允许误差（TEa）`);
  if (!selected.some((item) => item.compareFlag == 1)) return ElMessage.warning("至少需要一个参与比对的项目");
  saving.value = true;
  try {
    await saveVerifyPackage({ ...form.value, items: selected.map((item) => ({ itemId: item.itemId, compareFlag: item.compareFlag, tea: item.tea })) });
    ElMessage.success("保存成功");
    dialogVisible.value = false;
    loadPackages();
  } finally {
    saving.value = false;
  }
};

const remove = async (row) => {
  await ElMessageBox.confirm(`确定删除套餐“${row.packageName}”？已创建的验证任务不受影响。`, "提示", { type: "warning" });
  await removeVerifyPackages([row.id]);
  ElMessage.success("删除成功");
  loadPackages();
};

onMounted(async () => {
  const res = await getInstrumentList({});
  instruments.value = res.data || [];
  loadPackages();
});
</script>

<template>
  <section class="verification-table-page">
    <h3 class="section-title">项目套餐管理</h3>
    <div class="summary-grid">
      <StatisticCard label="套餐总数" :value="packages.length" icon="packages" tone="purple" />
      <StatisticCard label="项目总数" :value="itemTotal" icon="items" tone="blue" />
    </div>
    <div class="toolbar">
      <el-select v-model="filterInstrumentId" placeholder="全部仪器" clearable filterable style="width: 240px" @change="loadPackages">
        <el-option v-for="item in instruments" :key="item.id" :label="item.tname" :value="item.id" />
      </el-select>
      <el-input v-model="keyword" placeholder="搜索套餐/仪器" clearable style="width: 220px" @keyup.enter="loadPackages" @clear="loadPackages" />
      <el-button @click="loadPackages"><VerificationIcon name="search" class="action-icon" />查询</el-button>
      <el-button type="primary" @click="openDialog()"><VerificationIcon name="plus" class="action-icon" />新增套餐</el-button>
    </div>
    <el-table v-loading="loading" :data="packages" border height="100%">
      <el-table-column prop="packageName" label="套餐名称" min-width="180" />
      <el-table-column prop="instrumentName" label="关联仪器" min-width="220" />
      <el-table-column label="项目数" width="100"><template #default="{ row }">{{ row.items.length }}</template></el-table-column>
      <el-table-column label="包含项目" min-width="260">
        <template #default="{ row }">
          <el-tag v-for="item in row.items" :key="item.itemId" class="item-tag" :type="item.compareFlag == 1 ? 'primary' : 'info'" effect="plain">{{ itemLabel(item) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="{ row }"><el-button link type="primary" @click="openDialog(row)">编辑</el-button><el-button link type="danger" @click="remove(row)">删除</el-button></template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" class="verification-table-dialog" :title="form.id ? '编辑套餐 - 偏差设置' : '新增套餐 - 偏差设置'" width="960px" :close-on-click-modal="false">
      <div class="form-fields">
        <label>套餐名称<el-input v-model="form.packageName" maxlength="100" placeholder="请输入套餐名称" /></label>
        <label>关联仪器<el-select v-model="form.instrumentId" filterable placeholder="请选择关联仪器" @change="(id) => loadInstrumentItems(id)"><el-option v-for="item in instruments" :key="item.id" :label="item.tname" :value="item.id" /></el-select></label>
      </div>
      <p class="muted">勾选纳入套餐的项目，并设置每个项目的允许误差（TEa）；只有“参与比对”的项目会带入验证任务</p>
      <div class="batch-settings">
        <VerificationIcon name="settings" class="heading-icon" />统一设置 TEa：<el-input-number v-model="tea" :min="0" :max="100" :precision="2" :step="0.01" controls-position="right" /> %
        <el-button type="primary" @click="applyTea">应用到已勾选项目</el-button>
        <el-input v-model="itemKeyword" class="item-filter" placeholder="筛选项目" clearable />
        <span class="muted">已勾选 {{ checkedCount }} / {{ items.length }}</span>
      </div>
      <el-table v-loading="itemsLoading" :data="visibleItems" border height="100%" empty-text="请先选择关联仪器，或该仪器未关联检验项目">
        <el-table-column width="48" align="center">
          <template #header><el-checkbox :model-value="allVisibleChecked" @change="toggleVisible" /></template>
          <template #default="{ row }"><el-checkbox v-model="row.checked" /></template>
        </el-table-column>
        <el-table-column prop="itemName" label="项目名称" />
        <el-table-column prop="itemShortName" label="项目简称" />
        <el-table-column prop="unit" label="单位" width="100" />
        <el-table-column label="是否参与比对使用" width="160"><template #default="{ row }"><el-select v-model="row.compareFlag" :disabled="!row.checked"><el-option label="是" :value="1" /><el-option label="否" :value="0" /></el-select></template></el-table-column>
        <el-table-column label="允许误差（TEa %）" width="190"><template #default="{ row }"><el-input-number v-model="row.tea" :disabled="!row.checked" :min="0" :max="100" :precision="2" :step="0.01" controls-position="right" /></template></el-table-column>
      </el-table>
      <template #footer><el-button @click="dialogVisible = false">取消</el-button><el-button type="primary" :loading="saving" @click="submit">确定</el-button></template>
    </el-dialog>
  </section>
</template>

<style scoped>
.item-tag { margin: 2px 8px 2px 0; }
.form-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 8px; }
.form-fields label { display: flex; align-items: center; gap: 12px; white-space: nowrap; }
.batch-settings { display: flex; align-items: center; gap: 12px; padding: 16px; margin: 12px 0 16px; background: #f5f7fa; flex-wrap: wrap; }
.item-filter { width: 180px; margin-left: auto; }
</style>
