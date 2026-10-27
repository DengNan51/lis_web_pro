<script setup>
import { ref } from "vue";
import { Download } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import InventoryPage from "../InventoryPage.vue";
import TransactionDetail from "./TransactionDetail.vue";

const query = ref({ date: "", type: "", keyword: "" });
const detailType = ref("");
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
</script>

<template>
  <InventoryPage title="出入库查询 · 追溯" subtitle="单据级出入库流水 + 一盒一码全链路追溯（采购 → 入库 → 上机 → 在用）">
    <template #actions><el-button :icon="Download" disabled>导出流水</el-button></template>
    <template #filters>
      <label class="filter-item">日期<el-date-picker v-model="query.date" type="daterange" range-separator="至" start-placeholder="选择日期" end-placeholder="选择日期" class="!w-[280px]" /></label>
      <el-select v-model="query.type" placeholder="全部单据类型" clearable class="!w-[180px]"><el-option v-for="item in types" :key="item" :label="item" :value="item" /></el-select>
      <el-input v-model="query.keyword" placeholder="单据号/商品名称/批号" clearable class="!w-[300px]" /><el-button type="primary">查询</el-button>
    </template>
    <div class="summary-grid transaction-summary"><div v-for="item in summary" :key="item.label" class="summary-card"><div class="summary-label">{{ item.label }}</div><div class="summary-value" :style="{ color: item.color }">{{ item.value }}</div></div></div>
    <div class="table-area"><ShowTable :columns="columns" :data="rows" :index-type="false" :pagination-is-show="false" row-key="id"><template #type="{ row }"><span :style="{ color: row.color }">{{ row.type }}</span></template><template #quantity="{ row }"><span :style="{ color: row.color }">{{ row.quantity }}</span></template><template #operation="{ row }"><el-button link :style="{ color: row.color }" @click="detailType = row.type">详情</el-button></template></ShowTable></div>
    <template #footer><Pagination :total="16" :page="1" :size="30" :page-sizes="[30, 50, 100]" /></template>
    <template #dialogs><TransactionDetail v-model="detailType" /></template>
  </InventoryPage>
</template>

<style scoped>
.transaction-summary { grid-template-columns: repeat(4, minmax(0, 1fr)); }
</style>
