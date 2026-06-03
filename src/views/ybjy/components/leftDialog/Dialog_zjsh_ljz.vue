<!--
 * @Description: 专家审核规则提醒弹框（临检/通用）
-->
<template>
  <el-dialog v-model="dialogVisible" title="专家审核规则提醒" width="1000px" :close-on-click-modal="false" @closed="handleClose">
    <div class="dialog-content">
      <div class="tip-text">触发专家审核规则，请确认是否继续审核通过？</div>

      <!-- 固定表格高度，避免弹窗内内容把表格区域挤压不完整 -->
      <ShowTable class="dialog-table" ref="tableRef" :columns="columns" :data="tableData" :pagination-is-show="false">
        <template #detailResults="{ row }">
          <template v-for="(detail, index) in row.detailResults" :key="index">
            <span v-if="detail.status === 1" style="color: #e53935">
              {{ detail.ruleFormula }}
            </span>
            <span v-else>{{ row.ruleFormula }}</span>
            <span v-if="index < row.detailResults.length - 1">
              {{ row.relation }}
            </span>
          </template>
        </template>
      </ShowTable>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm">审核</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const dialogVisible = ref(false);
const tableData = ref([]);
const resolveCallback = ref(null);

const columns = [
  {
    label: "姓名",
    prop: "patientName",
    minWidth: 100
  },
  {
    label: "样本号",
    prop: "sampleNo",
    minWidth: 120
  },
  {
    label: "规则组",
    prop: "ruleGroup",
    minWidth: 150
  },
  {
    label: "规则名称",
    prop: "ruleName",
    minWidth: 150
  },
  {
    label: "规则明细",
    prop: "ruleFormula",
    minWidth: 300
  }
];

/**
 * 打开弹框
 * @param {Array} data - 接口返回的数据
 * @returns {Promise} - 返回用户操作结果
 */
const open = (data) => {
  return new Promise((resolve) => {
    resolveCallback.value = resolve;

    // 处理表格数据
    tableData.value = data.ruleResults;
    dialogVisible.value = true;
  });
};

/**
 * 确认审核
 */
const handleConfirm = () => {
  dialogVisible.value = false;
  if (resolveCallback.value) {
    resolveCallback.value(true);
  }
};

/**
 * 取消
 */
const handleCancel = () => {
  dialogVisible.value = false;
  if (resolveCallback.value) {
    resolveCallback.value(false);
  }
};

/**
 * 弹框关闭
 */
const handleClose = () => {
  tableData.value = [];
  resolveCallback.value = null;
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
.dialog-content {
  .tip-text {
    margin-bottom: 16px;
    padding: 12px;
    background: #e8f4fd;
    border-left: 4px solid #409eff;
    color: #606266;
    font-size: 14px;
    line-height: 1.6;
  }
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.dialog-table {
  height: 400px;
}

:deep(.dialog-table) {
  .el-table {
    font-size: 13px;
  }

  .el-table__header th {
    background: #f5f7fa;
    color: #606266;
    font-weight: 600;
  }
}
</style>
