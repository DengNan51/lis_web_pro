<script setup>
import { computed, shallowRef } from "vue";
import Sxfx from "./components/sxfx.vue";
import Mxfx from "./components/mxfx.vue";

const activeTab = shallowRef("Sxfx");

const componentMap = {
  Sxfx,
  Mxfx
};

const currentComponent = computed(() => componentMap[activeTab.value]);

const handleTabChange = (tabName) => {
  activeTab.value = tabName;
};
</script>

<template>
  <div class="w-full h-full flex flex-col">
    <el-tabs v-model="activeTab" class="px-4" @tab-change="handleTabChange">
      <el-tab-pane label="时效分析" name="Sxfx" />
      <el-tab-pane label="明细分析" name="Mxfx" />
    </el-tabs>

    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<style scoped>
:deep(.el-tabs__nav-wrap::after) {
  display: none;
}

:deep(.el-tabs) {
  border-bottom: 1px solid #e7e7e7;
}

:deep(.el-tabs__header) {
  margin-bottom: 0;
}
</style>
