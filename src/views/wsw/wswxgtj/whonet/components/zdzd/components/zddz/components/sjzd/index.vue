<template>
    <div class="w-full h-full flex">
        <div class="flex flex-col overflow-hidden" style="flex: 2;">
            <div class="flex-shrink-0 text-[14px] font-bold mb-[12px]">whonet字段</div>
            <div class="flex-1 overflow-hidden">
                <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="false" />
            </div>
        </div>

        <div class="flex items-center justify-center flex-col flex-shrink-0 mx-[16px]">
            <div class="w-[160px] flex flex-col items-center">
                <div class="db w-full">
                    智能对照
                </div>
                <img src="../../images/left.png" class="mt-[41px] mb-[24px] w-[123px]" alt="">
                <img src="../../images/right.png" class="w-[123px]" alt="">
            </div>
        </div>

        <div class="flex flex-col overflow-hidden flex-1">
            <div class="flex-shrink-0 text-[14px] font-bold mb-[12px]">系统字段</div>
            <div class="flex-1 overflow-hidden">
                <ShowTable ref="tableRef" class="w-full h-full" :columns="columns2" :pagination-is-show="false" />
            </div>
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";

// 表格列配置
const columns = [
    { prop: "tname", label: "WHONET名称", showOverflowTooltip: true },
    { prop: "nameShort", label: "WHONET字段", showOverflowTooltip: true },
    { prop: "rackCapacity", label: "WHONET字段大小", showOverflowTooltip: true },
    { prop: "status", label: "WHONET字段类型", showOverflowTooltip: true, headerClassName: "orange-header", className: "orange-cell" },
    { prop: "status", label: "对应字段", showOverflowTooltip: true, headerClassName: "orange-header", className: "orange-cell" },
    { prop: "status", label: "对应字段名称", showOverflowTooltip: true, headerClassName: "orange-header", className: "orange-cell" },
];

// 表格列配置
const columns2 = [
    { prop: "tname", label: "WHONET名称", showOverflowTooltip: true },
    { prop: "nameShort", label: "WHONET字段", showOverflowTooltip: true },
];
</script>

<style lang="scss" scoped>
.db {
    padding: 8px;
    display: flex;
    justify-content: center;
    align-items: center;
    border: 1px solid rgba(40, 83, 213, 0.00);
    background: linear-gradient(90deg, rgba(255, 255, 255, 0.30) -4.05%, rgba(181, 199, 255, 0.30) 49.28%, rgba(255, 255, 255, 0.30) 101.85%);
    font-size: 14px;
    color: rgba(0, 0, 0, 0.90);
    font-weight: 600;
}

:deep(.el-table) {

    // 表头背景色
    th.orange-header {
        background-color: #FFD9C2 !important;
    }

    // 单元格背景色
    td.orange-cell {
        background-color: #FFF1E9 !important;
    }
}
</style>