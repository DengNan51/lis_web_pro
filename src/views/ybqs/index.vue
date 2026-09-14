<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 14:48:11
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-04 17:54:18
 * @FilePath: \lis_web\src\views\ybqs\index.vue
 * @Description: 样本签收主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white" v-loading="loading" element-loading-text="加载中...">
    <!-- Tabs导航 -->
    <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange" v-if="!loading">
      <el-tab-pane :label="tab.label" :name="tab.name" v-for="tab in tabsConfig" :key="tab.name" />
    </el-tabs>
    <!-- 动态组件内容区 -->
    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import Wqs from "./components/Wqs.vue";
import WqsList from "./components/Wqs_list.vue";
import Qswff from "./components/Qswff.vue";
import Yff from "./components/Yff.vue";
import Wsyb from "./components/Wsyb.vue";
import Thyb from "./components/Thyb.vue";
import { useSso } from "@/stores/sso.js";

const store_sso = useSso();
// 组件映射表
const componentMap = {
  Wqs,
  WqsList,
  Qswff,
  Yff,
  Wsyb,
  Thyb
};

// Tab 配置（包含显示条件）
const tabsConfig = computed(() => {
  const permissions = store_sso.ssoData?.data?.permissions || [];
  let list = [
    {
      name: "Wqs",
      label: "未签收",
      component: Wqs,
      show: permissions.includes("preprocess:sampleSign:scanMode")
    },
    {
      name: "WqsList",
      label: "未签收列表",
      component: WqsList,
      show: permissions.includes("preprocess:sampleSign:listMode")
    },
    {
      name: "Qswff",
      label: "签收未分发",
      component: Qswff,
      show: true // 始终显示
    },
    {
      name: "Yff",
      label: "已分发",
      component: Yff,
      show: true // 始终显示
    },
    // 外送样本和退回样本暂时不做
    {
      name: "Wsyb",
      label: "外送样本",
      component: Wsyb,
      show: false
    },
    {
      name: "Thyb",
      label: "退回样本",
      component: Thyb,
      show: false
    }
  ];
  return list.filter((tab) => tab.show);
});

// 使用 ref 管理 activeTab（可读写）
const activeTab = ref(tabsConfig.value[0]?.name || "");

// 监听 tabsConfig 变化，自动设置第一个可见的 tab
watch(tabsConfig, (newTabs) => {
  if (newTabs.length > 0) {
    // 如果 activeTab 为空或不在可见列表中，设置为第一个
    if (!activeTab.value || !newTabs.some((tab) => tab.name === activeTab.value)) {
      activeTab.value = newTabs[0].name;
    }
  }
});

// 当前显示的组件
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
