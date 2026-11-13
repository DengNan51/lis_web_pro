<script setup>
import { ref } from "vue";
import VerificationIcon from "./VerificationIcon.vue";
import StatisticCard from "./StatisticCard.vue";

const dialogVisible = ref(false);
const packageName = ref("");
const tea = ref(7.5);
const packages = [
  { name: "糖化血红蛋白", equipment: "糖化血红蛋白分析仪", count: 1, items: ["HbA1c"] },
  { name: "血常规套餐项目", equipment: "7500全自动血球分析仪", count: 10, items: ["WBC", "RBC", "PLT"] }
];
const items = ref([
  { name: "白细胞", code: "WBC", enabled: true, tea: 7.5 },
  { name: "红细胞计数", code: "RBC", enabled: true, tea: 7.5 },
  { name: "红细胞压积", code: "HCT", enabled: true, tea: 7.5 },
  { name: "血小板计数", code: "PLT", enabled: true, tea: 7.5 }
]);
// 打开原型中的套餐偏差设置，仅在当前页面编辑。
const openSettings = (row) => {
  packageName.value = row.name;
  dialogVisible.value = true;
};
// 批量设置所有展示项目的允许误差。
const applyTea = () => { items.value.forEach((item) => { item.tea = tea.value; }); };
</script>

<template>
  <section>
    <h3 class="section-title">项目套餐管理</h3>
    <div class="summary-grid">
      <StatisticCard label="套餐总数" :value="2" icon="packages" tone="purple" />
      <StatisticCard label="项目总数" :value="10" icon="items" tone="blue" />
    </div>
    <el-table :data="packages" border>
      <el-table-column prop="name" label="套餐名称" min-width="180" />
      <el-table-column prop="equipment" label="关联仪器" min-width="240" />
      <el-table-column prop="count" label="项目数" width="100" />
      <el-table-column label="包含项目" min-width="220">
        <template #default="{ row }"><el-tag v-for="item in row.items" :key="item" class="item-tag" effect="plain">{{ item }}</el-tag></template>
      </el-table-column>
      <el-table-column label="操作" width="100"><template #default="{ row }"><el-button link type="primary" @click="openSettings(row)">编辑</el-button></template></el-table-column>
    </el-table>
    <el-dialog v-model="dialogVisible" title="套餐项目设置 - 偏差设置" width="960px">
      <p>{{ packageName }}</p>
      <p class="muted">批量设置该套餐下所有检测项目的允许误差（TEa）</p>
      <div class="batch-settings"><VerificationIcon name="settings" class="heading-icon" />统一设置 TEa：<el-input-number v-model="tea" :min="0" :precision="1" /> % <el-button type="primary" @click="applyTea">应用到所有项目</el-button></div>
      <el-table :data="items" border>
        <el-table-column type="selection" width="48" />
        <el-table-column prop="name" label="项目名称" />
        <el-table-column prop="code" label="项目简称" />
        <el-table-column label="是否参与比对使用" width="180"><template #default="{ row }"><el-select v-model="row.enabled"><el-option label="是" :value="true" /><el-option label="否" :value="false" /></el-select></template></el-table-column>
        <el-table-column label="允许误差（TEa %）" width="210"><template #default="{ row }"><el-input-number v-model="row.tea" :min="0" :precision="1" /></template></el-table-column>
      </el-table>
      <template #footer><el-button @click="dialogVisible = false">关闭</el-button><el-button type="primary" @click="dialogVisible = false">确定</el-button></template>
    </el-dialog>
  </section>
</template>

<style scoped>
.item-tag { margin-right: 8px; }
.batch-settings { display: flex; align-items: center; gap: 12px; padding: 16px; margin: 16px 0; background: #f5f7fa; }
</style>
