<template>
    <div class="w-full h-full flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">报告时间</span>
                <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 350px;"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">检验组</span>
                <el-select v-model="query.visitType" placeholder="请选择检验组" class="w-[350px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">就诊类型</span>
                <el-select v-model="query.visitType" placeholder="请选择申请科室" class="w-[350px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.visitType" placeholder="请选择检验组" class="w-[350px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">项目名称</span>
                <el-input v-model="query.visitType" placeholder="请输入项目名称" class="w-[450px]"
                    clearable>
                </el-input>

                <el-checkbox-group v-model="query.checked">
                    <el-checkbox label="仅看复查样本" value="Value A" />
                </el-checkbox-group>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <!-- <el-button class="!ml-[0]" @click="handleExport">导出</el-button> -->
            </div>
        </div>

        <div class="flex-1 flex flex-col p-[12px]">
            <ShowTable ref="tableRef" class="w-full h-full" :data="mockData" :columns="columns"
                :pagination-is-show="true" :indexType="false" :spanMethod="spanMethod" />
        </div>
    </div>
</template>

<script setup>
import dayjs from "dayjs"
import ShowTable from "@/components/showTable/index.vue";

import { ref, computed, reactive } from "vue";
import { useDicts } from "@/hooks/useDicts";
import { ElMessage } from "element-plus";

const { dicts } = useDicts([
    "visitType" //就诊类型
]);

const query = reactive({
    visitType: "",
    keyword: "",
    dateRange: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
});

// 表格列配置
const columns = [
    { prop: "tname", label: "检验组", align: 'center' },
    { prop: "tname", label: "项目名称", align: 'center' },
    {
        prop: "nameShort", label: "就诊类型", align: 'center',
        children: [
            { prop: "name", label: "门诊", align: 'center' },
            { prop: "name", label: "住院", align: 'center' },
            { prop: "name", label: "急诊", align: 'center' },
            { prop: "name", label: "体检", align: 'center' },
        ]
    },
    {
        prop: "status", label: "申请科室",
        align: 'center',
        children: [
            { prop: "name", label: "骨科", align: 'center' },
            { prop: "name", label: "内科", align: 'center' },
            { prop: "name", label: "产科", align: 'center' },
            { prop: "name", label: "儿科", align: 'center' },
            { prop: "name", label: "急诊内科", align: 'center' },
            { prop: "name", label: "急诊外科", align: 'center' },
            { prop: "name", label: "EICU", align: 'center' },
            { prop: "name", label: "急诊产科", align: 'center' },
            { prop: "name", label: "其他", align: 'center' },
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

<style scoped>
:deep(.el-tabs__nav-wrap::after) {
    display: none;
}

:deep(.el-tabs) {
    border-bottom: 1px solid #E7E7E7;
}

:deep(.el-tabs__header) {
    margin-bottom: 0;
}
</style>