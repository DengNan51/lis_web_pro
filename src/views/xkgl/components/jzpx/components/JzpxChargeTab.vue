<script setup>
import { onMounted, ref, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { getCrossMatchingChargeDetailList } from "@/api/server/xkgl/bloodCrossMatching";

const props = defineProps({
  applyDetail: { type: Object, default: () => ({}) }
});
const tableRef = ref();
const chargeColumns = [
  { prop: "bloodName", label: "血液名称", minWidth: 260 },
  { prop: "bagCode", label: "血袋号", minWidth: 140 },
  { prop: "productCode", label: "产品码", minWidth: 120 },
  { prop: "bloodVolume", label: "血量", minWidth: 80 },
  { prop: "unit", label: "单位", minWidth: 80 },
  { prop: "price", label: "价格", minWidth: 120 },
  { prop: "chargeTime", label: "计费时间", minWidth: 180 }
];

// 提供给 ShowTable 的计费明细查询接口。
const getListApi = () => {
  return getCrossMatchingChargeDetailList({ bloodApplyId: props.applyDetail.id });
};

// 当前申请单变化后刷新计费明细表格。
const refreshTable = () => {
  if (!props.applyDetail.id) return;
  tableRef.value?.getList?.();
};

watch(() => props.applyDetail.id, refreshTable);

onMounted(refreshTable);
</script>

<template>
  <section class="tab-section">
    <div class="table-wrapper">
      <ShowTable ref="tableRef" :columns="chargeColumns" :get-list-api="getListApi" :pagination-is-show="false" :index-type="true" :border="true" />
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
