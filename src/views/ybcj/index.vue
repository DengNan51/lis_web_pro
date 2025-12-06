<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 14:47:46
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-06 11:17:07
 * @FilePath: \lis_web\src\views\ybcj\index.vue
 * @Description: 样本采集主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- Tabs导航 -->
    <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange">
      <el-tab-pane label="未采样" name="wcy" />
      <el-tab-pane label="未采样列表" name="wcyList" />
      <el-tab-pane label="已采样" name="ycy" />
    </el-tabs>

    <!-- 动态组件内容区 -->
    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, shallowRef } from 'vue';
import Wcy from './components/Wcy.vue';
import WcyList from './components/Wcy_list.vue';
import Ycy from './components/Ycy.vue';

const activeTab = ref('wcy');

const componentMap = {
  wcy: Wcy,
  wcyList: WcyList,
  ycy: Ycy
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