<script setup>
import { ref } from "vue";
import VerificationIcon from "./VerificationIcon.vue";
import StatisticCard from "./StatisticCard.vue";
const emit = defineEmits(["navigate"]);
const createVisible = ref(false);
const equipment = ref("");
const reagent = ref("");
const oldBatch = ref("");
const newBatch = ref("");
// 原型任务样例，仅用于静态列表展示。
const tasks = [
  { id: "YZ202610-0001", equipment: "糖化血红蛋白分析仪", reagent: "M-6LH溶血剂", oldBatch: "202503055", newBatch: "202503055", count: 8, date: "2026-10-19", operator: "", status: "通过" },
  { id: "YZ202610-0002", equipment: "7500全自动血球分析仪", reagent: "10项", status: "未通过" },
  { id: "", status: "部分未通过" }
];
</script>

<template>
  <section>
    <div class="toolbar"><h3 class="section-title task-title">验证任务管理</h3><el-button type="primary" @click="createVisible = true"><VerificationIcon name="plus" class="action-icon" />新增验证任务</el-button></div>
    <div class="summary-grid"><StatisticCard label="任务总数" :value="2" icon="total" tone="blue" /><StatisticCard label="进行中" :value="2" icon="running" tone="orange" /><StatisticCard label="已经通过" :value="2" icon="passed" tone="green" /><StatisticCard label="未通过" :value="2" icon="failed" tone="red" /></div>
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
    <el-dialog v-model="createVisible" title="新建验证任务" width="680px" :close-on-click-modal="false">
      <div class="create-fields">
        <label>验证仪器<el-select v-model="equipment" placeholder="请选择验证仪器"><el-option label="糖化血红蛋白分析仪" value="糖化血红蛋白分析仪" /><el-option label="7500全自动血球分析仪" value="7500全自动血球分析仪" /></el-select></label>
        <label>更换试剂<el-select v-model="reagent" placeholder="请选择更换试剂"><el-option label="M-6LH溶血剂" value="M-6LH溶血剂" /></el-select></label>
        <div class="batch-fields"><label>旧批号<el-input v-model="oldBatch" placeholder="请输入旧批号" /></label><label>新批号<el-input v-model="newBatch" placeholder="请输入新批号" /></label></div>
      </div>
      <template #footer><el-button @click="createVisible = false">取消</el-button><el-button type="primary" @click="createVisible = false">创建任务</el-button></template>
    </el-dialog>
  </section>
</template>

<style scoped>
.task-title { flex: 1; margin: 0; }
.batch-comparison { white-space: nowrap; }
.create-fields { display: grid; gap: 24px; padding: 12px 0 24px; }
.create-fields label { display: flex; align-items: center; gap: 16px; white-space: nowrap; }
.batch-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
</style>
