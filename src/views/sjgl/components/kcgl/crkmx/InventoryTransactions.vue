<script setup>
import { onMounted, ref } from "vue";
import { Download } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import { saveAs } from "file-saver";
import ShowTable from "@/components/showTable/index.vue";
import { transaction_page_api, transaction_summary_api, transaction_export_api } from "@/api/server/sjgl/reagentInventoryLedger";
import TransactionDetail from "./TransactionDetail.vue";
const query = ref({ date: [], type: "", keyword: "" }),
  detailRef = ref(),
  tableRef = ref(),
  summary = ref([]);
const labels = {
  receipt: "商品入库",
  outbound: "商品出库",
  transfer: "商品移库",
  transferPending: "商品移库（未完成）",
  return: "退库入库",
  profit: "盘盈入库",
  damage: "破损出库",
  loss: "盘亏出库",
  returnOut: "退货出库"
};
const displayLabels = {
  receipt: "入库",
  outbound: "出库",
  transfer: "移库",
  transferPending: "移库（未完成）",
  return: "退库",
  profit: "盘盈",
  damage: "报损",
  loss: "盘亏",
  returnOut: "退货出库"
};
const types = [
  { value: "", label: "全部单据类型" },
  ...Object.entries(labels)
    .filter(([value]) => value !== "transferPending")
    .map(([value, label]) => ({ value, label }))
];
const colors = {
  receipt: "#398b51",
  return: "#398b51",
  profit: "#8b36cf",
  outbound: "#409eff",
  damage: "#f56c6c",
  loss: "#d89549",
  returnOut: "#d89549",
  transfer: "#409eff",
  transferPending: "#409eff"
};
let applied = {};
let summaryRequest = 0;
let latestListRequest;
const columns = [
  // 类型、时间按完整内容预留宽度，剩余空间由单据号和总数量分配。
  { prop: "orderNo", label: "单据号", minWidth: 180 },
  { prop: "type", label: "类型", width: 150 },
  { prop: "time", label: "时间", width: 180 },
  { prop: "productCount", label: "商品品种", width: 100 },
  { prop: "quantity", label: "总数量", minWidth: 140 },
  { prop: "amount", label: "总价", width: 100 },
  { prop: "operator", label: "操作人", width: 110 },
  { prop: "operation", label: "详情", width: 70, fixed: "right" }
];
const getListApi = async (params) => {
  const currentRequest = transaction_page_api({ ...applied, ...params })
    .then((res) => {
      if (res.code !== 200) throw new Error("出入库明细查询失败");
      return res;
    })
    .catch(() => {
      if (currentRequest === latestListRequest) ElMessage.error("出入库明细查询失败");
      return { code: 200, data: { records: [], total: 0 } };
    });
  latestListRequest = currentRequest;
  // 表格组件会依次接收所有请求结果，旧请求改为等待最新请求，避免覆盖当前列表。
  let pending = currentRequest;
  let res;
  do {
    res = await pending;
    if (pending === latestListRequest) break;
    pending = latestListRequest;
  } while (true);
  const result = { ...res, data: { ...res.data } };
  if (result.code === 200)
    result.data.records = (result.data.records || []).map((item) => ({
      ...item,
      key: `${item.source}-${item.id}`,
      time: item.effectiveTime,
      type: displayLabels[item.type],
      typeLabel: labels[item.type],
      typeCode: item.type,
      productCount: `${item.productCount ?? 0}种`,
      quantity:
        item.quantity === null || item.quantity === undefined
          ? ""
          : `${["receipt", "return", "profit"].includes(item.type) ? "+" : ["outbound", "damage", "loss", "returnOut"].includes(item.type) ? "-" : ""}${item.quantity}${item.unit || ""}`,
      color: colors[item.type]
    }));
  return result;
};
const search = async () => {
  applied = {
    keyword: query.value.keyword,
    type: query.value.type,
    startDate: query.value.date?.[0] || null,
    endDate: query.value.date?.[1] || null
  };
  const request = ++summaryRequest;
  summary.value = [];
  tableRef.value.getList({}, true);
  try {
    const res = await transaction_summary_api(applied);
    if (request === summaryRequest && res.code === 200) {
      const items = res.data?.quantities || [];
      const quantity = (list, direction, sign) =>
        list
          .filter((x) => x.direction === direction)
          .map((x) => `${Number(x.quantity) === 0 ? "" : sign}${x.quantity}${x.unit || "（未设置单位）"}`)
          .join(" / ") || "0";
      const damageAndReturn = res.data?.damageAndReturnQuantities || [];
      summary.value = [
        { label: "周期内入库总量", value: quantity(items, "in", "+"), color: "#398b51" },
        { label: "周期内出库总量", value: quantity(items, "out", "-"), color: "#409eff" },
        {
          label: "破损/退库总量",
          value: `破损 ${quantity(damageAndReturn, "damage", "-")} / 退库 ${quantity(damageAndReturn, "return", "+")}`,
          color: "#f56c6c"
        },
        { label: "流水总单数", value: res.data?.orderCount ?? 0, color: "#303133" }
      ];
    }
  } catch {
    if (request === summaryRequest) ElMessage.error("出入库统计查询失败");
  }
};
const download = async () => {
  try {
    const data = await transaction_export_api(applied);
    saveAs(data, "出入库明细.xlsx");
  } catch {
    ElMessage.error("导出失败");
  }
};
onMounted(search);
</script>

<template>
  <section class="inventory-page">
    <header class="page-header">
      <h2>出入库查询 · 追溯</h2>
      <div class="header-actions"><el-button :icon="Download" @click="download">导出流水</el-button></div>
    </header>
    <div class="filter-panel">
      <label class="filter-item">
        日期
        <el-date-picker
          v-model="query.date"
          type="daterange"
          value-format="YYYY-MM-DD"
          range-separator="至"
          start-placeholder="选择日期"
          end-placeholder="选择日期"
          class="!w-[280px]"
        />
      </label>
      <el-select v-model="query.type" placeholder="全部单据类型" clearable class="!w-[180px]">
        <el-option v-for="item in types" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-input v-model="query.keyword" placeholder="单据号/商品名称/批号" clearable class="!w-[300px]" />
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="page-content">
      <div class="summary-grid transaction-summary">
        <div v-for="item in summary" :key="item.label" class="summary-card">
          <div class="summary-label">{{ item.label }}</div>
          <div class="summary-value" :style="{ color: item.color }">{{ item.value }}</div>
        </div>
      </div>
      <div class="table-area">
        <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" :page-size="50" row-key="key">
          <template #type="{ row }">
            <span :style="{ color: row.color }">{{ row.type }}</span>
          </template>
          <template #quantity="{ row }">
            <span :style="{ color: row.color }">{{ row.quantity }}</span>
          </template>
          <template #operation="{ row }"><el-button link :style="{ color: row.color }" @click="detailRef.open(row)">详情</el-button></template>
        </ShowTable>
      </div>
    </div>
    <TransactionDetail ref="detailRef" />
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
.table-area {
  flex: 1;
  min-height: 220px;
}
.summary-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 16px;
  flex-shrink: 0;
}
.summary-card {
  min-height: 94px;
  padding: 14px 16px;
  border: 1px solid #e7efff;
  border-radius: 6px;
  background: #fafcff;
}
.summary-label {
  font-size: 14px;
  color: #606266;
}
.summary-value {
  margin-top: 14px;
  font-size: 24px;
  font-weight: 500;
}
@media (max-width: 1200px) {
  .summary-grid {
    gap: 8px;
  }
  .summary-card {
    padding: 12px;
  }
}
.danger {
  color: #f56c6c;
}
.transaction-summary {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}
</style>
