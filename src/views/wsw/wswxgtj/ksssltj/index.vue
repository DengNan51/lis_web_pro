<template>
    <div class="w-full h-full flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <el-select v-model="query.timeType" placeholder="日期类型" class="w-[100px]" clearable>
                    <el-option v-for="(item, index) in timeSelectList" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>
                <el-date-picker v-model="query.date" type="daterange" range-separator="-" start-placeholder="开始日期"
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
                <searchSelectVal v-model="query.testGroupId" placeholder="请选择" clearable class="!w-[230px]"
                    :httpFn="jyzsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records"
                    pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    :filterFn="(e) => e.spcialtyTypeName === '微生物'"
                    style="width: 230px" />

                <span class="text-sm text-gray-600">实验类型</span>
                <el-select v-model="query.experimentalType" placeholder="请选择分管类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in experimentalTypeList" :key="index" :label="item.value"
                        :value="item.key" />
                </el-select>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
            </div>
        </div>

        <div class="flex-1 p-[12px]">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true"
                :get-list-api="getListApi" :is-loading="true" />
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs"

import { ref, reactive, nextTick, onMounted } from "vue";
import { useDicts } from "@/hooks/useDicts";
import { ElMessage } from "element-plus";
import { antibiotic_test_api, experiment_type_api, smear_result__export__export_api } from "@/api/server/wsw/wswxgtj";
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"
import { saveAs } from "file-saver";
import searchSelectVal from "@/components/searchSelectVal/index.vue";

const { dicts } = useDicts([
    "visitType", //就诊类型
    "sample_type", // 样本类型
    "dept", //科室
]);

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

const experimentalTypeList = ref([])

const emptyForm = {
    timeType: '1',
    date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    applyDeptCode: "",
    visitType: "",
    sampleType: "",
    testGroupId: "",
    experimentalType: ""
};
const query = reactive({ ...emptyForm });

const tableRef = ref(null);

// 表格列配置
const columns = [
    { prop: "applyDeptName", label: "申请科室", showOverflowTooltip: true },
    { prop: "testGroupName", label: "检验小组", showOverflowTooltip: true },
    { prop: "sampleType", label: "样本类型", showOverflowTooltip: true },
    { prop: "visitType", label: "就诊类型", showOverflowTooltip: true },
    { prop: "antibioticName", label: "抗生素名称", showOverflowTooltip: true },
    { prop: "antibioticCount", label: "抗生素数量", showOverflowTooltip: true },
    { prop: "micCount", label: "MIC", showOverflowTooltip: true },
    { prop: "kbCount", label: "K-B", showOverflowTooltip: true },
    { prop: "etestCount", label: "Etest", showOverflowTooltip: true },
    { prop: "dilutionCount", label: "稀释", showOverflowTooltip: true },
];

const getListApi = async (params) => {
    try {
        const { timeType, applyDeptCode, date, visitType, sampleType, testGroupId, experimentalType } = query;
        const [startTime, stopTime] = date || [];

        // 调用列表查询接口
        const res = await antibiotic_test_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 20,
            offset: 0,
            timeType,
            applyDeptCode,
            startTime: startTime || '',
            stopTime: stopTime || '',
            visitType,
            sampleType,
            testGroupId,
            experimentalType,
        });
        if (res.code === 200) {
            return {
                code: 200,
                data: {
                    records: res.data?.records || [],
                    total: res.data?.total || 0
                }
            };
        }
        return { code: 200, data: { records: [], total: 0 } };
    } catch (error) {
        console.error("查询抗生素试验数量统计失败:", error);
        return { code: 200, data: { records: [], total: 0 } };
    }
}

const getExperimentalType = async () => {
    try {
        const res = await experiment_type_api()
        if (res.code === 200) {
            experimentalTypeList.value = res.data.experimentalType.map(e => {
                return {
                    name: e.value,
                    value: e.value,
                    key: e.key
                }
            })
        }
    } catch (error) {
        console.error("查询样本组失败:", error);
    }
}

const handleSearch = () => {
    nextTick(() => {
        if (tableRef.value && tableRef.value.getList) {
            tableRef.value.getList();
        }
    });
}

const handleReset = () => {
    Object.assign(query, emptyForm);
    nextTick(() => {
        if (tableRef.value && tableRef.value.getList) {
            tableRef.value.getList();
        }
    });
}

const handleExport = async () => {
    try {
        const { timeType, applyDeptCode, date, visitType, sampleType, testGroupId, experimentalType } = query;
        const [startTime, stopTime] = date || [];

        // 获取当前分页参数
        const pagination = tableRef.value?.pagination || {};
        const pageNum = pagination.currentPage || 1;
        const pageSize = pagination.pageSize || 20;

        const res = await smear_result__export__export_api({
            pageNum,
            pageSize,
            offset: 0,
            timeType,
            applyDeptCode,
            startTime: startTime || "",
            stopTime: stopTime || "",
            visitType,
            sampleType,
            testGroupId,
            experimentalType
        });

        // 处理返回的blob数据
        if (res && res instanceof Blob) {
            saveAs(res, `抗生素试验数量统计_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
            ElMessage.success('导出成功');
        } else {
            ElMessage.error('导出失败：未获取到文件数据');
        }

    } catch (error) {
        console.error("抗生素试验数量统计导出失败:", error);
        ElMessage.error('导出失败');
    }
}

// 组件挂载时自动加载数据
onMounted(() => {
    getExperimentalType()

    if (tableRef.value && tableRef.value.getList) {
        tableRef.value.getList();
    }
})
</script>