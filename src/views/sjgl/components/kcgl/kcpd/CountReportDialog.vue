<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { countDifference } from "@/api/server/sjgl/reagentInventory";

const visible = ref(false);
const order = ref({});
const differences = ref([]);
const differenceColumns = [
  { prop: "productName", label: "商品名称/编码", minWidth: 230 }, { prop: "batchNo", label: "批号", width: 90 },
  { prop: "expiryStatusName", label: "效期状态", minWidth: 160 }, { prop: "packageStatusName", label: "包装状态", width: 100 },
  { prop: "bookQuantity", label: "账面数", width: 80 }, { prop: "actualQuantity", label: "实际数", width: 80 },
  { prop: "differenceQuantity", label: "差异", width: 70 }, { prop: "operatorName", label: "操作人", width: 80 }
];

// 打开当前盘点单的差异报告。
const open = async (row) => {
  const res = await countDifference(row.id);
  if (res.code != 200) return;
  order.value = { ...row, ...res.data };
  differences.value = res.data.details;
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="盘点差异明细" width="1100px" append-to-body destroy-on-close>
    <div class="count-dialog">
      <div class="report-heading"><strong>{{ order.countNo }}</strong><span>盘点时间: {{ order.startTime }} · 状态: {{ order.statusName }}</span></div>
      <div class="report-summary">总应盘项: {{ order.totalItemCount }}　|　实盘项: {{ order.countedItemCount }}　|　数量差异项: {{ order.differenceItemCount }}　|　质量/效期异常: {{ order.abnormalItemCount }}</div>
      <div class="difference-table"><ShowTable :columns="differenceColumns" :data="differences" :index-type="false" :pagination-is-show="false" row-key="id"><template #differenceQuantity="{ row }"><span :class="{ required: row.differenceQuantity != 0 }">{{ row.differenceQuantity }}</span></template></ShowTable></div>
      <p v-if="order.approveByName" class="reviewer">审核人: {{ order.approveByName }} ({{ order.approveTime }})</p>
    </div>
    <template #footer><el-button @click="visible = false">关闭</el-button></template>
  </el-dialog>
</template>

<style scoped>
.count-dialog { color: #303133; }
.count-dialog h4 { font-size: 14px; margin: 18px 0 12px; }
.required { color: #f56c6c; }
.report-heading { display: flex; justify-content: space-between; gap: 16px; font-size: 13px; }
.report-summary { margin: 18px 0; padding: 14px; background: #f5f7fa; border-radius: 4px; }
.difference-table { height: 250px; }
.reviewer { text-align: right; font-size: 13px; color: #909399; }
</style>
