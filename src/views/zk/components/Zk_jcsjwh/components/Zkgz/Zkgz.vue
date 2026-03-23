<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 17:44:55
 * @Description: 质控规则主页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="质控规则" name="Zkgz" class="h-full"></el-tab-pane>
      <el-tab-pane label="基本质控规则" name="Jbzkgz" class="h-full"></el-tab-pane>
    </el-tabs>
    <div class="flex-1 overflow-hidden min-h-0">
      <component :is="componentMap[activeTab]" />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Zkgz from "./components/Zkgz.vue";
import Jbzkgz from "./components/Jbzkgz.vue";

const activeTab = ref("Zkgz");
const componentMap = {
  Zkgz,
  Jbzkgz
};
</script>

<style scoped lang="scss">
:deep(.el-tabs__header) {
  margin-bottom: 0;
}
</style>
