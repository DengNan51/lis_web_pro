<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 14:48:11
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-04 18:01:23
 * @FilePath: \lis_web\src\views\ybqs\index.vue
 * @Description: 样本签收主页面
-->
<template>
  <div class="ybws-page h-full w-full flex flex-col overflow-hidden bg-white border-l border-[#ffb98c]">
    <!-- 顶部Tabs导航 -->
    <el-tabs v-model="activeTab" class="ybws-tabs px-[12px]" @tab-change="handleTabChange">
      <el-tab-pane :label="tab.label" :name="tab.name" v-for="tab in tabsConfig" :key="tab.name" />
    </el-tabs>
    <!-- 动态组件区域 -->
    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import Wsyb from "./components/Wsyb.vue";
import Qswff from "./components/Qswff.vue";
import Thyb from "./components/Thyb.vue";

// 顶部Tab配置
const tabsConfig = ref([
  {
    name: "Wsyb",
    label: "标本外送"
  },
  {
    name: "Qswff",
    label: "外送交接"
  },
  {
    name: "Thyb",
    label: "外送退回"
  }
]);

// 当前激活Tab
const activeTab = ref("Wsyb");

// Tab对应组件映射
const componentMap = {
  Wsyb,
  Qswff,
  Thyb
};

// 计算当前显示组件
const currentComponent = computed(() => componentMap[activeTab.value]);

// 处理Tab切换
const handleTabChange = (name) => {
  console.log("切换到标签页:", name);
};
</script>

<style scoped lang="scss">
.ybws-page :deep(.el-tabs__header) {
  margin-bottom: 0;
  border-bottom: 1px solid #e7e7e7;
  background: #fff;
}
.ybws-page :deep(.el-tabs__nav-wrap::after) {
  display: none;
}
.ybws-page :deep(.el-tabs__nav-scroll) {
  padding-right: 12px;
}
.ybws-page :deep(.el-tabs__item) {
  height: 48px;
  line-height: 48px;
  padding: 0 12px;
  font-size: 14px;
  font-weight: 600;
  color: rgba(0, 0, 0, 0.6);
}
.ybws-page :deep(.el-tabs__item.is-active) {
  color: #3562ec;
}
.ybws-page :deep(.el-tabs__active-bar) {
  height: 3px;
  background: #3562ec;
}
:deep(.el-button+.el-button) {
  margin-left: 0px;
};
</style>
