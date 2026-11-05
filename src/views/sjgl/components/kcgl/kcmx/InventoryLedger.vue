<script setup>
import { onMounted, ref } from "vue";
import { ArrowDown, ArrowRight, Download } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { saveAs } from "file-saver";
import Pagination from "@/components/pagination/index.vue";
import { getEnabledWarehouseList, getReagentEnums } from "@/api/server/sjgl/reagentBaseData";
import { ledger_page_api, ledger_summary_api, ledger_export_api } from "@/api/server/sjgl/reagentInventoryLedger";
import InventoryTrace from "./InventoryTrace.vue";

const query = ref({ keyword: "", warehouse: "", status: "", profession: "", expiryDate: [], receiptDate: [] });
const advanced = ref(false),
  traceRef = ref(),
  groups = ref([]),
  warehouses = ref([]),
  professions = ref([]);
const page = ref(1),
  size = ref(20),
  total = ref(0),
  summary = ref({ productCount: 0, rowCount: 0 }),
  loading = ref(false);
let applied = {};
let listRequest = 0,
  summaryRequest = 0;
const params = () => ({
  keyword: query.value.keyword,
  warehouseId: query.value.warehouse || null,
  status: query.value.status,
  profession: query.value.profession,
  expiryStart: query.value.expiryDate?.[0] || null,
  expiryEnd: query.value.expiryDate?.[1] || null,
  receiptStart: query.value.receiptDate?.[0] || null,
  receiptEnd: query.value.receiptDate?.[1] || null
});
const statusOf = (date) => {
  if (!date) return "";
  const today = new Date();
  const local = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  return date < local ? "过期" : "";
};
// 剩余天数按自然日计算；临期和正常仍以待配置的阈值为准。
const expiryDescription = (date, status) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date || "")) return status;
  const [year, month, day] = date.split("-").map(Number);
  const now = new Date();
  const days = Math.round((Date.UTC(year, month - 1, day) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 86400000);
  return days < 0 ? `已过期${-days}天` : `剩${days}天`;
};
const load = async () => {
  const request = ++listRequest;
  loading.value = true;
  try {
    const res = await ledger_page_api({ ...applied, pageNum: page.value, pageSize: size.value });
    if (request !== listRequest) return;
    if (res.code !== 200) {
      groups.value = [];
      total.value = 0;
      return;
    }
    total.value = Number(res.data?.total || 0);
    const byWarehouse = new Map();
    for (const item of res.data?.records || []) {
      const key = item.warehouseId;
      if (!byWarehouse.has(key)) byWarehouse.set(key, { id: key, name: item.warehouseName || "未设置", expanded: true, rows: [] });
      const status = statusOf(item.expiryDate);
      byWarehouse.get(key).rows.push({
        ...item,
        warehouse: item.instrumentName ? `${item.warehouseName} / ${item.instrumentName}` : item.warehouseName,
        status,
        expiryDescription: expiryDescription(item.expiryDate, status)
      });
    }
    groups.value = [...byWarehouse.values()];
  } catch (error) {
    if (request === listRequest) {
      groups.value = [];
      total.value = 0;
      throw error;
    }
  } finally {
    if (request === listRequest) loading.value = false;
  }
};
const search = async () => {
  if (query.value.status === "normal" || query.value.status === "near") {
    ElMessage.warning("临期阈值尚未配置，暂无法按正常或临期筛选");
    return;
  }
  applied = params();
  page.value = 1;
  summary.value = { productCount: 0, rowCount: 0 };
  const request = ++summaryRequest;
  try {
    const [stats] = await Promise.all([ledger_summary_api(applied), load()]);
    if (request === summaryRequest && stats.code === 200) summary.value = stats.data;
  } catch {
    if (request === summaryRequest) ElMessage.error("库存明细查询失败");
  }
};
const changePage = async (value) => {
  page.value = value.page;
  size.value = value.size;
  try {
    await load();
  } catch {
    ElMessage.error("库存明细查询失败");
  }
};
const download = async () => {
  try {
    const data = await ledger_export_api(applied);
    saveAs(data, "库存明细.xlsx");
  } catch {
    ElMessage.error("导出失败");
  }
};
onMounted(async () => {
  try {
    const [w, dict] = await Promise.all([getEnabledWarehouseList(), getReagentEnums()]);
    warehouses.value = w.data || [];
    professions.value = dict.ReagentProfessionEnum || [];
  } catch {
    ElMessage.error("筛选选项加载失败");
  }
  await search();
});
</script>

<template>
  <section class="inventory-page">
    <header class="page-header">
      <h2>库存明细账</h2>
      <div class="header-actions"><el-button :icon="Download" @click="download">导出EXCEL</el-button></div>
    </header>
    <div class="filter-panel">
      <el-input v-model="query.keyword" placeholder="搜索商品名称/编码/批号" clearable class="!w-[300px]" />
      <el-select v-model="query.warehouse" placeholder="全部仓库" clearable>
        <el-option v-for="item in warehouses" :key="item.id" :label="item.warehouseName" :value="item.id" />
      </el-select>
      <el-select v-model="query.status" placeholder="全部状态" clearable>
        <el-option
          v-for="item in [
            { label: '全部状态', value: '' },
            { label: '正常', value: 'normal' },
            { label: '临期', value: 'near' },
            { label: '过期', value: 'expired' }
          ]"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
      <el-button link type="primary" @click="advanced = !advanced">
        高级筛选
        <el-icon class="ml-[6px]">
          <ArrowDown v-if="!advanced" />
          <ArrowRight v-else />
        </el-icon>
      </el-button>
      <el-button type="primary" @click="search">查询</el-button>
      <div v-if="advanced" class="advanced-filters">
        <label class="filter-item">
          效期区间
          <el-date-picker
            v-model="query.expiryDate"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="选择日期"
            end-placeholder="选择日期"
            class="!w-[270px]"
          />
        </label>
        <label class="filter-item">
          入库日期
          <el-date-picker
            v-model="query.receiptDate"
            type="daterange"
            value-format="YYYY-MM-DD"
            range-separator="至"
            start-placeholder="选择日期"
            end-placeholder="选择日期"
            class="!w-[270px]"
          />
        </label>
        <label class="filter-item">
          专业
          <el-select v-model="query.profession" placeholder="全部专业" clearable>
            <el-option v-for="item in professions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </label>
      </div>
    </div>
    <div class="page-content">
      <div class="ledger-total">
        共
        <strong>{{ summary.productCount }}</strong>
        品项
        <span class="muted">（当前筛选 {{ summary.rowCount }} 行）</span>
      </div>
      <section v-for="group in groups" :key="group.id" class="warehouse-group">
        <button class="group-title" type="button" :aria-expanded="group.expanded" @click="group.expanded = !group.expanded">
          <el-icon>
            <ArrowDown v-if="group.expanded" />
            <ArrowRight v-else />
          </el-icon>
          {{ group.name }}
          <span v-if="summary.warehouseCounts?.some((item) => String(item.warehouseId) === String(group.id))">
            （共 {{ summary.warehouseCounts.find((item) => String(item.warehouseId) === String(group.id)).productCount }} 个商品）
          </span>
        </button>
        <div v-if="group.expanded" class="warehouse-table">
          <!-- 库房内明细完整展示，不单独分页。 -->
          <el-table v-loading="loading" :data="group.rows" border row-key="id">
            <el-table-column prop="warehouse" label="仓库" width="85" show-overflow-tooltip />
            <el-table-column prop="productName" label="商品名称" min-width="180" show-overflow-tooltip />
            <el-table-column prop="productCode" label="商品编码" min-width="140" show-overflow-tooltip />
            <el-table-column prop="batchNo" label="批号" width="100" show-overflow-tooltip />
            <el-table-column prop="expiryDate" label="效期至" min-width="160">
              <template #default="{ row }">
                <div>{{ row.expiryDate }}</div>
                <span :class="row.status === '正常' ? 'success' : row.status === '过期' ? 'danger' : ''">{{ row.expiryDescription }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="specification" label="规格" min-width="120" show-overflow-tooltip />
            <el-table-column prop="quantity" label="库存数量" width="90" />
            <el-table-column prop="barcode" label="批条码号" min-width="120" show-overflow-tooltip />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag
                  v-if="row.status"
                  :type="row.status === '正常' ? 'success' : row.status === '过期' ? 'danger' : 'warning'"
                  size="small"
                  effect="light"
                >
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" fixed="right">
              <template #default="{ row }"><el-button link type="primary" @click="traceRef.open(row)">追溯</el-button></template>
            </el-table-column>
          </el-table>
        </div>
      </section>
    </div>
    <Pagination :total="total" :page="page" :size="size" @onChange="changePage" />
    <InventoryTrace ref="traceRef" />
  </section>
</template>

<style scoped>
.inventory-page {
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 0 16px 8px;
  background: #fff;
  color: #303133;
  overflow: hidden;
}
.page-header {
  box-sizing: border-box;
  height: 49px;
  margin: 0 -16px;
  padding: 8px 16px;
  border-bottom: 1px solid #e5e6eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;
  line-height: 20px;
}
.page-header h2 {
  margin: 0;
  font-size: 14px;
  font-weight: bold;
  color: #303133;
  line-height: 20px;
}
.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}
.filter-panel {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}
.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}
.filter-panel :deep(.el-select) {
  width: 150px;
}
.filter-panel :deep(.keyword-input) {
  width: 235px;
}
.page-content {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: auto;
}
.muted {
  color: #909399;
  font-size: 12px;
}
.danger {
  color: #f56c6c;
}
.success {
  color: #67c23a;
}
.advanced-filters {
  width: 100%;
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  padding-top: 10px;
  border-top: 1px solid #ebeef5;
}
.ledger-total {
  border: 1px solid #e5e6eb;
  border-radius: 5px;
  padding: 14px 16px;
  font-size: 13px;
}
.total-divider {
  color: #dcdfe6;
  padding: 0 12px;
}
.warehouse-group {
  flex-shrink: 0;
  border: 1px solid #e5e6eb;
}
.group-title {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: #f5f7fa;
  text-align: left;
  border: 0;
  cursor: pointer;
  font-size: 14px;
  font-weight: bold;
  line-height: 20px;
  color: #303133;
}
.group-title span {
  color: #909399;
  font-size: 13px;
  font-weight: 400;
}
.near-expiry {
  color: #e6a23c;
}
</style>
