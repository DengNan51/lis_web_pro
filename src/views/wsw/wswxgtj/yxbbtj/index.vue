<template>
    <div class="w-full h-full flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <el-select v-model="query.timeType" placeholder="日期类型" class="w-[100px]" clearable>
                    <el-option v-for="(item, index) in timeSelectList" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>
                <el-date-picker v-model="query.checkDate" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
                    style="width: 300px;" />

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.applyDeptCode" placeholder="请选择申请科室" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name" :value="item.code" />
                </el-select>

                <span class="text-sm text-gray-600">就诊类型</span>
                <el-select v-model="query.visitType" placeholder="请选择就诊类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">样本类型</span>
                <el-select v-model="query.sampleType" placeholder="请选择样本类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.sample_type" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">检验小组</span>
                <el-select v-model="query.testGroupId" placeholder="请选择检验小组" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in testGroupList" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">实验类型</span>
                <el-select v-model="query.experimentalType" placeholder="请选择实验类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <el-input v-model="query.keyword" placeholder="姓名、门诊/住院号、登记号" class="w-[230px]" clearable>
                </el-input>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <!-- <el-button class="!ml-[0]" @click="handleExport">导出</el-button> -->
            </div>
        </div>

        <div class="flex-1 flex flex-col">
            <!-- <el-tabs v-model="activeTab" class="px-4 pt-2" @tab-change="handleTabChange">
                <el-tab-pane label="查询结果" name="Cxjg" />
                <el-tab-pane label="统计" name="Tj" />
            </el-tabs> -->

            <!-- 动态组件内容区 -->
            <div class="flex-1 overflow-hidden">
                <component :is="currentComponent" :query="query" :testGroupList="testGroupList"
                    ref="childComponentRef" />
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
import { jyzsz_getTableList, experiment_type_api } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"
import { onMounted } from "vue";

const activeTab = ref("Cxjg");

const componentMap = {
    Cxjg,
    // Tj
};

const currentComponent = computed(() => componentMap[activeTab.value]);

const { dicts } = useDicts([
    "visitType", //就诊类型
    "sample_type", // 样本类型
    "dept", //科室
]);

const emptyForm = {
    timeType: '1',
    checkDate: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    applyDeptCode: "",
    visitType: "",
    sampleType: "",
    testGroupId: "",
    experimentalType: "",
    keyword: "",
};
const query = reactive({ ...emptyForm });

const childComponentRef = ref(null);

const timeSelectList = [
    {
        name: "检验日期",
        value: "1"
    },
    {
        name: "申请日期",
        value: "2"
    },
]

const testGroupList = ref([])
const experimentalTypeList = ref([])

const getTestGroup = async () => {
    try {
        const res = await jyzsz_getTableList({
            keyword: '',
            currentPage: 1,
            pageIndex: 1,
            pageNum: 1,
            pageSize: 1000
        })
        if (res.code === 200) {
            testGroupList.value = res.data.records.filter(e => e.spcialtyTypeName === '微生物').map(e => {
                return {
                    name: e.tname,
                    value: e.id
                }
            })
            // 数据加载完成后触发子组件刷新
            if (childComponentRef.value && childComponentRef.value.refreshTable) {
                childComponentRef.value.refreshTable();
            }
        }
    } catch (error) {
        console.error("查询样本组失败:", error);
    }
}

const getExperimentalType = async () => {
    try {
        const res = await experiment_type_api()
        if (res.code === 200) {
            experimentalTypeList.value = res.data.experimentalType.map(e => {
                return {
                    name: e.value,
                    value: e.value
                }
            })
        }
    } catch (error) {
        console.error("查询样本组失败:", error);
    }
}

const handleSearch = () => {
    // 调用子组件的刷新方法
    if (childComponentRef.value && childComponentRef.value.refreshTable) {
        childComponentRef.value.refreshTable();
    }
}
const handleReset = () => {
    Object.assign(query, emptyForm);
    // 重置后也调用子组件的刷新方法
    if (childComponentRef.value && childComponentRef.value.refreshTable) {
        childComponentRef.value.refreshTable();
    }
}
const handleExport = () => {
    ElMessage.info('待完成')
}

onMounted(() => {
    getTestGroup()
    getExperimentalType()
})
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