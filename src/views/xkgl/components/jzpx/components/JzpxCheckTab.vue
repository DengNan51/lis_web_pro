<script setup>
import { computed, ref } from "vue";
import { Search } from "@element-plus/icons-vue";

const checkKeyword = ref("");

const checkRows = ref([
  { id: 1, groupName: "", itemName: "白细胞", shortName: "ABO", reportValue: "", status: "", referenceRange: "", reportTime: "" },
  { id: 2, groupName: "", itemName: "红细胞", shortName: "RhD", reportValue: "", status: "", referenceRange: "", reportTime: "" },
  { id: 3, groupName: "", itemName: "血红蛋白", shortName: "", reportValue: "", status: "", referenceRange: "", reportTime: "" },
  { id: 4, groupName: "", itemName: "红细胞压积", shortName: "", reportValue: "", status: "", referenceRange: "", reportTime: "" }
]);

// 根据关键字过滤检验结果，保持搜索行为直白可读。
const visibleCheckRows = computed(() => {
  if (!checkKeyword.value.trim()) return checkRows.value;
  return checkRows.value.filter((item) => item.itemName.includes(checkKeyword.value.trim()) || item.shortName.includes(checkKeyword.value.trim()));
});
</script>

<template>
  <section class="tab-section">
    <div class="section-toolbar">
      <el-input v-model="checkKeyword" class="toolbar-input" placeholder="请输入项目名称/简称/简码" clearable>
        <template #suffix>
          <el-icon><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <div class="table-wrapper">
      <el-table :data="visibleCheckRows" size="small" border height="100%">
        <el-table-column type="index" label="序号" width="64" align="center" />
        <el-table-column prop="groupName" label="组合项目" min-width="130" />
        <el-table-column prop="itemName" label="检测项目" min-width="200" />
        <el-table-column prop="shortName" label="简称" min-width="90" />
        <el-table-column prop="reportValue" label="报告值" min-width="180" />
        <el-table-column prop="status" label="状态" min-width="110" />
        <el-table-column prop="referenceRange" label="参考范围" min-width="160" />
        <el-table-column prop="reportTime" label="报告时间" min-width="170" />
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
