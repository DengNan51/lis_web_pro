<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 15:20:00
 * @Description: 样本送检主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- Tabs导航 -->
    <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange">
      <el-tab-pane label="未送检" name="wsj" />
      <el-tab-pane label="已送检" name="ysj" />
      <el-tab-pane label="退回样本" name="ybth" />
    </el-tabs>

    <!-- 动态组件内容区 -->
    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import Wsj from './components/Wsj.vue';
import Ysj from './components/Ysj.vue';
import Ybth from './components/Ybth.vue';

const activeTab = ref('wsj');

const componentMap = {
  wsj: Wsj,
  ysj: Ysj,
  ybth: Ybth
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