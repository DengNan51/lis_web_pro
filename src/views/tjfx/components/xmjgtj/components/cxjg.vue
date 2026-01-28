<template>
    <div class="w-full h-full p-[12px]">
        <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true" />

    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";

// 表格列配置
const columns = [
    { prop: "tname", label: "危急值通报时间", minWidth: 110, showOverflowTooltip: true },
    { prop: "nameShort", label: "电话通知时间", minWidth: 100, showOverflowTooltip: true },
    { prop: "rackCapacity", label: "通知人", showOverflowTooltip: true },
    { prop: "status", label: "接电话人", showOverflowTooltip: true },
    { prop: "status", label: "详情", showOverflowTooltip: true },
    { prop: "status", label: "报告时间", showOverflowTooltip: true },
    { prop: "status", label: "审核者", },
    { prop: "status", label: "检验者", },
    { prop: "status", label: "采样时间", showOverflowTooltip: true },
    { prop: "status", label: "签收时间", showOverflowTooltip: true },
    { prop: "status", label: "门诊号", showOverflowTooltip: true },
    { prop: "status", label: "住院号", },
    { prop: "status", label: "姓名", showOverflowTooltip: true },
    { prop: "status", label: "性别", showOverflowTooltip: true },
    { prop: "status", label: "年龄", showOverflowTooltip: true },
    { prop: "status", label: "分管类型", showOverflowTooltip: true },
    { prop: "status", label: "样本类型", showOverflowTooltip: true },
    { prop: "status", label: "条码号", showOverflowTooltip: true },
    { prop: "status", label: "急", showOverflowTooltip: true },
    { prop: "status", label: "申请项目", showOverflowTooltip: true },
    { prop: "status", label: "申请时间", showOverflowTooltip: true },
    { prop: "status", label: "申请科室", showOverflowTooltip: true },
    { prop: "status", label: "申请医师", showOverflowTooltip: true },
    { prop: "status", label: "申请单号", showOverflowTooltip: true },
    { prop: "status", label: "就诊类型", showOverflowTooltip: true },
    { prop: "status", label: "诊断", showOverflowTooltip: true },
];
</script>