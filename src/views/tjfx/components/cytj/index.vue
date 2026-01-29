<template>
    <div class="w-full h-full flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">采样时间</span>
                <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">就诊类型</span>
                <el-select v-model="query.visitType" placeholder="请选择就诊类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">采样组</span>
                <el-select v-model="query.visitType" placeholder="请选择采样组" class="w-[230px]" clearable>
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

                <span class="text-sm text-gray-600">采样员</span>
                <el-select v-model="query.visitType" placeholder="请选择采样员" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.visitType" placeholder="请选择申请科室" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">项目名称</span>
                <el-select v-model="query.visitType" placeholder="请选择项目名称" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">样本状态</span>
                <el-checkbox-group v-model="query.checked">
                    <el-checkbox label="已采样" value="Value A" />
                    <el-checkbox label="未采样" value="Value B" />
                    <el-checkbox label="急样本" value="Value C" />
                </el-checkbox-group>


                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
            </div>
        </div>

        <div class="flex-1 flex flex-col">
            <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange">
                <el-tab-pane label="查询结果" name="Cxjg" />
                <el-tab-pane label="统计" name="Tj" />
            </el-tabs>

            <!-- 动态组件内容区 -->
            <div class="flex-1 overflow-hidden">
                <component :is="currentComponent" />
            </div>
        </div>
    </div>
</template>

<script setup>
import Cxjg from "./components/cxjg.vue"
import Tj from "./components/tj.vue"
import dayjs from "dayjs"

import { ref, computed, reactive } from "vue";
import { useDicts } from "@/hooks/useDicts";
import { ElMessage } from "element-plus";

const activeTab = ref("Cxjg");

const componentMap = {
    Cxjg,
    Tj
};

const currentComponent = computed(() => componentMap[activeTab.value]);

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