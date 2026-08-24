<script setup>
import { ref } from "vue";

const chargeRows = ref([
  { id: 1, bloodName: "去白细胞悬浮红细胞 2U", bloodBagNo: "0291126003130", productCode: "", volume: "1.5", unit: "", price: "230.00", chargeTime: "2026-01-01 12:00:00" },
  { id: 2, bloodName: "去白细胞悬浮红细胞 2U", bloodBagNo: "0291126003131", productCode: "", volume: "1", unit: "", price: "25.00", chargeTime: "2026-01-01 12:00:00" }
]);
</script>

<template>
  <section class="tab-section">
    <div class="table-wrapper">
      <el-table :data="chargeRows" size="small" border height="100%">
        <el-table-column type="index" label="序号" width="64" align="center" />
        <el-table-column prop="bloodName" label="血液名称" min-width="260" />
        <el-table-column prop="bloodBagNo" label="血袋号" min-width="140" />
        <el-table-column prop="productCode" label="产品码" min-width="120" />
        <el-table-column prop="volume" label="血量" min-width="80" />
        <el-table-column prop="unit" label="单位" min-width="80" />
        <el-table-column prop="price" label="价格" min-width="120" />
        <el-table-column prop="chargeTime" label="计费时间" min-width="180" />
      </el-table>
    </div>
  </section>
</template>

<style scoped lang="scss">
.tab-section {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  border: 1px solid #e7e7e7;
  border-radius: 0;
  background: #fff;
}

.table-wrapper {
  min-height: 0;
  flex: 1;
  overflow: hidden;
}

.tab-section :deep(.el-table th.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  background: #f5f5f5;
  color: #303133;
  font-weight: 500;
  text-align: left;
}

.tab-section :deep(.el-table td.el-table__cell) {
  height: 40px;
  padding: 0 12px;
}

.tab-section :deep(.el-table td.el-table__cell),
.tab-section :deep(.el-table th.el-table__cell.is-leaf) {
  border-right: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
}
</style>
