<script setup>
import { onMounted, ref, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { getCrossMatchingChargeDetailList } from "@/api/server/xkgl/bloodCrossMatching";

const props = defineProps({
  applyDetail: { type: Object, default: () => ({}) }
});
const tableRef = ref();
const chargeColumns = [
  { prop: "chargeStatusName", label: "状态", minWidth: 160 },
  { prop: "chargeItem", label: "计费项目", minWidth: 360 },
  { prop: "quantity", label: "数量", minWidth: 100 },
  { prop: "price", label: "价格", minWidth: 120 },
  { prop: "chargeTime", label: "计费时间", minWidth: 180 }
];

// 提供给 ShowTable 的计费明细查询接口。
const getListApi = async () => {
  const res = await getCrossMatchingChargeDetailList({ bloodApplyId: props.applyDetail.id });
  return { ...res, data: res.data.list };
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
