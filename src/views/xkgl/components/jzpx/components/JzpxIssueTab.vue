<script setup>
import { onMounted, ref, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { useDicts } from "@/hooks/useDicts";
import { getCrossMatchingIssueRecordList } from "@/api/server/xkgl/bloodCrossMatching";

const props = defineProps({
  applyDetail: { type: Object, default: () => ({}) }
});
const tableRef = ref();
const { dicts } = useDicts(["blood_product_unit", "blood_cross_match_method"]);

// 根据字典编码获取展示名称。
const getDictName = (dict, value) => dict.find((item) => item.value == value)?.name;

// 转换发血记录的单位名称。
const getUnitName = (row) => getDictName(dicts.value.blood_product_unit, row.unit);

const issueColumns = [
  { prop: "bagCode", label: "血袋号", minWidth: 130 },
  { prop: "bloodProductName", label: "血液品种", minWidth: 180 },
  { prop: "aboBloodTypeName", label: "ABO", minWidth: 70, align: "center" },
  { prop: "rhdBloodTypeName", label: "RhD", minWidth: 70, align: "center" },
  { prop: "bloodVolume", label: "血量", minWidth: 70 },
  { prop: "unit", label: "单位", minWidth: 60, format: getUnitName },
  { prop: "crossMethod", label: "交叉方法", minWidth: 230 },
  { prop: "majorSideResultName", label: "主侧结果", minWidth: 120 },
  { prop: "minorSideResultName", label: "次侧结果", minWidth: 120 },
  { prop: "crossResultName", label: "配血结果", minWidth: 120 },
  { prop: "crossMatchOperatorName", label: "配血人", minWidth: 110 },
  { prop: "crossMatchTime", label: "配血时间", minWidth: 160 },
  { prop: "auditOperatorName", label: "审核人", minWidth: 110 },
  { prop: "auditTime", label: "审核时间", minWidth: 160 },
  { prop: "issueOperatorName", label: "发血人", minWidth: 110 },
  { prop: "issueTime", label: "发血时间", minWidth: 160 }
];

// 提供给 ShowTable 的发血记录查询接口。
const getListApi = () => {
  return getCrossMatchingIssueRecordList({ bloodApplyId: props.applyDetail.id });
};

// 当前申请单变化后刷新发血记录表格。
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
      <ShowTable ref="tableRef" :columns="issueColumns" :get-list-api="getListApi" :pagination-is-show="false" :index-type="true" :border="true" />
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
