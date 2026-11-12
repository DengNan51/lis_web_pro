<script setup>
import VerificationIcon from "./VerificationIcon.vue";
const emit = defineEmits(["navigate"]);
// 原型任务样例，仅用于静态列表展示。
const tasks = [
  { id: "YZ202610-0001", equipment: "糖化血红蛋白分析仪", reagent: "M-6LH溶血剂", oldBatch: "202503055", newBatch: "202503055", count: 8, date: "2026-10-19", operator: "", status: "通过" },
  { id: "YZ202610-0002", equipment: "7500全自动血球分析仪", reagent: "10项", status: "未通过" },
  { id: "", status: "部分未通过" }
];
</script>

<template>
  <section>
    <div class="toolbar"><h3 class="section-title task-title">验证任务管理 <span class="muted">Batch Verification Tasks</span></h3><el-button type="primary" @click="emit('navigate', 'entry')"><VerificationIcon name="plus" class="action-icon" />新增数据录入</el-button></div>
    <div class="summary-grid"><div class="summary-card">任务总数<strong>2</strong><VerificationIcon name="tasks" class="card-icon" /></div><div class="summary-card">进行中<strong>2</strong><VerificationIcon name="running" class="card-icon" /></div><div class="summary-card">已经通过<strong class="success">2</strong><VerificationIcon name="passed" class="card-icon" /></div><div class="summary-card">未通过<strong class="danger">2</strong><VerificationIcon name="failed" class="card-icon" /></div></div>
    <el-table :data="tasks" border>
      <el-table-column prop="id" label="任务编号" min-width="165" />
      <el-table-column prop="equipment" label="验证仪器" min-width="210" />
      <el-table-column prop="reagent" label="更换试剂" min-width="140" />
      <el-table-column label="批次（旧 → 新）" min-width="240"><template #default="{ row }"><span v-if="row.oldBatch" class="batch-comparison">{{ row.oldBatch }} → {{ row.newBatch }}</span></template></el-table-column>
      <el-table-column prop="count" label="标本数" width="80" />
      <el-table-column prop="date" label="验证日期" width="120" />
      <el-table-column prop="operator" label="操作人" width="90" />
      <el-table-column label="状态" width="115"><template #default="{ row }"><el-tag :type="row.status == '通过' ? 'success' : 'danger'" effect="light">{{ row.status }}</el-tag></template></el-table-column>
      <el-table-column label="操作" width="120" fixed="right"><template #default="{ row }"><template v-if="row.id"><el-button link type="primary" @click="emit('navigate', 'entry')">编辑</el-button><el-button link type="primary" @click="emit('navigate', 'analysis')">分析</el-button></template></template></el-table-column>
    </el-table>
  </section>
</template>

<style scoped>
.task-title { flex: 1; margin: 0; }
.batch-comparison { white-space: nowrap; }
</style>
