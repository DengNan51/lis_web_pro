<script setup>
import { ref } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";

const visible = ref(false);
const form = ref({});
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

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="新建移库单" width="800px" append-to-body destroy-on-close :close-on-click-modal="false">
    <CustomForm :form-data="form" :form-config="formConfig" :gutter="24" :label-width="120" />
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" disabled>提交移库单</el-button></template>
  </el-dialog>
</template>
