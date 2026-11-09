<script setup>
defineProps({
  details: { type: Array, required: true },
  showBinding: { type: Boolean, default: false }
});
const emit = defineEmits(["bind", "print"]);
// 条码策略编码：1-批条码，2-盒条码；验收结果编码：1-验收合格，其余为拒收
const BOX = "2";
const canBind = (row) => row.barcodeStrategy == BOX && (!row.acceptResult || row.acceptResult == "1") && row.labelCount > 0;
</script>

<template>
  <el-table :data="details" border max-height="400px" class="receipt-items-table">
    <el-table-column prop="productName" label="商品名称" min-width="220" show-overflow-tooltip />
    <el-table-column prop="batchNo" label="批号" min-width="120" show-overflow-tooltip />
    <el-table-column prop="expiryDate" label="效期" width="120" />
    <el-table-column prop="quantity" label="数量" width="90"><template #default="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template></el-table-column>
    <el-table-column prop="amount" label="金额" width="110"><template #default="{ row }">{{ Number(row.amount).toFixed(2) }}</template></el-table-column>
    <el-table-column label="条码策略" width="100"><template #default="{ row }">{{ row.barcodeStrategy == BOX ? '盒条码' : '批条码' }}</template></el-table-column>
    <el-table-column v-if="details?.some((item) => item.acceptResultName)" prop="acceptResultName" label="验收结果" width="130" />
    <el-table-column v-if="showBinding" label="操作" width="210" fixed="right">
      <template #default="{ row }">
        <template v-if="canBind(row)">
          <span v-if="row.labelCount && row.boundCount == row.labelCount" class="text-[#67c23a]">已绑定</span>
          <el-button v-else link type="primary" @click="emit('bind', row)">绑定标签（{{ row.boundCount || 0 }}/{{ row.labelCount || 0 }}）</el-button>
        </template>
        <el-button v-if="row.acceptResult == '1' && row.labelCount > 0" link type="primary" @click="emit('print', row)">补打标签</el-button>
      </template>
    </el-table-column>
  </el-table>
</template>

<style scoped lang="scss">
.receipt-items-table {
  --el-table-border-color: #e4e7ed;
  --el-table-header-bg-color: #eaf1fb;
  --el-table-row-hover-bg-color: #f5f8fc;
}
</style>
