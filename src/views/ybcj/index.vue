<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 14:47:46
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-20 11:51:24
 * @FilePath: \lis_web\src\views\ybcj\index.vue
 * @Description: 样本采集主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- Tabs导航 -->
    <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange">
      <el-tab-pane v-for="tab in tabsConfig" :key="tab.name" :label="tab.label" :name="tab.name" />
    </el-tabs>
    <!-- 动态组件内容区 -->
    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<script setup>
import { computed } from "vue";
import Wcy from "./components/Wcy.vue";
import WcyList from "./components/Wcy_list.vue";
import Ycy from "./components/Ycy.vue";
import { useBusinessPermission } from "@/hooks/useDicts";

const { businessPermission } = useBusinessPermission(["qcl_005"]);

// 组件映射表
const componentMap = {
  Wcy,
  WcyList,
  Ycy
};

// Tab 配置（包含显示条件）
const tabsConfig = computed(() => {
  let list = [
    {
      name: "Wcy",
      label: "未采样",
      component: Wcy,
      show: businessPermission.value.qcl_005?.paramValue == "1"
    },
    {
      name: "WcyList",
      label: "未采样列表",
      component: WcyList,
      show: businessPermission.value.qcl_005?.paramValue == "2"
    },
    {
      name: "Ycy",
      label: "已采样",
      component: Ycy,
      show: true // 始终显示
    }
  ];
  return list.filter((tab) => tab.show);
});

// 计算默认激活的 tab（选择第一个可见的 tab）
const activeTab = computed({
  get: () => {
    const firstVisible = tabsConfig.value[0];
    return firstVisible ? firstVisible.name : "Ycy";
  },
  set: () => {} // tabs 切换由 el-tabs 内部管理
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
