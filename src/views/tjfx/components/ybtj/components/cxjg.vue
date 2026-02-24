<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">检验时间</span>
                <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">就诊类型</span>
                <el-select v-model="query.visitType" placeholder="请选择就诊类型" class="w-[230px]" clearable>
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

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.visitType" placeholder="请选择申请科室" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">检验小组</span>
                <el-select v-model="query.visitType" placeholder="请选择检验小组" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">样本来源</span>
                <el-checkbox-group v-model="query.checked">
                    <el-checkbox label="本院送检" value="Value A" />
                    <el-checkbox label="自定义录入" value="Value B" />
                    <el-checkbox label="院外送检" value="Value C" />
                    <el-checkbox label="急样本" value="Value C" />
                </el-checkbox-group>

                <el-input v-model="query.visitType" placeholder="请输入条码号、项目名称、项目简码、姓名、登记号、就诊号" class="w-[450px]"
                    clearable>
                </el-input>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
            </div>
        </div>

        <div class="flex-1 mt-2">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true" />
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
    { prop: "tname", label: "检验时间", minWidth: 120, showOverflowTooltip: true },
    { prop: "nameShort", label: "登记号", minWidth: 100, showOverflowTooltip: true },
    { prop: "status", label: "姓名", showOverflowTooltip: true },
    { prop: "status", label: "性别", },
    { prop: "status", label: "年龄", },
    { prop: "status", label: "分管类型", showOverflowTooltip: true },
    { prop: "status", label: "样本类型", showOverflowTooltip: true },
    { prop: "status", label: "条形码", showOverflowTooltip: true },
    { prop: "status", label: "急", },
    { prop: "status", label: "申请项目", showOverflowTooltip: true },
    { prop: "status", label: "申请时间", showOverflowTooltip: true },
    { prop: "status", label: "申请科室", showOverflowTooltip: true },
    { prop: "status", label: "申请医师", showOverflowTooltip: true },
    { prop: "status", label: "申请单号", showOverflowTooltip: true },
    { prop: "status", label: "就诊类型", showOverflowTooltip: true },
    { prop: "status", label: "门诊号", showOverflowTooltip: true },
    { prop: "status", label: "住院号", showOverflowTooltip: true },
    { prop: "status", label: "诊断", showOverflowTooltip: true }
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
</script>