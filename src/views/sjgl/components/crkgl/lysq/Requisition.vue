<script setup>
import { ref } from "vue";
import dayjs from "dayjs";
import StockPage from "../StockPage.vue";
import RequisitionDialog from "./RequisitionDialog.vue";
import { requestRecords } from "../requestRecords";

const dialogRef = ref();
const columns = [
  { prop: "orderNo", label: "申领单号", minWidth: 190 }, { prop: "createdAt", label: "申领时间", minWidth: 160 },
  { prop: "productName", label: "商品", minWidth: 240 }, { prop: "quantity", label: "数量", width: 90 },
  { prop: "amount", label: "预估金额", minWidth: 100 }, { prop: "group", label: "专业组", minWidth: 140 },
  { prop: "applicant", label: "申领人", minWidth: 100 }, { prop: "purpose", label: "用途", minWidth: 140 },
  { prop: "status", label: "状态", width: 110 }, { prop: "operation", label: "操作", width: 110, fixed: "right" }
];
const filters = [
  { prop: "group", placeholder: "全部专业组", options: ["生化组", "免疫组", "临检组"] },
  { prop: "instrument", placeholder: "全部仪器", options: ["仪器1", "仪器2", "仪器3"] }
];

// 本地申请进入待审批列表，不生成未定义编号、金额或审批结果。
const submitRequest = (form) => {
  requestRecords.value.push({ ...form, id: crypto.randomUUID(), orderNo: "", createdAt: dayjs().format("YYYY-MM-DD HH:mm"), productName: form.items.map((item) => item.productName).join("、"), quantity: form.items.map((item) => `${item.quantity}${item.unit}`).join("、"), status: "待审批" });
};
</script>

<template>
  <StockPage title="商品申领" subtitle="按商品或按项目套餐申领试剂耗材，提交后进入领用审批" :columns="columns" :rows="requestRecords" :filters="filters" :search-fields="['orderNo', 'productName', 'applicant', 'group']">
    <template #actions><el-button type="primary" @click="dialogRef.open()">领用申请</el-button></template>
    <template #operation="{ row }"><el-button link type="primary" @click="dialogRef.open(row)">再次申领</el-button></template>
    <template #dialogs><RequisitionDialog ref="dialogRef" @submit="submitRequest" /></template>
  </StockPage>
</template>
