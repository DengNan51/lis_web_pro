<script setup>
import { onMounted, ref } from "vue";
import { ArrowDown, ArrowRight, Download, WarningFilled } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { saveAs } from "file-saver";
import Pagination from "@/components/pagination/index.vue";
import { getEnabledWarehouseList, getReagentEnums } from "@/api/server/sjgl/reagentBaseData";
import { ledger_page_api, ledger_summary_api, ledger_export_api, ledger_freeze_api, ledger_freeze_pending_orders_api } from "@/api/server/sjgl/reagentInventoryLedger";
import InventoryTrace from "./InventoryTrace.vue";
import FrozenBatchLoss from "./FrozenBatchLoss.vue";

const query = ref({ keyword: "", warehouse: "", status: "", profession: "", expiryDate: [], receiptDate: [] });
const advanced = ref(false),
  traceRef = ref(),
  lossRef = ref(),
  groups = ref([]),
  warehouses = ref([]),
  professions = ref([]);
const page = ref(1),
  size = ref(20),
  total = ref(0),
  summary = ref({ productCount: 0, rowCount: 0 }),
  loading = ref(false);
const freezeLoading = ref(false);
const freezeDialogVisible = ref(false);
const freezeRow = ref(null);
const freezeReason = ref("");
const freezeRemark = ref("");
const pendingOrders = ref([]);
const pendingOrdersLoading = ref(false);
const freezeReasons = ["包装破损/试剂泄露", "厂家召回/质量风险", "温度异常（失控）", "其他原因"];
let applied = {};
let listRequest = 0,
  summaryRequest = 0,
  pendingOrdersRequest = 0;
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
const money = (value) => value == null ? "" : `¥${Number(value).toFixed(2)}`;
const statusOf = (status) => ({ normal: "正常", near: "临期", expired: "过期", unset: "未设置效期", disposed: "报损" }[status] || "");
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
      const key = item.warehouseName || "未设置";
      if (!byWarehouse.has(key)) byWarehouse.set(key, { id: key, name: key, expanded: true, rows: [] });
      const status = statusOf(item.status);
      byWarehouse.get(key).rows.push({
        ...item,
        warehouse: item.warehouseName,
        status,
        expiryDescription: expiryDescription(item.expiryDate, item.status === "disposed" ? "" : status)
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
const refresh = async () => {
  const request = ++summaryRequest;
  try {
    const [stats] = await Promise.all([ledger_summary_api(applied), load()]);
    if (request === summaryRequest && stats.code === 200) summary.value = stats.data;
  } catch {
    if (request === summaryRequest) ElMessage.error("库存明细查询失败");
  }
};
const search = async () => {
  applied = params();
  page.value = 1;
  await refresh();
};
const refreshAfterDisposal = async () => {
  page.value = 1;
  await refresh();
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
const updateFrozen = async (row, frozen, reason = "", remark = "") => {
  freezeLoading.value = true;
  try {
    const result = await ledger_freeze_api({ stockId: row.id, frozen, reason, remark });
    if (result.code === 200) {
      freezeDialogVisible.value = false;
      ElMessage.success(frozen ? "停用成功" : "启用成功");
      await refresh();
    }
  } catch (error) {
    if (!error?.response && !error?.code) {
      ElMessage.error("操作失败，请稍后重试");
    }
  } finally {
    freezeLoading.value = false;
  }
};
const toggleFrozen = async (row, frozen) => {
  if (freezeLoading.value) return;
  if (frozen) {
    freezeRow.value = { ...row };
    freezeReason.value = "";
    freezeRemark.value = "";
    pendingOrders.value = [];
    pendingOrdersLoading.value = true;
    freezeDialogVisible.value = true;
    const request = ++pendingOrdersRequest;
    try {
      const res = await ledger_freeze_pending_orders_api(row.id);
      if (request === pendingOrdersRequest && res.code === 200) {
        pendingOrders.value = res.data || [];
      }
    } catch {
      if (request === pendingOrdersRequest) {
        pendingOrders.value = [];
      }
    } finally {
      if (request === pendingOrdersRequest) {
        pendingOrdersLoading.value = false;
      }
    }
    return;
  }
  try {
    await ElMessageBox.confirm(`解除停用将应用于 ${row.batchWarehouseNames || row.warehouseName} 的同批次库存。`, "解除停用", { type: "warning" });
  } catch {
    return;
  }
  await updateFrozen(row, false);
};
const confirmFreeze = async () => {
  if (freezeLoading.value || pendingOrdersLoading.value || pendingOrders.value.length > 0 || !freezeRow.value) return;
  if (!freezeReason.value) {
    ElMessage.warning("请选择停用原因");
    return;
  }
  await updateFrozen(freezeRow.value, true, freezeReason.value, freezeRemark.value.trim());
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
            { label: '过期', value: 'expired' },
            { label: '冻结', value: 'frozen' },
            { label: '报损', value: 'disposed' }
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
        品项<span v-if="summary.totalAmount != null"> | 库存总金额 {{ money(summary.totalAmount) }}</span>
        <span class="muted">（当前筛选 {{ summary.rowCount }} 行<template v-if="summary.amount != null">，合计 {{ money(summary.amount) }}</template>）</span>
      </div>
      <section v-for="group in groups" :key="group.id" class="warehouse-group">
        <button class="group-title" type="button" :aria-expanded="group.expanded" @click="group.expanded = !group.expanded">
          <el-icon>
            <ArrowDown v-if="group.expanded" />
            <ArrowRight v-else />
          </el-icon>
          {{ group.name }}
          <span>（本页 {{ group.rows.length }} 个批次）</span>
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
            <el-table-column label="单价" min-width="120"><template #default="{ row }">{{ money(row.unitPrice) }}</template></el-table-column>
            <el-table-column label="金额" min-width="120"><template #default="{ row }">{{ money(row.amount) }}</template></el-table-column>
            <el-table-column prop="barcode" label="批条码号" min-width="120" show-overflow-tooltip />
            <el-table-column prop="status" label="状态" width="120">
              <template #default="{ row }">
                <el-tooltip v-if="row.frozen && row.status !== '报损'" :content="row.freezeReason || '冻结'"><el-tag type="danger" size="small">{{ row.batchFullyFrozen ? "冻结" : "部分冻结" }}</el-tag></el-tooltip>
                <el-tag
                  v-if="(!row.frozen || row.status === '报损') && row.status"
                  :type="row.status === '正常' ? 'success' : row.status === '过期' ? 'danger' : 'warning'"
                  size="small"
                  effect="light"
                >
                  {{ row.status }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="190" fixed="right">
              <template #default="{ row }">
                <el-button link type="primary" @click="traceRef.open(row)">追溯</el-button>
                <el-button v-if="!row.batchFullyFrozen" link type="danger" :disabled="freezeLoading" @click="toggleFrozen(row, true)">停用</el-button>
                <el-tooltip
                  v-if="row.batchAnyFrozen"
                  :disabled="!row.batchHasPendingLossOut"
                  :content="row.batchPendingLossOutReason || '该批次仍有出库单待审核，请先处理单据'"
                >
                  <span class="ml-3" :tabindex="row.batchHasPendingLossOut ? 0 : undefined">
                    <el-button link type="success" :disabled="freezeLoading || row.batchHasPendingLossOut" @click="toggleFrozen(row, false)">解除</el-button>
                    <el-button v-if="row.batchFullyFrozen && (row.batchQuantity ?? row.quantity) > 0" link type="danger" :disabled="row.batchHasPendingLossOut" @click="lossRef.open(row)">发起报损</el-button>
                  </span>
                </el-tooltip>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </section>
    </div>
    <Pagination :total="total" :page="page" :size="size" @onChange="changePage" />
    <el-dialog v-model="freezeDialogVisible" width="680px" :close-on-click-modal="false" :before-close="freezeLoading ? () => {} : undefined" append-to-body>
      <template #header>
        <div class="freeze-title"><el-icon><WarningFilled /></el-icon>停用批号警告</div>
      </template>
      <template v-if="freezeRow">
        <div class="freeze-details">
          <div><span>商品名称：</span><strong>{{ freezeRow.productName }}</strong></div>
          <div><span>批号：</span><strong>{{ freezeRow.batchNo }}</strong></div>
          <div><span>效期：</span><strong>{{ freezeRow.expiryDate || "未设置" }}</strong></div>
          <div><span>仓库：</span><strong>{{ freezeRow.batchWarehouseNames || freezeRow.warehouseName }}</strong></div>
          <div><span>{{ freezeRow.batchQuantity == null ? "当前行数量：" : "账面数量：" }}</span><strong class="freeze-quantity">{{ freezeRow.batchQuantity ?? freezeRow.quantity ?? "未获取" }}{{ freezeRow.packageUnit || "" }}</strong></div>
        </div>
        <div v-if="pendingOrdersLoading || pendingOrders.length" v-loading="pendingOrdersLoading" class="freeze-pending">
          <div class="freeze-reason-label">未处理订单</div>
          <el-table :data="pendingOrders" border size="small" max-height="200">
            <el-table-column prop="orderType" label="单据类型" width="95" show-overflow-tooltip />
            <el-table-column prop="orderNo" label="单据编号" min-width="145" show-overflow-tooltip />
            <el-table-column prop="applicantName" label="申领人" width="95" show-overflow-tooltip />
            <el-table-column prop="applyDate" label="申领日期" width="105" />
            <el-table-column prop="quantity" label="申领数量" width="80" />
            <el-table-column prop="status" label="当前状态" width="85">
              <template #default="{ row }">
                <el-tag type="warning" size="small">{{ row.status }}</el-tag>
              </template>
            </el-table-column>
          </el-table>
          <div v-if="pendingOrders.length" class="freeze-pending-tip">
            当前停用的商品存在未处理的申领单/出库单，请先处理单据后再停用。
          </div>
        </div>
        <div class="freeze-reason-label"><span class="danger">*</span> 停用原因</div>
        <el-select v-model="freezeReason" placeholder="请选择停用原因" class="!w-full" :disabled="freezeLoading">
          <el-option v-for="reason in freezeReasons" :key="reason" :label="reason" :value="reason" />
        </el-select>
        <div class="freeze-reason-label">补充说明</div>
        <el-input v-model="freezeRemark" type="textarea" :rows="3" maxlength="500" show-word-limit placeholder="请输入补充说明" :disabled="freezeLoading" />
        <div class="freeze-notice">
          <strong>系统处理逻辑：</strong>
          <div>1. 该批号可用库存将立即清零，物理库存予以保留。</div>
          <div>2. 系统将拦截该批号的所有出库/申领请求。</div>
          <div>3. 建议将实物移至【隔离区/待处理区】等待后续报损或退回。</div>
        </div>
      </template>
      <template #footer>
        <el-button :disabled="freezeLoading" @click="freezeDialogVisible = false">取消</el-button>
        <el-button type="danger" :loading="freezeLoading" :disabled="pendingOrdersLoading || pendingOrders.length > 0" @click="confirmFreeze">确认停用</el-button>
      </template>
    </el-dialog>
    <InventoryTrace ref="traceRef" />
    <FrozenBatchLoss ref="lossRef" @submit="refreshAfterDisposal" />
  </section>
</template>

<style scoped>
.freeze-title { display: flex; align-items: center; gap: 10px; color: #f56c6c; font-size: 20px; font-weight: 600; }
.freeze-title .el-icon { font-size: 24px; }
.freeze-details { padding: 14px 16px; background: #f5f7fa; border-radius: 4px; }
.freeze-details > div { display: flex; gap: 12px; padding: 6px 0; }
.freeze-details span { width: 84px; color: #606266; flex-shrink: 0; }
.freeze-details strong { color: #303133; font-weight: 500; overflow-wrap: anywhere; }
.freeze-details .freeze-quantity { color: #67c23a; font-size: 18px; font-weight: 600; }
.freeze-reason-label { margin: 20px 0 8px; font-weight: 600; }
.freeze-pending-tip { margin-top: 8px; color: #f56c6c; font-size: 12px; }
.freeze-notice { margin-top: 20px; padding: 12px 16px; color: #f56c6c; background: #fef0f0; line-height: 1.8; }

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
