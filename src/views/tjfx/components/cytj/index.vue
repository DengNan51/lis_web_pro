<template>
    <div class="w-full h-full flex flex-col">
        <div class="flex-1 flex flex-col">
            <el-tabs v-model="activeTab" class="px-4" @tab-change="handleTabChange">
                <el-tab-pane label="查询结果" name="Cxjg" />
                <el-tab-pane label="统计" name="Tj" />
            </el-tabs>

            <!-- 动态组件内容区 -->
            <div class="flex-1 overflow-hidden">
                <component :is="currentComponent" />
            </div>
        </div>
    </div>
</template>

<script setup>
import Cxjg from "./components/cxjg.vue"
import Tj from "./components/tj.vue"

import { ref, computed } from "vue";

const activeTab = ref("Cxjg");

const componentMap = {
    Cxjg,
    Tj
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