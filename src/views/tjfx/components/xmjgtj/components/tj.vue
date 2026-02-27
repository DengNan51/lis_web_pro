<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">报告时间</span>
                <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">送检机构</span>
                <el-select v-model="query.visitType" placeholder="请选择送检机构" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">检测项目</span>
                <el-select v-model="query.visitType" placeholder="请选择检测项目" class="w-[230px]" clearable>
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
    { prop: "tname", label: "简称", align: 'center' },
    { prop: "tname", label: "检测项目", align: 'center' },
    { prop: "tname", label: "总数量", align: 'center' },
    {
        prop: "nameShort", label: "正常", align: 'center',
        children: [
            { prop: "name", label: "正常数量", align: 'center' },
            { prop: "name", label: "正常占比", align: 'center' },
        ]
    },
    {
        prop: "nameShort", label: "总异常", align: 'center',
        children: [
            { prop: "name", label: "异常占比", align: 'center' },
            { prop: "name", label: "异常数量", align: 'center' },
        ]
    },
    {
        prop: "nameShort", label: "异常", align: 'center',
        children: [
            {
                prop: "name", label: "异常总数", align: 'center',
                children: [
                    { prop: "name", label: "异常数量", align: 'center' },
                    { prop: "name", label: "异常占比", align: 'center' },
                ]
            },
            {
                prop: "name", label: "异常高/低值", align: 'center',
                children: [
                    { prop: "name", label: "异常低值", align: 'center' },
                    { prop: "name", label: "低值占比", align: 'center' },
                    { prop: "name", label: "异常高值", align: 'center' },
                    { prop: "name", label: "高值占比", align: 'center' },
                ]
            },
        ]
    },
    {
        prop: "nameShort", label: "警告", align: 'center',
        children: [
            {
                prop: "name", label: "警告总数", align: 'center',
                children: [
                    { prop: "name", label: "警告数量", align: 'center' },
                    { prop: "name", label: "警告占比", align: 'center' },
                ]
            },
            {
                prop: "name", label: "警告高/低值", align: 'center',
                children: [
                    { prop: "name", label: "警告低值", align: 'center' },
                    { prop: "name", label: "低值占比", align: 'center' },
                    { prop: "name", label: "警告高值", align: 'center' },
                    { prop: "name", label: "高值占比", align: 'center' },
                ]
            },
        ]
    },
    {
        prop: "nameShort", label: "危急", align: 'center',
        children: [
            {
                prop: "name", label: "危急总数", align: 'center',
                children: [
                    { prop: "name", label: "危急数量", align: 'center' },
                    { prop: "name", label: "危急占比", align: 'center' },
                ]
            },
            {
                prop: "name", label: "危急高/低值", align: 'center',
                children: [
                    { prop: "name", label: "危急低值", align: 'center' },
                    { prop: "name", label: "低值占比", align: 'center' },
                    { prop: "name", label: "危急高值", align: 'center' },
                    { prop: "name", label: "高值占比", align: 'center' },
                ]
            },
        ]
    },
];

// Mock 数据
const mockData = [
    { id: 1, name: "张三", age: 25, tname: "采样组", tnameType: 1 },
    { id: 2, name: "李四", age: 30, tname: "采样组", tnameType: 1 },
    { id: 3, name: "王五", age: 28, tname: "采样组", tnameType: 1 },
    { id: 3, name: "王五", age: 28, tname: "采样组", tnameType: 1 },
    { id: 4, name: "赵六", age: 35, tname: "采样组", tnameType: 1 },
    { id: 5, name: "孙七", age: 22, tname: "采样组", tnameType: 1 },
    { id: 6, name: "周八", age: 27, tname: "采样组", tnameType: 1 }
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

const handleSearch = () => { ElMessage.info('待完成') }
const handleReset = () => { ElMessage.info('待完成') }
const handleExport = () => {
    ElMessage.info('待完成')
}
</script>