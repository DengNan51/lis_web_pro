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
        <el-table-column prop="abo" label="ABO" width="80" align="center" />
        <el-table-column prop="rhd" label="RhD" width="80" align="center" />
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
  border: 1px solid #e5e9f0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(30, 55, 90, 0.04);
}

.table-wrapper {
  min-height: 0;
  flex: 1;
  overflow: hidden;
}

:deep(.el-table__header th) {
  height: 36px;
  color: #526173;
  background: #f7f9fc;
  font-weight: 600;
}

:deep(.el-table__cell) {
  height: 36px;
}

:deep(.el-table .cell) {
  font-size: 13px;
  line-height: 20px;
}
</style>
