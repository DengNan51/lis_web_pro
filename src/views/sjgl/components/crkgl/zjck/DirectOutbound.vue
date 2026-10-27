<script setup>
import { ref } from "vue";
import dayjs from "dayjs";
import StockPage from "../StockPage.vue";
import DirectOutboundDialog from "./DirectOutboundDialog.vue";

const dialogRef = ref();
const records = ref([
  { id: "1", orderNo: "CK20261015-014", createdAt: "2026-10-15 09:36", applicant: "XX", quantity: "2盒", status: "已出库" },
  { id: "2", orderNo: "", createdAt: "", quantity: "2瓶", status: "已出库" }
]);
const columns = [
  { prop: "orderNo", label: "出库单号", minWidth: 190 }, { prop: "createdAt", label: "出库时间", minWidth: 160 },
  { prop: "warehouse", label: "出库库房", minWidth: 120 }, { prop: "applicant", label: "领用人", minWidth: 100 },
  { prop: "group", label: "专业组", minWidth: 120 }, { prop: "productName", label: "出库商品", minWidth: 240 },
  { prop: "batchNo", label: "批号", minWidth: 110 }, { prop: "quantity", label: "数量", width: 90 },
  { prop: "amount", label: "金额", width: 100 }, { prop: "status", label: "状态", width: 100 }
];

// 每个选中的批号形成一条页面内记录，不编造单号、单价或金额。
const submitOutbound = (form) => {
  const createdAt = dayjs().format("YYYY-MM-DD HH:mm");
  records.value.push(...form.items.map((item) => ({ ...form, ...item, id: crypto.randomUUID(), orderNo: "", createdAt, quantity: `${item.quantity}${item.unit}`, status: "已出库" })));
};
</script>

<template>
  <StockPage title="直接出库" subtitle="不经过领用申请/审批：新增出库 → 选库房 → 双击批号加入 → 填数量与使用仪器 → 确认出库" :columns="columns" :rows="records" :search-fields="['orderNo', 'productName', 'batchNo']">
    <template #actions><el-button type="primary" @click="dialogRef.open()">新增出库</el-button></template>
    <template #tabs><div class="text-[14px] font-bold py-[4px]">直接出库记录</div></template>
    <template #dialogs><DirectOutboundDialog ref="dialogRef" @submit="submitOutbound" /></template>
  </StockPage>
</template>
