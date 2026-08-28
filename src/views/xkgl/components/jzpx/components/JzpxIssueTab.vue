<script setup>
import { ref } from "vue";

const issueRows = ref([
  {
    id: 1,
    bloodBagNo: "",
    productCode: "",
    abo: "",
    rhd: "",
    volume: "",
    unit: "",
    crossMethod: "",
    majorResult: "",
    minorResult: "",
    crossResult: "",
    matchUser: "",
    matchTime: "",
    auditUser: "",
    auditTime: "",
    outboundUser: "",
    outboundTime: "",
    issueUser: "",
    issueTime: ""
  }
]);
</script>

<template>
  <section class="tab-section">
    <div class="table-wrapper">
      <el-table :data="issueRows" size="small" border height="100%">
        <el-table-column type="index" label="序号" width="64" align="center" />
        <el-table-column prop="bloodBagNo" label="血袋号" min-width="120" />
        <el-table-column prop="productCode" label="产品码" min-width="100" />
        <el-table-column prop="abo" label="ABO" min-width="80" align="center" />
        <el-table-column prop="rhd" label="RhD" min-width="80" align="center" />
        <el-table-column prop="volume" label="血量" min-width="80" />
        <el-table-column prop="unit" label="单位" min-width="80" />
        <el-table-column prop="crossMethod" label="交叉方法" min-width="100" />
        <el-table-column prop="majorResult" label="主侧结果" min-width="100" />
        <el-table-column prop="minorResult" label="次侧结果" min-width="100" />
        <el-table-column prop="crossResult" label="配血结果" min-width="100" />
        <el-table-column prop="matchUser" label="配血人" min-width="90" />
        <el-table-column prop="matchTime" label="配血时间" min-width="120" />
        <el-table-column prop="auditUser" label="审核人" min-width="90" />
        <el-table-column prop="auditTime" label="审核时间" min-width="120" />
        <el-table-column prop="outboundUser" label="出库人" min-width="90" />
        <el-table-column prop="outboundTime" label="出库时间" min-width="120" />
        <el-table-column prop="issueUser" label="发血人" min-width="90" />
        <el-table-column prop="issueTime" label="发血时间" min-width="120" />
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
