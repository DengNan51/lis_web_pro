<script setup>
import { onMounted, ref, watch } from "vue";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { getCrossMatchingInspectionResultList } from "@/api/server/xkgl/bloodCrossMatching";

const props = defineProps({
  applyDetail: { type: Object, default: () => ({}) }
});
const checkKeyword = ref("");
const tableRef = ref();
const checkColumns = [
  { prop: "groupItemName", label: "组合项目", minWidth: 130 },
  { prop: "itemName", label: "检测项目", minWidth: 200 },
  { prop: "itemShortName", label: "简称", minWidth: 90 },
  { prop: "resultValue", label: "报告值", minWidth: 180 },
  { prop: "resultStatus", label: "状态", minWidth: 110 },
  { prop: "referenceRange", label: "参考范围", minWidth: 160 },
  { prop: "resultTime", label: "报告时间", minWidth: 170 }
];

// 提供给 ShowTable 的检验结果查询接口。
const getListApi = () => {
  return getCrossMatchingInspectionResultList({ bloodApplyId: props.applyDetail.id, keyword: checkKeyword.value.trim() });
};

// 当前申请单变化后刷新检验结果表格。
const refreshTable = () => {
  if (!props.applyDetail.id) return;
  tableRef.value?.getList?.();
};

watch(
  () => props.applyDetail.id,
  () => {
    checkKeyword.value = "";
    refreshTable();
  }
);

onMounted(refreshTable);
</script>

<template>
  <section class="tab-section">
    <div class="section-toolbar">
      <el-input v-model="checkKeyword" class="toolbar-input" placeholder="请输入项目名称/简称/简码" clearable @keyup.enter="refreshTable" @clear="refreshTable">
        <template #suffix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <div class="table-wrapper">
      <ShowTable ref="tableRef" :columns="checkColumns" :get-list-api="getListApi" :pagination-is-show="false" :index-type="true" :border="true" />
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

.section-toolbar {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid #e7e7e7;
}

.toolbar-input {
  width: 254px;
}

.table-wrapper {
  min-height: 0;
  flex: 1;
  overflow: hidden;
}

:deep(.el-input__wrapper) {
  min-height: 32px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #e7e7e7 inset;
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
