<template>
    <div class="w-full h-full flex flex-col">
        <div class="tabs flex py-[8px]">
            <div v-for="e in tabList" :key="e.name"
                class="tabs-item px-[16px] py-[5px] flex items-center justify-center text-[14px] bg-[#fff]"
                style="cursor: pointer;" :class="activeTab === e.name ? 'active' : 'default'" @click="changeTabs(e)">
                {{ e.title }}
            </div>
        </div>

        <div class="flex-1  overflow-hidden">
            <component :is="currentComponent" />
        </div>
    </div>
</template>

<script setup>
import Jgth from "./components/jgth/index.vue"
import Ksdz from "./components/ksdz/index.vue"
import Kssdz from "./components/kssdz/index.vue"
import Sjzd from "./components/sjzd/index.vue"
import Xjdz from "./components/xjdz/index.vue"
import Yblxdz from "./components/yblxdz/index.vue"

import { ref, computed } from "vue"

const componentMap = {
    Jgth, Ksdz, Kssdz, Sjzd, Xjdz, Yblxdz,
};

const activeTab = ref("Sjzd")
const tabList = ref([
    {
        title: "数据字段",
        name: "Sjzd"
    },
    {
        title: '细菌对照',
        name: "Xjdz"
    },
    {
        title: '抗生素对照',
        name: "Kssdz"
    },
    {
        title: '样本类型对照',
        name: "Yblxdz"
    },
    {
        title: '科室对照',
        name: "Ksdz"
    },
    {
        title: '结果替换',
        name: "Jgth"
    },
])

const currentComponent = computed(() => componentMap[activeTab.value]);

const changeTabs = (e) => {
    activeTab.value = e.name
}
</script>

<style scoped lang="scss">
.tabs-item {
    &:first-child {
        border-radius: 3px 0 0 3px;
    }

    &:last-child {
        border-radius: 0 3px 3px 0;
    }

    &.active {
        border: 1px solid #0052D9;
        color: #0052D9;
    }

    &.default {
        border-top: 1px solid #DCDCDC;
        border-bottom: 1px solid #DCDCDC;
        border-left: 1px solid #DCDCDC;
        border-right: 1px solid transparent;
        color: rgba(0, 0, 0, 0.60);

        &:last-child {
            border: 1px solid #DCDCDC;
        }
    }
}
</style>