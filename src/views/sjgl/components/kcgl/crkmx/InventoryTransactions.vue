<script setup>
import { onMounted, ref } from "vue";
import { Download } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import TransactionDetail from "./TransactionDetail.vue";

const query = ref({ date: "", type: "", keyword: "" });
const detailRef = ref();
const tableRef = ref();
const summary = [{ label: "周期内入库总量", value: "+500 件", color: "#398b51" }, { label: "周期内出库总量", value: "-400 件", color: "#409eff" }, { label: "破损/退库总量", value: "-20 件", color: "#f56c6c" }, { label: "流水总单数", value: "30", color: "#303133" }];
const types = ["商品入库", "商品出库", "商品移库", "退库入库", "盘盈入库", "破损出库", "盘亏出库"];
const rows = [
  { id: "1", orderNo: "RK20261015-0012", type: "入库", time: "2026-10-15 08:52", productName: "雌二醇测定试剂盒", batchNo: "240315", quantity: "+20盒", price: "", amount: "", operator: "张三", color: "#398b51" },
  { id: "2", orderNo: "CK20261015-0012", type: "出库", time: "2026-10-15 08:52", productName: "降钙素原测定试剂盒", batchNo: "240315", quantity: "-20盒", price: "", amount: "", operator: "张三", color: "#409eff" },
  { id: "3", orderNo: "BS20261015-0012", type: "报损", time: "2026-10-15 08:52", productName: "", batchNo: "240315", quantity: "-20盒", price: "", amount: "", operator: "张三", color: "#f56c6c" },
  { id: "4", orderNo: "PY20261015-0012", type: "盘盈", time: "2026-10-15 08:52", productName: "", batchNo: "240315", quantity: "+20盒", price: "", amount: "", operator: "张三", color: "#8b36cf" },
  { id: "5", orderNo: "PK20261015-0012", type: "盘亏", time: "2026-10-15 08:52", productName: "", batchNo: "240315", quantity: "-20盒", price: "", amount: "", operator: "张三", color: "#d89549" }
];
const columns = [
  { prop: "orderNo", label: "单据号", minWidth: 180 }, { prop: "type", label: "类型", width: 85 },
  { prop: "time", label: "时间", minWidth: 155 }, { prop: "productName", label: "商品信息", minWidth: 220 },
  { prop: "batchNo", label: "批号", width: 100 }, { prop: "quantity", label: "数量", width: 90 },
  { prop: "price", label: "单价", width: 90 }, { prop: "amount", label: "总价", width: 100 },
  { prop: "operator", label: "操作人", width: 85 }, { prop: "operation", label: "详情", width: 85, fixed: "right" }
];

// 使用现有示例模拟分页响应，分页参数由 ShowTable 提供。
const getListApi = async (params) => {
  const start = (params.pageNum - 1) * params.pageSize;
  return { code: 200, data: { records: rows.slice(start, start + params.pageSize), total: rows.length } };
};

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
};

onMounted(search);
</script>

<template>
  <section class="inventory-page">
    <header class="page-header">
      <h2>出入库查询 · 追溯</h2>
      <div class="header-actions"><el-button :icon="Download" disabled>导出流水</el-button></div>
    </header>
    <div class="filter-panel">
      <label class="filter-item">日期<el-date-picker v-model="query.date" type="daterange" range-separator="至" start-placeholder="选择日期" end-placeholder="选择日期" class="!w-[280px]" /></label>
      <el-select v-model="query.type" placeholder="全部单据类型" clearable class="!w-[180px]"><el-option v-for="item in types" :key="item" :label="item" :value="item" /></el-select>
      <el-input v-model="query.keyword" placeholder="单据号/商品名称/批号" clearable class="!w-[300px]" /><el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="page-content">
      <div class="summary-grid transaction-summary"><div v-for="item in summary" :key="item.label" class="summary-card"><div class="summary-label">{{ item.label }}</div><div class="summary-value" :style="{ color: item.color }">{{ item.value }}</div></div></div>
      <div class="table-area"><ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" :page-size="30" row-key="id"><template #type="{ row }"><span :style="{ color: row.color }">{{ row.type }}</span></template><template #quantity="{ row }"><span :style="{ color: row.color }">{{ row.quantity }}</span></template><template #operation="{ row }"><el-button link :style="{ color: row.color }" @click="detailRef.open(row.type)">详情</el-button></template></ShowTable></div>
    </div>
    <TransactionDetail ref="detailRef" />
  </section>
</template>

<style scoped>
.inventory-page { height: 100%; display: flex; flex-direction: column; gap: 8px; padding: 0 16px 8px; background: #fff; color: #303133; overflow: hidden; }
.page-header { box-sizing: border-box; height: 49px; margin: 0 -16px; padding: 8px 16px; border-bottom: 1px solid #e5e6eb; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-shrink: 0; line-height: 20px; }
.page-header h2 { margin: 0; font-size: 14px; font-weight: bold; color: #303133; line-height: 20px; }
.header-actions { display: flex; align-items: center; gap: 12px; }
.filter-panel { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; flex-shrink: 0; }
.filter-item { display: flex; align-items: center; gap: 8px; font-size: 14px; }
.filter-panel :deep(.el-select) { width: 150px; }
.filter-panel :deep(.keyword-input) { width: 235px; }
.page-content { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; overflow: auto; }
.table-area { flex: 1; min-height: 220px; }
.summary-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 16px; flex-shrink: 0; }
.summary-card { min-height: 94px; padding: 14px 16px; border: 1px solid #e7efff; border-radius: 6px; background: #fafcff; }
.summary-label { font-size: 14px; color: #606266; }
.summary-value { margin-top: 14px; font-size: 24px; font-weight: 500; }
@media (max-width: 1200px) { .summary-grid { gap: 8px; } .summary-card { padding: 12px; } }
.danger { color: #f56c6c; }
.transaction-summary { grid-template-columns: repeat(4, minmax(0, 1fr)); }
</style>
