<script setup>
import { ref } from "vue";
import VerificationIcon from "./VerificationIcon.vue";
import HistoryQueryDialog from "./HistoryQueryDialog.vue";
const historyVisible = ref(false);
const task = ref("YZ202610-0001");
const rows = ref([
  { sample: "1001", values: ["3.5", "3.4", "3.6", "3.7", "131", "130", "210", "200"] },
  ...[1002, 1003, 1004, 1005].map((sample) => ({ sample: String(sample), values: Array(8).fill("") }))
]);
// 录入数据仅保存在当前静态页面。
const addRow = () => { rows.value.push({ sample: "", values: Array(8).fill("") }); };
// 清空输入值，保留当前表格行数。
const clearValues = () => { rows.value.forEach((row) => { row.values = Array(8).fill(""); }); };
</script>

<template>
  <section>
    <div class="toolbar"><h3 class="section-title entry-title">数据录入</h3><span>验证任务</span><el-select v-model="task" style="width: 220px"><el-option label="YZ202610-0001" value="YZ202610-0001" /></el-select></div>
    <div class="task-info"><div><span>任务编号</span>{{ task }}</div><div><span>仪器</span>7500全自动血球分析仪</div><div><span>更换试剂</span>M-6LH溶血剂</div><div><span>批次对比</span>202503055 → 2025051651</div></div>
    <div class="toolbar"><el-button type="primary" @click="addRow"><VerificationIcon name="plus" class="action-icon" />新增一行</el-button><el-button @click="historyVisible = true"><VerificationIcon name="search" class="action-icon" />历史数据查询</el-button><el-button @click="clearValues"><VerificationIcon name="delete" class="action-icon" />清空列表所有值</el-button></div>
    <el-table :data="rows" border>
      <el-table-column type="index" label="行号" width="65" />
      <el-table-column label="样本号" width="120"><template #default="{ row }"><el-input v-model="row.sample" /></template></el-table-column>
      <el-table-column v-for="project in 4" :key="project" label="项目名称" align="center">
        <el-table-column v-for="batch in 2" :key="batch" :label="batch == 1 ? '旧 → 批号' : '新 → 批号'" min-width="120" align="center"><template #default="{ row }"><el-input v-model="row.values[(project - 1) * 2 + batch - 1]" /></template></el-table-column>
      </el-table-column>
    </el-table>
    <HistoryQueryDialog v-model="historyVisible" />
  </section>
</template>

<style scoped>
.entry-title { flex: 1; margin: 0; }
.task-info { display: grid; grid-template-columns: repeat(4, 1fr); gap: 20px; padding: 20px; background: #f5f7fa; border: 1px solid #e5e6eb; border-radius: 4px; margin-bottom: 20px; font-size: 14px; }
.task-info span { display: block; color: #909399; margin-bottom: 10px; font-size: 12px; }
</style>
