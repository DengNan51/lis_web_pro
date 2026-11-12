<script setup>
import { ref } from "vue";
const visible = defineModel({ type: Boolean });
const queryType = ref("barcode");
const barcode = ref("");
const startDate = ref("");
const endDate = ref("");
const project = ref("");
const minimum = ref("");
const maximum = ref("");
</script>

<template>
  <el-dialog v-model="visible" title="引入历史数据查询" width="900px" append-to-body :close-on-click-modal="false">
    <el-tabs v-model="queryType">
      <el-tab-pane label="条码号查询" name="barcode" />
      <el-tab-pane label="项目结果区间查询" name="range" />
    </el-tabs>
    <div class="history-filters">
      <label v-if="queryType == 'barcode'" class="barcode-field">输入历史样本条码号<el-input v-model="barcode" placeholder="输入条码号" clearable /></label>
      <template v-else>
        <label>项目名称<el-input v-model="project" placeholder="输入项目名称" clearable /></label>
        <label>结果下限<el-input v-model="minimum" placeholder="输入结果下限" /></label>
        <label>结果上限<el-input v-model="maximum" placeholder="输入结果上限" /></label>
      </template>
      <label>开始日期<el-date-picker v-model="startDate" type="date" value-format="YYYY-MM-DD" placeholder="选择开始日期" /></label>
      <label>结束日期<el-date-picker v-model="endDate" type="date" value-format="YYYY-MM-DD" placeholder="选择结束日期" /></label>
    </div>
    <template #footer><el-button @click="visible = false">关闭</el-button></template>
  </el-dialog>
</template>

<style scoped>
.history-filters { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; padding: 20px 0 28px; }
.history-filters label { display: flex; flex-direction: column; gap: 12px; color: #606266; font-size: 14px; }
.history-filters :deep(.el-date-editor) { width: 100%; }
</style>
