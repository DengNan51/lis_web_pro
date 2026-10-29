<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const reviewColumns = [
  { prop: "productName", label: "商品名称/编码", minWidth: 220 }, { prop: "batchNo", label: "批号", width: 100 },
  { prop: "warehouse", label: "库位", width: 100 }, { prop: "bookQuantity", label: "账面数", width: 85 },
  { prop: "actualQuantity", label: "实际数", width: 85 }, { prop: "quantity", label: "数量", width: 85 }
];
const surplus = [{ id: "1", productName: "移液器吸头 SJ-CON-0003", batchNo: "260201", warehouse: "生化", bookQuantity: 30, actualQuantity: 32, quantity: "+2" }];
const loss = [{ id: "1", productName: "移液器吸头 SJ-CON-0003", batchNo: "2602013", warehouse: "生化", bookQuantity: 50, actualQuantity: 45, quantity: "-5" }];

// 打开审核入账弹窗，保留原型中的差异示例。
const open = () => {
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="盘点差异审核入账" width="900px" append-to-body destroy-on-close>
    <div class="count-dialog">
      <p class="review-notice">确认入账后，系统将根据差异明细自动生成对应的出入库单据并过账，实时更新库房账面库存，操作不可逆。</p>
      <h4>将生成：【退库/盘盈入库单】</h4><div class="review-table"><ShowTable :columns="reviewColumns" :data="surplus" :index-type="false" :pagination-is-show="false" /></div>
      <h4>将生成：【报损/盘亏出库单】</h4><div class="review-table"><ShowTable :columns="reviewColumns" :data="loss" :index-type="false" :pagination-is-show="false" /></div>
    </div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" disabled>确认生成单据并入账</el-button></template>
  </el-dialog>
</template>

<style scoped>
.count-dialog { color: #303133; }
.count-dialog h4 { font-size: 14px; margin: 18px 0 12px; }
.review-table { height: 120px; }
.review-notice { margin: 0; padding: 14px; color: #b88230; background: #fdf6ec; border: 1px solid #faecd8; line-height: 1.8; }
</style>
