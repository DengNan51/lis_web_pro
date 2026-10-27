<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import InventoryPage from "../InventoryPage.vue";

defineProps({ order: { type: Object, required: true } });
defineEmits(["back"]);
// 仅供展示盘点录入形态，输入不会提交或改变账面库存。
const rows = ref([
  { id: "1", productName: "雌二醇测定试剂盒(电化学发光法)", batchNo: "240315", warehouse: "发光库", expiryDate: "2026-12-30（60天临期）", packageStatus: "正常", bookQuantity: 23, actualQuantity: 24, difference: "+1" },
  { id: "2", productName: "", batchNo: "", warehouse: "", expiryDate: "2027-03-30（正常）", packageStatus: "破损", bookQuantity: 25, actualQuantity: 20, difference: "-5" },
  { id: "3", productName: "", batchNo: "", warehouse: "", expiryDate: "2026-09-30（过期）", packageStatus: "", bookQuantity: "", actualQuantity: undefined, difference: "" }
]);
const columns = [
  { prop: "productName", label: "商品", minWidth: 260 }, { prop: "batchNo", label: "批号", width: 100 },
  { prop: "warehouse", label: "库位", width: 100 }, { prop: "expiryDate", label: "有效期至", minWidth: 210 },
  { prop: "packageStatus", label: "包装/质量状态", width: 150 }, { prop: "bookQuantity", label: "账面数量", width: 100 },
  { prop: "actualQuantity", label: "实际数量", width: 140 }, { prop: "difference", label: "差异", width: 80 }
];
</script>

<template>
  <InventoryPage :title="`盘点执行 · ${order.orderNo}`" :subtitle="`${order.type} · ${order.scope} · 支持 PDA/RFID，可中断保存`">
    <template #actions><el-button @click="$emit('back')">返回盘点单列表</el-button><el-button disabled>暂存</el-button><el-button type="primary" disabled>完成盘点并提交审核</el-button></template>
    <template #summary>
      <div class="execution-summary"><div class="progress-box"><span>盘点进度</span><el-progress :percentage="80" :stroke-width="12" /></div><div>应盘品项<strong>20</strong></div><div>已盘<strong>16</strong></div><div>差异项<strong class="danger">2</strong></div></div>
    </template>
    <div class="table-area"><ShowTable :columns="columns" :data="rows" :index-type="false" :pagination-is-show="false" row-key="id"><template #packageStatus="{ row }"><el-select v-model="row.packageStatus" placeholder="请选择"><el-option v-for="item in ['正常', '破损']" :key="item" :label="item" :value="item" /></el-select></template><template #actualQuantity="{ row }"><el-input-number v-model="row.actualQuantity" :min="0" :controls="false" class="!w-[100px]" /></template><template #difference="{ row }"><span class="danger">{{ row.difference }}</span></template></ShowTable></div>
    <template #footer><Pagination :total="20" :page="1" :size="20" /></template>
  </InventoryPage>
</template>

<style scoped>
.execution-summary { display: flex; align-items: center; gap: 48px; padding: 20px; background: #f5f7fa; border-radius: 6px; font-size: 14px; }
.execution-summary strong { display: block; margin-top: 12px; font-size: 26px; }
.progress-box { width: 35%; }
.progress-box > span { display: block; margin-bottom: 16px; }
</style>
