<!--
 * @Description: 微生物审核提醒弹框
-->
<template>
  <el-dialog
    v-model="dialogVisible"
    title="微生物审核提醒"
    width="1000px"
    :close-on-click-modal="false"
    @closed="handleClose"
  >
    <div class="dialog-content">
      <div class="tip-text">触发微生物审核提醒，请确认是否继续审核通过？</div>
      
      <ShowTable
        class="dialog-table"
        ref="tableRef"
        :columns="columns"
        :data="tableData"
        :pagination-is-show="false"
      />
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
import { ref } from 'vue'
import ShowTable from '@/components/showTable/index.vue'

const dialogVisible = ref(false)
const tableData = ref([])
const resolveCallback = ref(null)

const columns = [
  {
    label: '序号',
    type: 'index',
    width: 60
  },
  {
    label: '姓名',
    prop: 'patientName',
    width: 100
  },
  {
    label: '样本号',
    prop: 'sampleNo',
    width: 120
  },
  {
    label: '规则明细',
    prop: 'ruleDetail',
    minWidth: 400,
    showOverflowTooltip: true
  }
]

/**
 * 打开弹框
 * @param {Array} data - 接口返回的数据数组
 * @returns {Promise} - 返回用户操作结果
 */
const open = (data) => {
  return new Promise((resolve) => {
    resolveCallback.value = resolve

    // 处理表格数据
    tableData.value = data || []
    dialogVisible.value = true
  })
}

/**
 * 确认审核
 */
const handleConfirm = () => {
  dialogVisible.value = false
  if (resolveCallback.value) {
    resolveCallback.value(true)
  }
}

/**
 * 取消
 */
const handleCancel = () => {
  dialogVisible.value = false
  if (resolveCallback.value) {
    resolveCallback.value(false)
  }
}

/**
 * 弹框关闭
 */
const handleClose = () => {
  tableData.value = []
  resolveCallback.value = null
}

defineExpose({
  open
})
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
