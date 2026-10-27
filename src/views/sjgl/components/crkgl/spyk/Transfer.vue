<script setup>
import { ref } from "vue";
import StockPage from "../StockPage.vue";
import CustomForm from "@/components/CustomForm/index.vue";

const visible = ref(false);
const form = ref({});
const rows = ref([
  { id: "1", orderNo: "YK2061012-0001", createdAt: "2026-10-12 09:05", productName: "需氧血培养瓶", quantity: "2瓶", sourceWarehouse: "检验科二级库", targetWarehouse: "微生物培养室", operator: "XXX", status: "已完成", confirmation: "已确认" },
  { id: "2", orderNo: "YK2061012-0002", createdAt: "2026-10-12 09:10", productName: "谷丙转氨酶测定试剂盒", quantity: "3盒", sourceWarehouse: "检验科二级库", targetWarehouse: "生化组", operator: "XXX", status: "未完成", confirmation: "未确认" }
]);
const columns = [
  { prop: "orderNo", label: "移库单号", minWidth: 180 }, { prop: "createdAt", label: "移库时间", minWidth: 160 },
  { prop: "productName", label: "商品", minWidth: 240 }, { prop: "batchNo", label: "批号", minWidth: 120 },
  { prop: "quantity", label: "数量", width: 80 }, { prop: "sourceWarehouse", label: "移出", minWidth: 130 },
  { prop: "targetWarehouse", label: "移入", minWidth: 130 }, { prop: "operator", label: "操作人", width: 90 },
  { prop: "status", label: "状态", width: 100 }, { prop: "confirmation", label: "确认移库", width: 100 },
  { prop: "operation", label: "操作", width: 110, fixed: "right" }
];
const formConfig = [
  { type: "input", prop: "productName", label: "扫码/选择商品", labelPosition: "right", attrs: { placeholder: "已选择的商品名称显示" } },
  { type: "input", prop: "batchNo", label: "批号", span: 12, labelPosition: "right" },
  { type: "date", prop: "expiryDate", label: "有效期", span: 12, labelPosition: "right", attrs: { type: "date", valueFormat: "YYYY-MM-DD" } },
  { type: "input", prop: "sourceWarehouse", label: "当前库位", span: 12, labelPosition: "right" },
  { type: "input", prop: "availableQuantity", label: "可移库数量", span: 12, labelPosition: "right", attrs: { readonly: true } },
  { type: "input-number", prop: "quantity", label: "移库数量", span: 12, labelPosition: "right", attrs: { min: 1 } },
  { type: "select", prop: "targetWarehouse", label: "目标仓库", span: 12, labelPosition: "right", options: [], attrs: { placeholder: "请选择目标仓库" } },
  { type: "select", prop: "instrument", label: "仪器位", span: 12, labelPosition: "right", options: [], attrs: { placeholder: "请选择目标仪器" } }
];

// 原型未提供目标仓库和仪器候选，保留空下拉和提交入口。
const open = () => {
  form.value = { productName: "", batchNo: "", expiryDate: "", sourceWarehouse: "", availableQuantity: "", quantity: undefined, targetWarehouse: "", instrument: "" };
  visible.value = true;
};

// 仅更新当前页面明确的移库确认状态。
const confirmTransfer = (row) => {
  row.status = "已完成";
  row.confirmation = "已确认";
};
</script>

<template>
  <StockPage title="商品移库" subtitle="中心库 → 科室二级库 → 专业组 → 仪器，四级库间调拨" :columns="columns" :rows="rows" :search-fields="['orderNo', 'productName', 'batchNo']">
    <template #actions><el-button type="primary" @click="open">新建移库</el-button></template>
    <template #tabs><div class="text-[14px] font-bold py-[4px]">移库记录</div></template>
    <template #operation="{ row }"><el-button link type="primary" :disabled="row.confirmation == '已确认'" @click="confirmTransfer(row)">确认移库</el-button></template>
    <template #dialogs>
      <el-dialog v-model="visible" title="新建移库单" width="800px" append-to-body destroy-on-close :close-on-click-modal="false">
        <CustomForm :form-data="form" :form-config="formConfig" :gutter="24" :label-width="120" />
        <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" disabled>提交移库单</el-button></template>
      </el-dialog>
    </template>
  </StockPage>
</template>
