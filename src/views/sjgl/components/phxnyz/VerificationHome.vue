<script setup>
import { computed, onMounted, ref } from "vue";
import VerificationIcon from "./VerificationIcon.vue";
import StatisticCard from "./StatisticCard.vue";
import { getVerifyHome } from "@/api/server/sjgl/reagentVerify";

defineEmits(["navigate"]);
const home = ref({ task: { total: 0, running: 0, passed: 0, failed: 0 }, sampleTotal: 0, packageTotal: 0, compareItemTotal: 0, instrumentTotal: 0 });

const statistics = computed(() => [
  { label: "验证任务总数", value: home.value.task.total, icon: "total", tone: "blue" },
  { label: "进行中任务", value: home.value.task.running, icon: "running", tone: "orange" },
  { label: "已通过", value: home.value.task.passed, icon: "passed", tone: "green" },
  { label: "未通过", value: home.value.task.failed, icon: "failed", tone: "red" },
  { label: "原始数据总量", value: home.value.sampleTotal, icon: "entry", tone: "purple" }
]);
const modules = computed(() => [
  { title: "比对项目管理", subtitle: "TEST ITEMS", description: "维护参与比对的检测项目及允许偏差（TEa）等参数。", count: `参与比对项目：${home.value.compareItemTotal}`, target: "items" },
  { title: "组合套餐", subtitle: "ITEM PACKAGES", description: "将仪器对应的检测项目组合成套餐，一次勾选自动带出所有关联项目。", count: `套餐总数：${home.value.packageTotal}`, target: "packages" },
  { title: "验证任务管理", subtitle: "VERIFICATION TASKS", description: "查看试剂批次更换的验证任务及验证状态。", count: `任务总数：${home.value.task.total}`, target: "tasks" },
  { title: "比对数据录入", subtitle: "DATA ENTRY", description: "按标本行 × 项目列的网格形式，一次录入新旧批次的平行检测数据。", count: `数据总量：${home.value.sampleTotal}`, target: "entry" },
  { title: "统计分析判定", subtitle: "STATISTICAL ANALYSIS", description: "展示偏差%、相关系数、回归方程和回归曲线，查看批次验证结果。", count: "", target: "analysis" },
  { title: "仪器设备管理", subtitle: "EQUIPMENT", description: "查看参与批号验证的仪器设备及其比对项目。", count: `仪器总数：${home.value.instrumentTotal}`, target: "equipment" }
]);

onMounted(async () => {
  const res = await getVerifyHome();
  if (res.data) home.value = res.data;
});
</script>

<template>
  <div class="verification-home">
    <div class="intro">
      <div class="intro-heading"><h2>试剂批号比对验证</h2><el-tag>批次质量验证</el-tag></div>
      <p>遵循 CLSI EP31-A-IR 及 WS/T 406-2012 标准，对检测试剂批次更换进行方法学比对验证。</p>
    </div>
    <div class="summary-grid">
      <StatisticCard v-for="item in statistics" :key="item.label" v-bind="item" />
    </div>
    <h3 class="section-title module-section-title">功能模块<span class="muted">选择模块开展批号验证工作</span></h3>
    <div class="module-grid">
      <button v-for="(item, index) in modules" :key="item.title" class="module-card" :class="['blue', 'purple', 'orange', 'teal', 'blue', 'pink'][index]" @click="$emit('navigate', item.target)">
        <div class="module-heading"><span class="module-icon"><VerificationIcon :name="['items', 'packages', 'tasks', 'entry', 'analysis', 'equipment'][index]" /></span><div><h3>{{ item.title }}</h3><span class="muted">{{ item.subtitle }}</span></div></div>
        <p>{{ item.description }}</p>
        <footer><span>{{ item.count }}</span><span class="module-link">进入模块<VerificationIcon name="arrow" /></span></footer>
      </button>
    </div>
  </div>
</template>

<style scoped>
.intro { padding: 24px; margin-bottom: 20px; border: 1px solid #dfe7fb; background: linear-gradient(110deg, #edf3ff, #f8faff); border-radius: 6px; }
.intro h2 { margin: 0; font-size: 22px; color: #303133; font-weight: 600; }
.intro p { margin: 0; font-size: 14px; line-height: 24px; color: #606266; }
.module-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; }
.module-card { padding: 22px; text-align: left; border: 1px solid #e5e6eb; border-radius: 6px; background: #fff; color: #303133; cursor: pointer; font: inherit; transition: border-color .2s, box-shadow .2s; }
.module-card:hover { border-color: var(--el-color-primary); box-shadow: 0 4px 16px #3562ec0d; }
.module-card:focus-visible { outline: 2px solid var(--el-color-primary); outline-offset: 2px; }
.module-card h3 { font-size: 16px; margin: 0 0 6px; }
.module-card p { font-size: 14px; color: #606266; line-height: 24px; min-height: 72px; margin: 18px 0; }
.module-card footer { border-top: 1px solid #ebeef5; padding-top: 14px; display: flex; justify-content: space-between; gap: 8px; font-size: 13px; }
.module-link { color: var(--el-color-primary); display: inline-flex; align-items: center; gap: 8px; }
.module-link svg { width: 18px; height: 18px; }
.intro-heading, .module-heading { display: flex; align-items: center; gap: 14px; }
.intro-heading { margin-bottom: 12px; }
.module-section-title { display: flex; align-items: center; gap: 14px; padding-left: 10px; border-left: 3px solid var(--el-color-primary); }
.module-section-title .muted { font-weight: normal; }
.blue { --icon-color: #3562ec; --icon-bg: #edf2ff; }.purple { --icon-color: #8662c6; --icon-bg: #f3effa; }.orange { --icon-color: #d99a32; --icon-bg: #fff7e8; }.teal { --icon-color: #27a698; --icon-bg: #eaf8f5; }.pink { --icon-color: #ce6994; --icon-bg: #fceff5; }.green { --icon-color: #58a56c; --icon-bg: #eff8f1; }.red { --icon-color: #df6770; --icon-bg: #fdf0f1; }
.module-icon, .stat-icon { display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--icon-color); background: var(--icon-bg); border-radius: 8px; }
.module-icon { width: 48px; height: 48px; }.module-icon svg { width: 28px; height: 28px; }
.verification-home .home-stat { display: flex; align-items: center; gap: 16px; border-left: 3px solid var(--icon-color); padding: 20px; }
.home-stat.orange { --icon-color: #d4ad25; --icon-bg: #fcf8e7; }
.stat-icon { width: 44px; height: 44px; }.stat-icon svg { width: 25px; height: 25px; }.stat-label { color: #606266; font-size: 13px; }
.verification-home .home-stat strong { margin-top: 6px; font-weight: 600; line-height: 30px; }
@media (max-width: 1100px) { .module-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
</style>
