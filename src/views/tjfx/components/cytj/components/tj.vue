<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">采样时间</span>
                <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.visitType" placeholder="请选择申请科室" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">分管类型</span>
                <el-select v-model="query.visitType" placeholder="请选择分管类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">样本类型</span>
                <el-select v-model="query.visitType" placeholder="请选择样本类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <!-- <el-button class="!ml-[0]" @click="handleExport">导出</el-button> -->
            </div>
        </div>

        <div class="flex-1 mt-2">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true"
                :indexType="false" />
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
    { prop: "tname", label: "申请科室", align: 'center' },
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

const { dicts } = useDicts([
    "visitType" //就诊类型
]);

const query = reactive({
    visitType: "",
    keyword: "",
    dateRange: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    checked: []
});

const handleSearch = () => { ElMessage.info('待完成') }
const handleReset = () => { ElMessage.info('待完成') }
const handleExport = () => {
    ElMessage.info('待完成')
}
</script>