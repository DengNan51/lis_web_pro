<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 15:20:00
 * @LastEditTime: 2025-12-16
 * @Description: 样本送检主页面 - 包含未送检、已送检、退回样本三个Tab页
 * 
 * 功能说明：
 * 1. 未送检（Wsj）：管理待送检的样本，支持送检完成、打包、运送单等操作
 * 2. 已送检（Ysj）：查看已送检的样本，支持运送单、取消签收等操作
 * 3. 退回样本（Ybth）：处理退回的样本，支持重新送检、打包、作废等操作
 * 
 * Mock数据控制：
 * - 统一在 mockData.js 中配置 USE_MOCK 开关
 * - 开发环境使用Mock数据，生产环境切换为真实API
 * - 详见 README.md 文档
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- Tabs导航 -->
    <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange">
      <el-tab-pane label="未送检" name="Wsj" />
      <el-tab-pane label="已送检" name="Ysj" />
      <el-tab-pane label="退回样本" name="Ybth" />
    </el-tabs>

    <!-- 动态组件内容区 -->
    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import Wsj from "./components/Wsj.vue";
import Ysj from "./components/Ysj.vue";
import Ybth from "./components/Ybth.vue";

const activeTab = ref("Wsj");

const componentMap = {
  Wsj,
  Ysj,
  Ybth
};

const currentComponent = computed(() => componentMap[activeTab.value]);

const handleTabChange = (name) => {
  console.log("切换到标签页:", name);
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
