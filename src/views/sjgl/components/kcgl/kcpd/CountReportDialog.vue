<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const order = ref({});
const differences = [
  { id: "1", productName: "雌二醇测定试剂盒", batchNo: "240315", expiryStatus: "正常", packageStatus: "正常", bookQuantity: 12, actualQuantity: 12, difference: "0", operator: "张三" },
  { id: "2", productName: "N末端脑钠肽前体测定试剂盒", batchNo: "250415", expiryStatus: "已过期 (2026-08-20)", packageStatus: "包装破损", bookQuantity: 10, actualQuantity: 5, difference: "-5", operator: "张三" },
  { id: "3", productName: "移液器吸头", batchNo: "260201", expiryStatus: "正常", packageStatus: "正常", bookQuantity: 10, actualQuantity: 12, difference: "+2", operator: "李四" }
];
const differenceColumns = [
  { prop: "productName", label: "商品名称/编码", minWidth: 230 }, { prop: "batchNo", label: "批号", width: 90 },
  { prop: "expiryStatus", label: "效期状态", minWidth: 160 }, { prop: "packageStatus", label: "包装状态", width: 100 },
  { prop: "bookQuantity", label: "账面数", width: 80 }, { prop: "actualQuantity", label: "实际数", width: 80 },
  { prop: "difference", label: "差异", width: 70 }, { prop: "operator", label: "操作人", width: 80 }
];

// 打开当前盘点单的差异报告。
const open = (row) => {
  order.value = row;
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="盘点差异明细" width="1100px" append-to-body destroy-on-close>
    <div class="count-dialog">
      <div class="report-heading"><strong>{{ order.orderNo }}</strong><span>盘点时间: 2026-10-14 16:20 · 状态: 已归档</span></div>
      <div class="report-summary">总应盘项: 10　|　实盘项: 10　|　数量差异项: 2　|　质量/效期异常: 2</div>
      <div class="difference-table"><ShowTable :columns="differenceColumns" :data="differences" :index-type="false" :pagination-is-show="false" row-key="id"><template #difference="{ row }"><span :class="{ required: row.difference != '0' }">{{ row.difference }}</span></template></ShowTable></div>
      <p class="reviewer">审核人: 王主任 (2026-10-15 09:00)</p>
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
