<script setup>
defineProps({
  details: { type: Array, required: true },
  showBinding: { type: Boolean, default: false }
});
const emit = defineEmits(["bind"]);
</script>

<template>
  <el-table :data="details" border max-height="400px">
    <el-table-column prop="productName" label="商品名称" min-width="220" show-overflow-tooltip />
    <el-table-column prop="batchNo" label="批号" min-width="120" show-overflow-tooltip />
    <el-table-column prop="expiryDate" label="效期" width="120" />
    <el-table-column prop="quantity" label="数量" width="90"><template #default="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template></el-table-column>
    <el-table-column prop="amount" label="金额" width="110"><template #default="{ row }">{{ Number(row.amount).toFixed(2) }}</template></el-table-column>
    <el-table-column label="条码策略" width="100"><template #default="{ row }">{{ row.barcodeStrategy == 'box' ? '盒条码' : '批条码' }}</template></el-table-column>
    <el-table-column v-if="showBinding" label="操作" width="100" fixed="right"><template #default="{ row }"><el-button v-if="row.barcodeStrategy == 'box'" link type="primary" @click="emit('bind', row)">绑定标签</el-button></template></el-table-column>
  </el-table>
</template>
