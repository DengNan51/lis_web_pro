<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 14:47:46
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-22 10:53:17
 * @FilePath: \lis_web\src\views\ybcj\index.vue
 * @Description: 样本采集主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white" v-loading="loading" element-loading-text="加载中...">
    <!-- Tabs导航 -->
    <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange" v-if="!loading">
      <el-tab-pane v-for="tab in tabsConfig" :key="tab.name" :label="tab.label" :name="tab.name" />
    </el-tabs>
    <!-- 动态组件内容区 -->
    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted,onBeforeMount  } from "vue";
import Wcy from "./components/Wcy.vue";
import WcyList from "./components/Wcy_list.vue";
import Ycy from "./components/Ycy.vue";
import {
  getBusinessPermissionByCode //通过编码查询参数----用于业务控制按钮权限
} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import Wcy_list from "./components/Wcy_list.vue";
// import { useBusinessPermission } from "@/hooks/useDicts";

// const { businessPermission } = useBusinessPermission(["qcl_005"]);
const businessPermission = ref({});
const loading = ref(false);
const getBusinessPermission = async () => {
  loading.value = true;
  try{
    const res = await getBusinessPermissionByCode(["qcl_005"]);
    console.log('res',res)
    businessPermission.value = res.data;
  }catch(error){
    console.log('error',error)
  }finally{
    loading.value = false;
  }
};
onBeforeMount(async() => {
  await getBusinessPermission();
});
onMounted(() => {

});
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

// 使用 ref 管理 activeTab（可读写）
const activeTab = ref("");

// 监听 tabsConfig 变化，自动设置第一个可见的 tab
watch(
  tabsConfig,
  (newTabs) => {
    if (newTabs.length > 0) {
      // 如果 activeTab 为空或不在可见列表中，设置为第一个
      if (!activeTab.value || !newTabs.some((tab) => tab.name === activeTab.value)) {
        console.log('newTabs',newTabs)
        activeTab.value = newTabs[0].name;
      }
    }
  },

);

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
