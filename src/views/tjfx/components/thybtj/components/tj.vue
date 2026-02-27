<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">退回时间</span>
                <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 260px;"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">退回类型</span>
                <el-select v-model="query.visitType" placeholder="请选择退回类型" class="w-[200px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">送检机构</span>
                <el-select v-model="query.visitType" placeholder="请选择送检机构" class="w-[200px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">分管类型</span>
                <el-select v-model="query.visitType" placeholder="请选择分管类型" class="w-[200px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">样本类型</span>
                <el-select v-model="query.visitType" placeholder="请选择样本类型" class="w-[200px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <!-- <el-button class="!ml-[0]" @click="handleExport">导出</el-button> -->
            </div>
        </div>

        <div class="flex-1 mt-2">
            <ShowTable ref="tableRef" class="w-full h-full" :data="mockData" :columns="columns"
                :pagination-is-show="true" :indexType="false" :spanMethod="spanMethod" />
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs"

import { useDicts } from "@/hooks/useDicts";
import { ElMessage } from "element-plus";
import { reactive } from "vue";

// 表格列配置
const columns = [
    { prop: "tname", label: "送检单位", align: 'center' },
    { prop: "age", label: "样本总数", align: 'center' },
    { prop: "tname", label: "拒收率", align: 'center' },
    { prop: "tname", label: "退回原因", align: 'center' },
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
    { id: 1, name: "张三", age: 25, tname: "北京市朝阳区", tnameType: 1 },
    { id: 2, name: "李四", age: 30, tname: "北京市朝阳区", tnameType: 1 },
    { id: 3, name: "王五", age: 28, tname: "北京市朝阳区", tnameType: 1 },
    { id: 3, name: "王五", age: 28, tname: "北京市朝阳区", tnameType: 1 },
    { id: 4, name: "赵六", age: 35, tname: "上海市浦东新区", tnameType: 2 },
    { id: 5, name: "孙七", age: 22, tname: "上海市浦东新区", tnameType: 2 },
    { id: 6, name: "周八", age: 27, tname: "广州市天河区", tnameType: 3 }
];

const { dicts } = useDicts([
    "visitType" //就诊类型
]);

const query = reactive({
    visitType: "",
    keyword: "",
    dateRange: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    checked: []
});

const spanMethod = ({ row, column, rowIndex, columnIndex }) => {
    // 合并前3列（送检单位、样本总数、拒收率）
    if (columnIndex === 0 || columnIndex === 1 || columnIndex === 2) {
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

const handleSearch = () => { ElMessage.info('待完成') }
const handleReset = () => { ElMessage.info('待完成') }
const handleExport = () => {
    ElMessage.info('待完成')
}
</script>