<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:41
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-19 10:48:07
 * @FilePath: \lis_web\src\views\zk\components\Zk_jcsjwh\index.vue
 * @Description: 质控基础数据维护
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white p-[12px] pb-[0] pt-[0]">
    <!-- 顶部 Tabs -->
    <el-tabs v-model="activeTab" class="zk-tabs">
      <el-tab-pane v-for="tab in tabs" :key="tab.name" :label="tab.label" :name="tab.name" />
    </el-tabs>

    <!-- 动态组件内容区域 -->
    <div class="flex-1 min-h-0 overflow-hidden">
      <component :is="compMap[activeTab]" :key="activeTab" />
    </div>
  </div>
</template>

<script setup>
import { ref, defineAsyncComponent } from "vue";

// 动态导入子组件
const compMap = {
  Zkwjph: defineAsyncComponent(() => import("./components/Zkwjph/Zkwjph.vue")), // 质控物及批号
  Yqzkw_xm: defineAsyncComponent(() => import("./components/Yqzkw_xm/Yqzkw_xm.vue")), // 仪器质控物-项目
  Phbzbzc: defineAsyncComponent(() => import("./components/Phbzbzc/Phbzbzc.vue")), // 批号靶值标准差
  Zkgz: defineAsyncComponent(() => import("./components/Zkgz/Zkgz.vue")), // 质控规则
  Dymb: defineAsyncComponent(() => import("./components/Dymb/Dymb.vue")), // 打印模板
  Cssz: defineAsyncComponent(() => import("./components/Cssz/Cssz.vue")), // 参数设置
  Sjjzy: defineAsyncComponent(() => import("./components/Sjjzy/Sjjzy.vue")) // 试剂校准液
};

// Tab 配置
const tabs = ref([
  { label: "质控物及批号", name: "Zkwjph" },
  { label: "仪器质控物-项目", name: "Yqzkw_xm" },
  { label: "批号靶值标准差", name: "Phbzbzc" },
  { label: "质控规则", name: "Zkgz" },
  // { label: "打印模板", name: "Dymb" },
  { label: "参数设置", name: "Cssz" },
  { label: "试剂校准液", name: "Sjjzy" }
]);

// 当前激活的 Tab
const activeTab = ref("Zkwjph");
</script>

<style scoped>
/* Tab 样式优化 */
.zk-tabs {
  margin-bottom: 12px;
}

.zk-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.zk-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background-color: #e5e6eb;
}

.zk-tabs :deep(.el-tabs__item) {
  font-size: 14px;
  color: #4e5969;
  padding: 0 20px;
}

.zk-tabs :deep(.el-tabs__item:hover) {
  color: #3562ec;
}

.zk-tabs :deep(.el-tabs__item.is-active) {
  color: #3562ec;
  font-weight: 600;
}

.zk-tabs :deep(.el-tabs__active-bar) {
  background-color: #3562ec;
}
</style>
