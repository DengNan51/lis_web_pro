<script setup>
import { ref } from "vue";

const visible = ref(false);
const activeRow = ref({});
const detailRows = [
  { productName: "血细胞分析用溶血剂", quantity: "1箱", expiryDate: "2026-12-31", outboundDate: "2026-10-11" },
  { productName: "血细胞分析用稀释液", quantity: "", expiryDate: "", outboundDate: "" }
];

// 打开领用单确认出库弹窗，保留现有打印入口。
const open = (row) => {
  activeRow.value = row;
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="`领用单确认出库 ${activeRow.orderNo}`"
    width="900px"
    append-to-body
    destroy-on-close
    :close-on-click-modal="false"
  >
    <el-descriptions :column="3" border class="mb-[16px]">
      <el-descriptions-item label="申领单号">{{ activeRow.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="申领人">测试</el-descriptions-item>
      <el-descriptions-item label="审批人">主任</el-descriptions-item>
      <el-descriptions-item label="用途">试剂补充</el-descriptions-item>
      <el-descriptions-item label="目标仪器">BS-2000M</el-descriptions-item>
    </el-descriptions>
    <el-table :data="detailRows" border>
      <el-table-column prop="productName" label="商品" min-width="220" />
      <el-table-column prop="quantity" label="数量" width="100" />
      <el-table-column prop="expiryDate" label="效期" min-width="130" />
      <el-table-column prop="outboundDate" label="出库日期" min-width="130" />
    </el-table>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" disabled>确认出库并打印</el-button>
    </template>
  </el-dialog>
</template>
