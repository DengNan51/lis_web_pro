<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <el-tabs v-model="activeTab" class="px-4" @tab-change="handleTabChange">
      <el-tab-pane label="调拨出库" name="Dbck" />
      <el-tab-pane label="调拨入库" name="Dbrk" />
    </el-tabs>

    <div class="flex-1 overflow-hidden">
      <component :is="currentComponent" />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import Dbck from "./Dbck.vue";
import Dbrk from "./Dbrk.vue";

const activeTab = ref("Dbck");

const componentMap = {
  Dbck,
  Dbrk
};

// 根据当前标签页计算需要展示的业务组件。
const currentComponent = computed(() => componentMap[activeTab.value]);

// 统一处理标签页切换，保持当前标签页状态。
const handleTabChange = (tabName) => {
  activeTab.value = tabName;
};
</script>

<style scoped lang="scss">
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
