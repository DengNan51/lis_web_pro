<script setup>
import { computed, ref } from "vue";
import dayjs from "dayjs";
import StockPage from "./StockPage.vue";
import DocumentWizard from "./DocumentWizard.vue";

const props = defineProps({ outbound: { type: Boolean, default: false } });
const wizardRef = ref();
const rows = ref(props.outbound ? [
  { id: "1", orderNo: "PS20261014-0001", type: "破损出库", reason: "耗材退回", status: "已审批" },
  { id: "2", orderNo: "PK20261014-0001", type: "盘亏出库", reason: "盘亏", status: "已驳回" }
] : [
  { id: "1", orderNo: "TK20261014-0001", type: "退库入库", reason: "耗材退回", status: "已审批" },
  { id: "2", orderNo: "PY20261014-0001", type: "盘盈入库", reason: "盘盈", status: "已驳回" }
]);
const columns = [
  { prop: "orderNo", label: "单据号", minWidth: 190 }, { prop: "createdAt", label: "时间", minWidth: 160 },
  { prop: "type", label: "类型", minWidth: 110 }, { prop: "productName", label: "商品", minWidth: 220 },
  { prop: "batchNo", label: "批号", minWidth: 120 }, { prop: "quantity", label: "数量", width: 80 },
  { prop: "reason", label: "原因", minWidth: 140 }, { prop: "operator", label: "操作人", width: 90 },
  { prop: "status", label: "状态", width: 100 }, { prop: "operation", label: "操作", width: 140, fixed: "right" }
];

// 两类调整单据按各自原型保留不同标题和单据类型。
const types = computed(() => props.outbound ? ["破损出库", "盘亏出库"] : ["退库入库", "盘盈入库"]);
// 类型筛选使用本页明确的类型选项。
const filters = computed(() => [{ prop: "type", placeholder: "全部类型", options: types.value }]);

// 提交只生成页面内单据，原型未定义的审批流程不自动流转。
const submitDocument = (form) => {
  rows.value.push({ ...form, id: crypto.randomUUID(), orderNo: "", createdAt: dayjs().format("YYYY-MM-DD HH:mm"), operator: form.keeper, status: "" });
};
</script>

<template>
  <StockPage :title="outbound ? '破损出库 / 盘亏出库' : '退库入库 / 盘盈入库'" :subtitle="outbound ? '科室破损出库与盘亏出库处理' : '科室退库入库与盘盈入库处理'" :columns="columns" :rows="rows" :filters="filters" :search-fields="['orderNo', 'productName', 'batchNo', 'reason']" :date-range="false">
    <template #actions><el-button type="primary" @click="wizardRef.open()">新建单据</el-button></template>
    <template #operation><el-button link type="primary" disabled>审批</el-button><el-button link type="danger" disabled>驳回</el-button></template>
    <template #dialogs><DocumentWizard ref="wizardRef" title="新建单据" :direction="outbound ? '出库' : '入库'" :types="types" :reasons="outbound ? ['破损', '过期', '停用', '变质'] : []" @submit="submitDocument" /></template>
  </StockPage>
</template>
