<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const dialog = defineModel({ type: String, required: true });
const thresholds = ref({ first: 30, second: 60 });
// 预警配置只展示原型示例，保存按钮不触发接口。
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
// 关闭配置弹窗，不修改页面外的预警数据。
const close = () => { dialog.value = ""; };
</script>

<template>
  <el-dialog :model-value="dialog == 'stock'" title="配置商品库存上下阈值" width="1100px" append-to-body destroy-on-close @close="close">
    <div class="stock-settings-table"><ShowTable :columns="columns" :data="products" :index-type="false" :pagination-is-show="false" row-key="id"><template #upperLimit="{ row }"><el-input-number v-model="row.upperLimit" :controls="false" :min="0" class="!w-[90px]" /></template><template #lowerLimit="{ row }"><el-input-number v-model="row.lowerLimit" :controls="false" :min="0" class="!w-[90px]" /></template></ShowTable></div>
    <template #footer><el-button @click="close">取消</el-button><el-button type="primary" disabled>保存配置</el-button></template>
  </el-dialog>
  <el-dialog :model-value="dialog == 'expiry'" title="配置近效期预警阶梯" width="600px" append-to-body destroy-on-close @close="close">
    <p class="expiry-description">设置三级提醒阈值，系统会按剩余天数自动触发对应级别的预警。</p>
    <div class="expiry-row"><span class="urgent">一级预警（紧急）</span><span>剩余 <el-input-number v-model="thresholds.first" :min="0" :controls="false" class="!w-[100px]" /> 天</span></div>
    <div class="expiry-row"><span class="warning">二级预警（紧急）</span><span>剩余 <el-input-number v-model="thresholds.second" :min="0" :controls="false" class="!w-[100px]" /> 天</span></div>
    <template #footer><el-button @click="close">取消</el-button><el-button type="primary" disabled>确定</el-button></template>
  </el-dialog>
</template>

<style scoped>
.stock-settings-table { height: 280px; }
.expiry-description { margin: 0 0 24px; color: #909399; font-size: 13px; line-height: 1.8; }
.expiry-row { display: flex; align-items: center; justify-content: space-between; padding: 18px; background: #f8fafc; margin-bottom: 16px; }
.urgent { color: #f56c6c; }
.warning { color: #e6a23c; }
</style>
