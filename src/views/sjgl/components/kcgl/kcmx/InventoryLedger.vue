<script setup>
import { ref } from "vue";
import { ArrowDown, ArrowRight, Download } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import InventoryPage from "../InventoryPage.vue";
import InventoryTrace from "./InventoryTrace.vue";

const query = ref({ keyword: "", warehouse: "", status: "", profession: "", expiryDate: "", receiptDate: "" });
const advanced = ref(false);
const traceVisible = ref(false);
const groups = ref([{ name: "生化组库房", count: 5, expanded: true }, { name: "免疫组库房", count: 3, expanded: true }]);
// 原型未填的单价、金额和批条码号留空，不补造商品信息。
const rows = [
  { id: "1", warehouse: "生化", productName: "雌二醇测定试剂盒", productCode: "SJ-IMM-0001", batchNo: "323233", expiryDate: "2026-12-08", expiryDescription: "正常 (剩115天)", specification: "100人份/盒", quantity: 20, price: "", amount: "", barcode: "", status: "正常" },
  { id: "2", warehouse: "免疫", productName: "", productCode: "", batchNo: "", expiryDate: "2026-11-02", expiryDescription: "临期 (剩17天)", specification: "", quantity: "", price: "", amount: "", barcode: "", status: "临期" },
  { id: "3", warehouse: "", productName: "", productCode: "", batchNo: "", expiryDate: "2026-10-02", expiryDescription: "过期 (剩0天)", specification: "", quantity: "", price: "", amount: "", barcode: "", status: "过期" }
];
const columns = [
  { prop: "warehouse", label: "仓库", width: 85 }, { prop: "productName", label: "商品名称", minWidth: 180 },
  { prop: "productCode", label: "商品编码", minWidth: 140 }, { prop: "batchNo", label: "批号", width: 100 },
  { prop: "expiryDate", label: "效期至", minWidth: 160 }, { prop: "specification", label: "规格", minWidth: 120 },
  { prop: "quantity", label: "库存数量", width: 90 }, { prop: "price", label: "单价", width: 90 },
  { prop: "amount", label: "金额", width: 100 }, { prop: "barcode", label: "批条码号", minWidth: 120 },
  { prop: "status", label: "状态", width: 80 }, { prop: "operation", label: "操作", width: 80, fixed: "right" }
];
</script>

<template>
  <InventoryPage title="库存明细账" subtitle="批号级台账 · 最小单位(人份)与库存单位双轨 · 每盒一码可展开">
    <template #actions><el-button :icon="Download" disabled>导出EXCEL</el-button></template>
    <template #filters>
      <el-input v-model="query.keyword" placeholder="搜索商品名称/编码/批号" clearable class="!w-[300px]" />
      <el-select v-model="query.warehouse" placeholder="全部仓库" clearable><el-option v-for="item in ['检验科库', '生化', '免疫']" :key="item" :label="item" :value="item" /></el-select>
      <el-select v-model="query.status" placeholder="全部状态" clearable><el-option v-for="item in ['正常', '临期', '过期']" :key="item" :label="item" :value="item" /></el-select>
      <el-button link type="primary" @click="advanced = !advanced">高级筛选<el-icon class="ml-[6px]"><ArrowDown v-if="!advanced" /><ArrowRight v-else /></el-icon></el-button><el-button type="primary">查询</el-button>
      <div v-if="advanced" class="advanced-filters">
        <label class="filter-item">效期区间<el-date-picker v-model="query.expiryDate" type="daterange" range-separator="至" start-placeholder="选择日期" end-placeholder="选择日期" class="!w-[270px]" /></label>
        <label class="filter-item">入库日期<el-date-picker v-model="query.receiptDate" type="daterange" range-separator="至" start-placeholder="选择日期" end-placeholder="选择日期" class="!w-[270px]" /></label>
        <label class="filter-item">专业<el-select v-model="query.profession" placeholder="全部专业" clearable><el-option v-for="item in ['生化', '免疫', '发光']" :key="item" :label="item" :value="item" /></el-select></label>
      </div>
    </template>
    <div class="ledger-total">共 <strong>1,286</strong> 品项 <span class="total-divider">|</span> 库存总金额 <strong>¥3,864,200.00</strong><span class="muted">（当前筛选 22 行 / 合计 ¥356,125.00）</span></div>
    <section v-for="group in groups" :key="group.name" class="warehouse-group">
      <button class="group-title" type="button" :aria-expanded="group.expanded" @click="group.expanded = !group.expanded"><el-icon><ArrowDown v-if="group.expanded" /><ArrowRight v-else /></el-icon>{{ group.name }}<span>（共{{ group.count }}个商品）</span></button>
      <div v-if="group.expanded" class="warehouse-table"><ShowTable :columns="columns" :data="rows" :index-type="false" :pagination-is-show="false" row-key="id"><template #expiryDate="{ row }"><div>{{ row.expiryDate }}</div><span :class="row.status == '正常' ? 'success' : row.status == '过期' ? 'danger' : 'near-expiry'">{{ row.expiryDescription }}</span></template><template #status="{ row }"><el-tag :type="row.status == '正常' ? 'success' : row.status == '过期' ? 'danger' : 'warning'" size="small" effect="light">{{ row.status }}</el-tag></template><template #operation><el-button link type="primary" @click="traceVisible = true">追溯</el-button></template></ShowTable></div>
    </section>
    <template #footer><Pagination :total="1286" :page="1" :size="20" /></template>
    <template #dialogs><InventoryTrace v-model="traceVisible" /></template>
  </InventoryPage>
</template>

<style scoped>
.advanced-filters { width: 100%; display: flex; gap: 20px; flex-wrap: wrap; padding-top: 10px; border-top: 1px solid #ebeef5; }
.ledger-total { border: 1px solid #e5e6eb; border-radius: 5px; padding: 14px 16px; font-size: 13px; }
.total-divider { color: #dcdfe6; padding: 0 12px; }
.warehouse-group { flex-shrink: 0; border: 1px solid #e5e6eb; }
.group-title { width: 100%; display: flex; align-items: center; gap: 8px; padding: 8px 16px; background: #f5f7fa; text-align: left; border: 0; cursor: pointer; font-size: 14px; font-weight: bold; line-height: 20px; color: #303133; }
.group-title span { color: #909399; font-size: 13px; font-weight: 400; }
.warehouse-table { height: 220px; }
.near-expiry { color: #e6a23c; }
</style>
