<script setup>
import { onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import Pagination from "@/components/pagination/index.vue";
import SearchSelectVal from "@/components/searchSelectVal/index.vue";
import { zylxwh_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { getVerifyItemPage, updateVerifyItem } from "@/api/server/sjgl/reagentVerify";

const query = ref({ keyword: "", specialtyId: "", status: null, compareFlag: null });
const items = ref([]);
const loading = ref(false);
const page = ref(1);
const pageSize = ref(20);
const total = ref(0);
const changingItemIds = ref(new Set());
let requestVersion = 0;

const teaVisible = ref(false);
const teaSaving = ref(false);
const editingItem = ref(null);
const tea = ref(null);

// 只展示最后一次筛选结果，参比状态变化后校正当前页码。
const loadItems = async () => {
  const version = ++requestVersion;
  loading.value = true;
  try {
    const { data } = await getVerifyItemPage({
      ...query.value,
      specialtyId: query.value.specialtyId || null,
      pageNum: page.value,
      pageSize: pageSize.value
    });
    if (version != requestVersion) return;
    items.value = data.records;
    total.value = data.total;
    const lastPage = Math.max(1, Math.ceil(total.value / pageSize.value));
    if (page.value > lastPage) {
      page.value = lastPage;
      await loadItems();
    }
  } finally {
    if (version == requestVersion) loading.value = false;
  }
};

// 筛选条件变化后从第一页查询。
const search = () => {
  page.value = 1;
  loadItems();
};

// 切换页码或每页条数。
const changePage = ({ page: nextPage, size }) => {
  page.value = nextPage;
  pageSize.value = size;
  loadItems();
};

// 仅提交参比状态，保存后刷新筛选结果。
const changeCompareFlag = async (row, compareFlag) => {
  changingItemIds.value.add(row.itemId);
  try {
    await updateVerifyItem({ itemId: row.itemId, compareFlag });
    row.compareFlag = compareFlag;
    await loadItems();
  } finally {
    changingItemIds.value.delete(row.itemId);
  }
};

// 打开当前项目的允许误差设置。
const openTea = (row) => {
  editingItem.value = row;
  tea.value = row.tea;
  teaVisible.value = true;
};

// 只保存 TEa，避免覆盖另行修改的参比状态。
const saveTea = async () => {
  if (!(tea.value > 0 && tea.value <= 100)) return ElMessage.warning("请输入大于 0 且不超过 100 的 TEa");
  teaSaving.value = true;
  try {
    await updateVerifyItem({ itemId: editingItem.value.itemId, tea: tea.value });
    teaVisible.value = false;
    ElMessage.success("保存成功");
    await loadItems();
  } finally {
    teaSaving.value = false;
  }
};

onMounted(loadItems);
</script>

<template>
  <section class="verification-table-page">
    <h3 class="section-title">比对项目管理</h3>
    <p class="muted item-description">项目数据同步自 LIS 系统，在此可维护参比状态和验证用的允许误差（TEa）。</p>
    <div class="toolbar">
      <el-input v-model.trim="query.keyword" placeholder="输入项目名称/简称" clearable class="item-search" @keyup.enter="search" @clear="search" />
      <SearchSelectVal v-model="query.specialtyId" :http-fn="zylxwh_getTableList" label="tname" value="id" list-name="records" page-key="pageNum" page-size-key="pageSize" placeholder="全部专业" class="item-filter" clearable @change="search" />
      <el-select v-model="query.status" placeholder="全部状态" class="item-filter" clearable :value-on-clear="null" @change="search">
        <el-option label="启用" :value="1" />
        <el-option label="停用" :value="0" />
      </el-select>
      <el-select v-model="query.compareFlag" placeholder="全部参比状态" class="item-filter" clearable :value-on-clear="null" @change="search">
        <el-option label="参与" :value="1" />
        <el-option label="不参与" :value="0" />
      </el-select>
      <el-button @click="search">查询</el-button>
    </div>
    <el-table v-loading="loading" :data="items" row-key="itemId" border height="100%">
      <el-table-column prop="itemName" label="项目名称" min-width="160" />
      <el-table-column prop="itemShortName" label="项目简称" min-width="120" />
      <el-table-column label="是否参与比对" min-width="150">
        <template #default="{ row }">
          <el-switch :model-value="row.compareFlag" :active-value="1" :inactive-value="0" active-text="参与" inactive-text="不参与" :loading="changingItemIds.has(row.itemId)" @change="(value) => changeCompareFlag(row, value)" />
        </template>
      </el-table-column>
      <el-table-column label="允许误差（TEa%）" min-width="150">
        <template #default="{ row }">{{ row.tea ? `${row.tea}%` : "—" }}</template>
      </el-table-column>
      <el-table-column label="状态" min-width="100">
        <template #default="{ row }"><el-tag :type="row.status == 1 ? 'success' : 'info'" effect="plain">{{ row.status == 1 ? "启用" : "停用" }}</el-tag></template>
      </el-table-column>
      <el-table-column prop="specialtyName" label="专业" min-width="100" />
      <el-table-column label="操作" width="110">
        <template #default="{ row }"><el-button link type="primary" @click="openTea(row)">修改 TEa</el-button></template>
      </el-table-column>
    </el-table>
    <Pagination class="pagination" :total="total" :page="page" :size="pageSize" @onChange="changePage" />

    <el-dialog v-model="teaVisible" title="修改允许误差（TEa）" width="420px" :close-on-click-modal="false" :show-close="!teaSaving" :close-on-press-escape="!teaSaving">
      <p>{{ editingItem?.itemName }}</p>
      <el-input-number v-model="tea" aria-label="允许误差（TEa）" :min="0" :max="100" :precision="2" :step="0.01" controls-position="right" /> %
      <template #footer>
        <el-button :disabled="teaSaving" @click="teaVisible = false">取消</el-button>
        <el-button type="primary" :loading="teaSaving" @click="saveTea">确定</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.item-description { margin: -6px 0 16px; }
.item-search { width: 220px; }
.item-filter { width: 170px; }
.pagination { margin-top: 16px; display: flex; justify-content: flex-end; }
</style>
