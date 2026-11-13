<script setup>
import VerificationIcon from "./VerificationIcon.vue";
defineProps({ label: String, value: Number, icon: String, tone: String });
</script>

<template>
  <div class="statistic-card" :class="tone"><span class="statistic-icon"><VerificationIcon :name="icon" /></span><div><span class="statistic-label">{{ label }}</span><strong>{{ value }}</strong></div></div>
</template>

<style scoped>
/* 首页与各页签共用相同的图标尺寸、底色和卡片布局。 */
.statistic-card { --tone: #3562ec; --tint: #edf2ff; display: flex; align-items: center; gap: 16px; padding: 20px; border: 1px solid #e5e6eb; border-left: 3px solid var(--tone); border-radius: 6px; background: linear-gradient(120deg, #fff, #f7f9ff); }
.purple { --tone: #8662c6; --tint: #f3effa; }.orange { --tone: #d4ad25; --tint: #fcf8e7; }.green { --tone: #58a56c; --tint: #eff8f1; }.red { --tone: #df6770; --tint: #fdf0f1; }
.statistic-icon { display: flex; align-items: center; justify-content: center; flex: 0 0 44px; height: 44px; border-radius: 8px; background: var(--tint); color: var(--tone); }.statistic-icon svg { width: 25px; height: 25px; }
.statistic-label { color: #606266; font-size: 13px; }
strong { display: block; margin-top: 6px; color: #303133; font-size: 26px; font-weight: 600; line-height: 30px; font-variant-numeric: tabular-nums; }
</style>
