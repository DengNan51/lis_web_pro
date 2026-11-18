<script setup>
import { computed, onMounted, ref } from "vue";
import StatisticCard from "./StatisticCard.vue";
import { getVerifyEquipmentList } from "@/api/server/sjgl/reagentVerify";

const loading = ref(false);
const equipment = ref([]);
const enabledCount = computed(() => equipment.value.filter((item) => item.status == 1).length);

onMounted(async () => {
  loading.value = true;
  try {
    const res = await getVerifyEquipmentList();
    equipment.value = res.data || [];
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <section class="verification-table-page">
    <h3 class="section-title">设备管理</h3>
    <p class="muted description">仪器取自系统仪器设置（新增、停用请在仪器设置中维护），关联项目为该仪器各套餐中参与比对的项目</p>
    <div class="summary-grid">
      <StatisticCard label="设备总数" :value="equipment.length" icon="equipment" tone="blue" />
      <StatisticCard label="启用" :value="enabledCount" icon="passed" tone="green" />
      <StatisticCard label="停用" :value="equipment.length - enabledCount" icon="failed" tone="red" />
    </div>
    <el-table v-loading="loading" :data="equipment" border height="100%">
      <el-table-column prop="tname" label="设备名称" min-width="280" />
      <el-table-column prop="code" label="编号" min-width="150" />
      <el-table-column label="状态" width="130"><template #default="{ row }"><el-tag :type="row.status == 1 ? 'success' : 'info'">{{ row.status == 1 ? "启用" : "停用" }}</el-tag></template></el-table-column>
      <el-table-column label="关联项目" min-width="250">
        <template #default="{ row }">
          <el-tag v-for="item in row.items" :key="item" class="item-tag" effect="plain">{{ item }}</el-tag>
          <span v-if="!row.items?.length" class="muted">未配置比对套餐</span>
        </template>
      </el-table-column>
    </el-table>
  </section>
</template>

<style scoped>
.description { margin: -4px 0 20px; }
.item-tag { margin: 2px 8px 2px 0; }
</style>
