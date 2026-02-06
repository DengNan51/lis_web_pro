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
    { prop: "tname", label: "采样组", align: 'center' },
    {
        prop: "nameShort", label: "分管类型", align: 'center',
        children: [
            { prop: "name", label: "血常规", align: 'center' },
            { prop: "name", label: "尿常规", align: 'center' },
            { prop: "name", label: "生化", align: 'center' },
            { prop: "name", label: "抗凝", align: 'center' },
            { prop: "name", label: "发光", align: 'center' },
            { prop: "name", label: "粪便", align: 'center' },
            { prop: "name", label: "细菌培养", align: 'center' },
            { prop: "name", label: "免疫病毒", align: 'center' },
            { prop: "name", label: "血沉", align: 'center' },
        ]
    },
    { prop: "rackCapacity", label: "总计", align: 'center' },
    {
        prop: "status", label: "样本类型",
        align: 'center',
        children: [
            { prop: "name", label: "血清", align: 'center' },
            { prop: "name", label: "血浆", align: 'center' },
            { prop: "name", label: "全血", align: 'center' },
            { prop: "name", label: "尿液", align: 'center' },
            { prop: "name", label: "粪便", align: 'center' },
            { prop: "name", label: "体液", align: 'center' },
            { prop: "name", label: "鼻拭子", align: 'center' },
        ]
    },
];
</script>