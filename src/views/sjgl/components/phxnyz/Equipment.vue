<script setup>
import VerificationIcon from "./VerificationIcon.vue";
const equipment = [
  { name: "7500全自动血球分析仪", code: "BC-7500", status: "正常", items: ["HbA1c"] },
  { name: "全自动电化学发光免疫分析仪", code: "e801", status: "停用", items: ["WBC", "RBC", "PLT"] }
];
</script>

<template>
  <section>
    <h3 class="section-title">设备管理</h3>
    <p class="muted description">维护参与批号验证的仪器台账、运行状态及维保记录</p>
    <div class="summary-grid"><div class="summary-card">设备总数<strong>10</strong><VerificationIcon name="equipment" class="card-icon" /></div><div class="summary-card">启用<strong class="success">7</strong><VerificationIcon name="passed" class="card-icon" /></div><div class="summary-card">停用<strong class="danger">3</strong><VerificationIcon name="failed" class="card-icon" /></div></div>
    <el-table :data="equipment" border>
      <el-table-column prop="name" label="设备名称" min-width="280" />
      <el-table-column prop="code" label="编号" min-width="150" />
      <el-table-column label="状态" width="130"><template #default="{ row }"><el-tag :type="row.status == '正常' ? 'success' : 'info'">{{ row.status }}</el-tag></template></el-table-column>
      <el-table-column label="关联项目" min-width="250"><template #default="{ row }"><el-tag v-for="item in row.items" :key="item" class="item-tag" effect="plain">{{ item }}</el-tag></template></el-table-column>
    </el-table>
  </section>
</template>

<style scoped>
.description { margin: -4px 0 20px; }
.item-tag { margin-right: 8px; }
</style>
