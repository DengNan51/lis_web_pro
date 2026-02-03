<template>
    <div class="w-full h-full p-[12px]">
        <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true" />

    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";

// 表格列配置
const columns = [
    { prop: "tname", label: "检验时间", minWidth: 120, showOverflowTooltip: true },
    { prop: "nameShort", label: "检验小组", minWidth: 100, showOverflowTooltip: true },
    { prop: "rackCapacity", label: "样本号", width: 100, showOverflowTooltip: true },
    { prop: "status", label: "门诊号", showOverflowTooltip: true },
    { prop: "status", label: "住院号", showOverflowTooltip: true },
    { prop: "status", label: "姓名", showOverflowTooltip: true },
    { prop: "status", label: "性别", },
    { prop: "status", label: "年龄", },
    { prop: "status", label: "分管类型", showOverflowTooltip: true },
    { prop: "status", label: "样本类型", showOverflowTooltip: true },
    { prop: "status", label: "条形码", showOverflowTooltip: true },
    { prop: "status", label: "急", },
    { prop: "status", label: "申请项目", showOverflowTooltip: true },
    { prop: "status", label: "检出细菌", showOverflowTooltip: true },
    { prop: "status", label: "抗生素", showOverflowTooltip: true },
    { prop: "status", label: "实验类型", showOverflowTooltip: true },
    { prop: "status", label: "检验结果", showOverflowTooltip: true },
    { prop: "status", label: "申请时间", showOverflowTooltip: true },
    { prop: "status", label: "申请科室", showOverflowTooltip: true },
    { prop: "status", label: "申请医师", showOverflowTooltip: true },
    { prop: "status", label: "申请单号", showOverflowTooltip: true },
    { prop: "status", label: "联系电话", showOverflowTooltip: true },
    { prop: "status", label: "诊断", showOverflowTooltip: true },
];
</script>