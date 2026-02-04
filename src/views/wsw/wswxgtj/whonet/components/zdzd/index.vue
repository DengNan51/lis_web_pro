<template>
    <div class="w-full h-full flex flex-col p-[12px]">
        <div class="tabs flex gap-2">
            <div v-for="e in tabList" :key="e.name" class="h-[38px] px-[20px] flex items-center justify-center text-[14px]"
                style="cursor: pointer; border-radius: 4px 4px 0 0;"
                :class="activeTab === e.name ? 'bg-[#D9E1FF] font-bold #000' : 'bg-[#F3F3F3] #666'" @click="changeTabs(e)">
                {{ e.title }}
            </div>
        </div>

        <div class="flex-1  overflow-hidden">
            <component :is="currentComponent" />
        </div>
    </div>
</template>

<script setup>
import Sjdc from "./components/sjdc/index.vue"
import Zddz from "./components/zddz/index.vue"

import { ref, computed } from "vue"

const activeTab = ref("Sjdc")
const tabList = ref([
    {
        title: "数据导出",
        name: "Sjdc"
    },
    {
        title: '字典对照',
        name: "Zddz"
    }
])

const componentMap = {
    Sjdc,
    Zddz
};

const currentComponent = computed(() => componentMap[activeTab.value]);

const changeTabs = (e) => {
    activeTab.value = e.name
}
</script>

<style></style>