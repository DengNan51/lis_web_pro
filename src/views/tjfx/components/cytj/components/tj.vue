<template>
    <div class="w-full h-full p-[12px]">
        <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true"
            :indexType="false" />
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";

// 表格列配置
const columns = [
    { prop: "tname", label: "采样组", headerAlign: 'center' },
    {
        prop: "nameShort", label: "分管类型", headerAlign: 'center',
        children: [
            { prop: "name", label: "血常规", headerAlign: 'center' },
            { prop: "name", label: "尿常规", headerAlign: 'center' },
            { prop: "name", label: "生化", headerAlign: 'center' },
            { prop: "name", label: "抗凝", headerAlign: 'center' },
            { prop: "name", label: "粪便", headerAlign: 'center' },
            { prop: "name", label: "细菌培养", headerAlign: 'center' },
            { prop: "name", label: "免疫病毒", headerAlign: 'center' },
            { prop: "name", label: "血沉", headerAlign: 'center' },
        ]
    },
    { prop: "rackCapacity", label: "总计", headerAlign: 'center' },
    {
        prop: "status", label: "样本类型",
        headerAlign: 'center',
        children: [
            { prop: "name", label: "血清", headerAlign: 'center' },
            { prop: "name", label: "血浆", headerAlign: 'center' },
            { prop: "name", label: "全血", headerAlign: 'center' },
            { prop: "name", label: "尿液", headerAlign: 'center' },
            { prop: "name", label: "粪便", headerAlign: 'center' },
            { prop: "name", label: "体液", headerAlign: 'center' },
            { prop: "name", label: "鼻拭子", headerAlign: 'center' },
        ]
    },
];
</script>