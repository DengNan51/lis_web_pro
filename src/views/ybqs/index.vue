<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 14:48:11
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-17 09:32:47
 * @FilePath: \lis_web\src\views\ybqs\index.vue
 * @Description: 样本签收主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- Tabs导航 -->
    <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange">
      <el-tab-pane label="未签收" name="Wqs" />
      <el-tab-pane label="未签收列表" name="WqsList" />
      <el-tab-pane label="签收未分发" name="Qswff" />
      <el-tab-pane label="已分发" name="Yff" />
      <!-- <el-tab-pane label="外送样本" name="Wsyb" />
      <el-tab-pane label="退回样本" name="Thyb" /> -->
    </el-tabs>

    <!-- 动态组件内容区 -->
    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import Wqs from './components/Wqs.vue';
import WqsList from './components/Wqs_list.vue';
import Qswff from './components/Qswff.vue';
import Yff from './components/Yff.vue';
import Wsyb from './components/Wsyb.vue';
import Thyb from './components/Thyb.vue';

const activeTab = ref('Wqs');

const componentMap = {
  Wqs,
  WqsList,
  Qswff,
  Yff,
  // Wsyb,//外送样本 暂时不做后续完善
  // Thyb,//退回样本 暂时不做后续完善
};

const currentComponent = computed(() => componentMap[activeTab.value]);

const handleTabChange = (name) => {
  console.log('切换到标签页:', name);
};
</script>

<style scoped>
:deep(.el-tabs__nav-wrap::after) {
  display: none;
}
:deep(.el-tabs__header) {
  margin-bottom: 0;
}
</style>