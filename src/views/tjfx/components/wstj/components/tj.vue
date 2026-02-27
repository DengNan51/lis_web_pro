<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">签收时间</span>
                <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">送检机构</span>
                <el-select v-model="query.visitType" placeholder="请选择送检机构" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">接收机构</span>
                <el-select v-model="query.visitType" placeholder="请选择接收机构" class="w-[230px]" clearable>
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
            <ShowTable ref="tableRef" class="w-full h-full" :data="mockData" :columns="columns"
                :pagination-is-show="true" :indexType="false" :spanMethod="spanMethod"
                :header-cell-style="headerCellStyle" />
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs"

import { useDicts } from "@/hooks/useDicts";
import { ElMessage } from "element-plus";
import { reactive, nextTick } from "vue";

// 表格列配置
const columns = [
    { prop: "tname", label: "机构名称", align: 'center' },
    { prop: "hospital", label: "", align: 'center' },
    // {
    //     prop: "nameShort", label: "分管类型", align: 'center',
    //     children: [
    //         { prop: "name", label: "血常规", align: 'center' },
    //         { prop: "name", label: "尿常规", align: 'center' },
    //         { prop: "name", label: "生化", align: 'center' },
    //         { prop: "name", label: "抗凝", align: 'center' },
    //         { prop: "name", label: "发光", align: 'center' },
    //         { prop: "name", label: "粪便", align: 'center' },
    //         { prop: "name", label: "细菌培养", align: 'center' },
    //         { prop: "name", label: "免疫病毒", align: 'center' },
    //         { prop: "name", label: "血沉", align: 'center' },
    //     ]
    // },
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
    { prop: "rackCapacity", label: "总计", align: 'center' },
];

// Mock 数据
const mockData = [
    { id: 1, name: "张三", age: 25, tname: "接收样本", tnameType: 1, hospital: '墩马扎卫生院' },
    { id: 2, name: "李四", age: 30, tname: "接收样本", tnameType: 1, hospital: '哈萨克孜卫生院' },
    { id: 3, name: "王五", age: 28, tname: "接收样本", tnameType: 1, hospital: '愉群翁卫生院' },
    { id: 3, name: "王五", age: 28, tname: "接收样本", tnameType: 1, hospital: '伊宁妇幼保健院' },
    { id: 4, name: "赵六", age: 35, tname: "接收样本", tnameType: 1, hospital: '伊宁县中医院' },
    { id: 5, name: "孙七", age: 22, tname: "送出样本", tnameType: 2, hospital: '伊宁市人民医院' },
    { id: 6, name: "周八", age: 27, tname: "送出样本", tnameType: 2, hospital: '伊宁线检验中心' }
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

const spanMethod = ({ rowIndex, columnIndex }) => {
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

// 表头单元格样式
const headerCellStyle = ({ row, column, rowIndex, columnIndex }) => {
    // 只在第一行表头处理合并逻辑
    if (rowIndex === 0) {
        // 隐藏第1列
        if (columnIndex === 1) {
            return { display: "none" };
        }

        // 让第0列占据两列的位置
        if (columnIndex === 0) {
            nextTick(() => {
                // 通过设置原生的colspan属性，让第0列占据2个单元格
                const cell = document.querySelector(`.${column.id}`);
                if (cell) {
                    cell.setAttribute("colspan", "2");
                }
            });
        }
    }

    return {
        textAlign: 'center',
        backgroundColor: "white"
    };
};


const handleSearch = () => { ElMessage.info('待完成') }
const handleReset = () => { ElMessage.info('待完成') }
const handleExport = () => {
    ElMessage.info('待完成')
}
</script>