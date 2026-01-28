<template>
    <div class="w-full h-full p-[12px]">
        <ShowTable ref="tableRef" class="w-full h-full" :data="mockData" :columns="columns" :pagination-is-show="true"
            :indexType="false" :spanMethod="spanMethod" />
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";

// 表格列配置
const columns = [
    { prop: "tname", label: "", align: 'center' },
    { prop: "tname", label: "机构名称", align: 'center' },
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

// Mock 数据
const mockData = [
    { id: 1, name: "张三", age: 25, tname: "接收样本", tnameType: 1 },
    { id: 2, name: "李四", age: 30, tname: "接收样本", tnameType: 1 },
    { id: 3, name: "王五", age: 28, tname: "接收样本", tnameType: 1 },
    { id: 3, name: "王五", age: 28, tname: "接收样本", tnameType: 1 },
    { id: 4, name: "赵六", age: 35, tname: "送出样本", tnameType: 2 },
    { id: 5, name: "孙七", age: 22, tname: "送出样本", tnameType: 2 },
    { id: 6, name: "周八", age: 27, tname: "送出样本", tnameType: 2 }
];

const spanMethod = ({ row, column, rowIndex, columnIndex }) => {
    if (columnIndex === 0) {
        // 如果是第一行，或者与上一行的 tnameType 不同
        if (rowIndex === 0 || mockData[rowIndex].tnameType !== mockData[rowIndex - 1].tnameType) {
            // 计算相同 tnameType 的连续行数
            let rowspan = 1;
            let nextIndex = rowIndex + 1;

            while (nextIndex < mockData.length &&
                mockData[nextIndex].tnameType === mockData[rowIndex].tnameType) {
                rowspan++;
                nextIndex++;
            }

            return { rowspan, colspan: 1 };
        } else {
            // 不是第一行，被合并
            return { rowspan: 0, colspan: 0 };
        }
    }
};
</script>