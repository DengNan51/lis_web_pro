<script setup>
import { ref } from "vue";

const visible = ref(false);
const thresholds = ref({ first: 30, second: 60 });

// 打开近效期预警阶梯配置。
const open = () => {
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="配置近效期预警阶梯" width="600px" append-to-body destroy-on-close>
    <p class="expiry-description">设置三级提醒阈值，系统会按剩余天数自动触发对应级别的预警。</p>
    <div class="expiry-row"><span class="urgent">一级预警（紧急）</span><span>剩余 <el-input-number v-model="thresholds.first" :min="0" :controls="false" class="!w-[100px]" /> 天</span></div>
    <div class="expiry-row"><span class="warning">二级预警（紧急）</span><span>剩余 <el-input-number v-model="thresholds.second" :min="0" :controls="false" class="!w-[100px]" /> 天</span></div>
    <template #footer><el-button @click="visible = false">取消</el-button><el-button type="primary" disabled>确定</el-button></template>
  </el-dialog>
</template>

<style scoped>
.expiry-description { margin: 0 0 24px; color: #909399; font-size: 13px; line-height: 1.8; }
.expiry-row { display: flex; align-items: center; justify-content: space-between; padding: 18px; background: #f8fafc; margin-bottom: 16px; }
.urgent { color: #f56c6c; }
.warning { color: #e6a23c; }
</style>
