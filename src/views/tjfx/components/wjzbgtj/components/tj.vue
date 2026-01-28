<template>
    <div class="w-full h-full p-[12px]">
        <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true" :indexType="false" />

    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";

// 表格列配置
const columns = [
    { prop: "tname", label: "送检机构", showOverflowTooltip: true },
    { prop: "nameShort", label: "送检科室", showOverflowTooltip: true },
    { prop: "rackCapacity", label: "危急值报告数量", showOverflowTooltip: true },
    { prop: "status", label: "已通知危急值报告数量", showOverflowTooltip: true },
    { prop: "status", label: "电话通知危急值报告数量", showOverflowTooltip: true },
];
</script>