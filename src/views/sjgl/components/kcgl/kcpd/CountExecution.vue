<script setup>
import { onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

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
const tableRef = ref();

// 使用现有示例模拟分页响应，分页参数由 ShowTable 提供。
const getListApi = async (params) => {
  const start = (params.pageNum - 1) * params.pageSize;
  return { code: 200, data: { records: rows.value.slice(start, start + params.pageSize), total: rows.value.length } };
};

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
};

onMounted(search);
</script>

<template>
  <section class="inventory-page">
    <header class="page-header">
      <h2>盘点执行 · {{ order.orderNo }}</h2>
      <div class="header-actions"><el-button @click="$emit('back')">返回盘点单列表</el-button><el-button disabled>暂存</el-button><el-button type="primary" disabled>完成盘点并提交审核</el-button></div>
    </header>
    <div class="execution-summary"><div class="progress-box"><span>盘点进度</span><el-progress :percentage="80" :stroke-width="12" /></div><div>应盘品项<strong>20</strong></div><div>已盘<strong>16</strong></div><div>差异项<strong class="danger">2</strong></div></div>
    <div class="page-content">
      <div class="table-area"><ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id"><template #packageStatus="{ row }"><el-select v-model="row.packageStatus" placeholder="请选择"><el-option v-for="item in ['正常', '破损']" :key="item" :label="item" :value="item" /></el-select></template><template #actualQuantity="{ row }"><el-input-number v-model="row.actualQuantity" :min="0" :controls="false" class="!w-[100px]" /></template><template #difference="{ row }"><span class="danger">{{ row.difference }}</span></template></ShowTable></div>
    </div>
  </section>
</template>

<style scoped>
.inventory-page { height: 100%; display: flex; flex-direction: column; gap: 8px; padding: 0 16px 8px; background: #fff; color: #303133; overflow: hidden; }
.page-header { box-sizing: border-box; height: 49px; margin: 0 -16px; padding: 8px 16px; border-bottom: 1px solid #e5e6eb; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-shrink: 0; line-height: 20px; }
.page-header h2 { margin: 0; font-size: 14px; font-weight: bold; color: #303133; line-height: 20px; }
.header-actions { display: flex; align-items: center; gap: 12px; }
.page-content { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; overflow: auto; }
.table-area { flex: 1; min-height: 220px; }
.danger { color: #f56c6c; }
.execution-summary { display: flex; align-items: center; gap: 48px; padding: 20px; background: #f5f7fa; border-radius: 6px; font-size: 14px; }
.execution-summary strong { display: block; margin-top: 12px; font-size: 26px; }
.progress-box { width: 35%; }
.progress-box > span { display: block; margin-bottom: 16px; }
</style>
