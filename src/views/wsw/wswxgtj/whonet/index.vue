<template>
    <div class="w-full h-full flex flex-col">
        <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange">
            <el-tab-pane label="字段字典" name="Zdzd" />
            <el-tab-pane label="Whonet配置" name="Whonetpz" />
        </el-tabs>

        <!-- 动态组件内容区 -->
        <div class="flex-1 overflow-hidden">
            <component :is="currentComponent" />
        </div>
    </div>
</template>

<script setup>
import Zdzd from "./components/zdzd/index.vue"
import Whonetpz from "./components/whonetpz/index.vue"

import { ref, computed } from "vue";

const activeTab = ref("Zdzd");

const componentMap = {
    Zdzd,
    Whonetpz
};

const currentComponent = computed(() => componentMap[activeTab.value]);
</script>

<style scoped>
:deep(.el-tabs__nav-wrap::after) {
    display: none;
}

:deep(.el-tabs) {
    border-bottom: 1px solid #E7E7E7;
}

:deep(.el-tabs__header) {
    margin-bottom: 0;
}
</style>