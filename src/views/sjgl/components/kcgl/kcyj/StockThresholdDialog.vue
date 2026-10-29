<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const products = ref([
  { id: "1", productName: "肌红蛋白测定试剂盒", productCode: "***********", batchNo: "**********", unit: "", specification: "", stock: 22, upperLimit: 100, lowerLimit: 10 },
  { id: "2", productName: "肌酸激酶同工酶测定试剂盒", productCode: "***********", batchNo: "***********", unit: "", specification: "", stock: 23, upperLimit: 50, lowerLimit: 5 }
]);
const columns = [
  { prop: "productName", label: "商品名称", minWidth: 240 }, { prop: "productCode", label: "商品编码", minWidth: 120 },
  { prop: "batchNo", label: "批号", minWidth: 120 }, { prop: "unit", label: "单位", width: 70 },
  { prop: "specification", label: "规格", width: 90 }, { prop: "stock", label: "当前库存", width: 90 },
  { prop: "upperLimit", label: "上限", width: 120 }, { prop: "lowerLimit", label: "下限", width: 120 }
];

// 打开商品库存上下阈值配置。
const open = () => {
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="配置商品库存上下阈值" width="1100px" append-to-body destroy-on-close>
    <div class="stock-settings-table"><ShowTable :columns="columns" :data="products" :index-type="false" :pagination-is-show="false" row-key="id"><template #upperLimit="{ row }"><el-input-number v-model="row.upperLimit" :controls="false" :min="0" class="!w-[90px]" /></template><template #lowerLimit="{ row }"><el-input-number v-model="row.lowerLimit" :controls="false" :min="0" class="!w-[90px]" /></template></ShowTable></div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" disabled>保存配置</el-button></template>
  </el-dialog>
</template>

<style scoped>
.stock-settings-table { height: 280px; }
</style>
