<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">报告时间</span>
                <el-date-picker v-model="query.date" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">送检机构</span>
                <searchSelectVal v-model="query.patientOrgId" placeholder="请选择" clearable class="!w-[200px]"
                    :httpFn="getPrganizationPage" :sendData="{ status: 1 }" label="orgName" value="id"
                    listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 230px" />

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.applyDeptCode" placeholder="请选择申请科室" class="w-[200px]" clearable>
                    <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">检验组</span>
                <searchSelectVal v-model="query.testGroupId" placeholder="请选择" clearable class="!w-[200px]"
                    :httpFn="jyzsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records"
                    pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 230px" />

                <el-input v-model="query.keyword" placeholder="请输入项目名称/简称" class="w-[180px]" clearable @keyup.enter="handleSearch">
                </el-input>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
            </div>
        </div>

        <div class="flex-1 mt-2">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="false"
                :indexType="false" :spanMethod="spanMethod" :get-list-api="getListApi" :is-loading="true" />
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs"

import { useDicts } from "@/hooks/useDicts";
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"
import { ElMessage } from "element-plus";
import { reactive, ref, nextTick, onMounted } from "vue";
import { project_result_stat_api, constant_api, project_result_stat_export_api } from "@/api/server/tjfx"
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl"
import { saveAs } from "file-saver";
import searchSelectVal from "@/components/searchSelectVal/index.vue";


// 表格列配置
const columns = [
    { prop: "patientOrgName", label: "送检单位", align: 'center' },
    { prop: "applyDeptName", label: "申请科室", align: 'center' },
    { prop: "itemShortName", label: "简称", align: 'center' },
    { prop: "itemName", label: "检测项目", align: 'center' },
    { prop: "total", label: "总数量", align: 'center' },
    {
        prop: "", label: "正常", align: 'center',
        children: [
            { prop: "normalCount", label: "正常数量", align: 'center' },
            { prop: "normalRate", label: "正常占比", align: 'center' },
        ]
    },
    {
        prop: "", label: "总异常", align: 'center',
        children: [
            { prop: "abnormalTotalRate", label: "异常占比", align: 'center' },
            { prop: "abnormalTotalCount", label: "异常数量", align: 'center' },
        ]
    },
    {
        prop: "", label: "异常", align: 'center',
        children: [
            {
                prop: "", label: "异常总数", align: 'center',
                children: [
                    { prop: "abnormalCount", label: "异常数量", align: 'center' },
                    { prop: "abnormalRate", label: "异常占比", align: 'center' },
                ]
            },
            {
                prop: "", label: "异常高/低值", align: 'center',
                children: [
                    { prop: "abnormalLowCount", label: "异常低值", align: 'center' },
                    { prop: "abnormalLowRate", label: "低值占比", align: 'center' },
                    { prop: "abnormalHighCount", label: "异常高值", align: 'center' },
                    { prop: "abnormalHighRate", label: "高值占比", align: 'center' },
                ]
            },
        ]
    },
    {
        prop: "", label: "警告", align: 'center',
        children: [
            {
                prop: "", label: "警告总数", align: 'center',
                children: [
                    { prop: "warningCount", label: "警告数量", align: 'center' },
                    { prop: "warningRate", label: "警告占比", align: 'center' },
                ]
            },
            {
                prop: "", label: "警告高/低值", align: 'center',
                children: [
                    { prop: "warningLowCount", label: "警告低值", align: 'center' },
                    { prop: "warningLowRate", label: "低值占比", align: 'center' },
                    { prop: "warningHighCount", label: "警告高值", align: 'center' },
                    { prop: "warningHighRate", label: "高值占比", align: 'center' },
                ]
            },
        ]
    },
    {
        prop: "", label: "危急", align: 'center',
        children: [
            {
                prop: "", label: "危急总数", align: 'center',
                children: [
                    { prop: "criticalCount", label: "危急数量", align: 'center' },
                    { prop: "criticalRate", label: "危急占比", align: 'center' },
                ]
            },
            {
                prop: "", label: "危急高/低值", align: 'center',
                children: [
                    { prop: "criticalLowCount", label: "危急低值", align: 'center' },
                    { prop: "criticalLowRate", label: "低值占比", align: 'center' },
                    { prop: "criticalHighCount", label: "危急高值", align: 'center' },
                    { prop: "criticalHighRate", label: "高值占比", align: 'center' },
                ]
            },
        ]
    },
];

const { dicts } = useDicts([
    "dept" //科室
]);

const tableRef = ref(null);

const emptyForm = {
    date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    patientOrgId: '',
    applyDeptCode: '',
    testGroupId: '',
    keyword: '',
};
const query = reactive({ ...emptyForm });

const tableData = ref([]);

const spanMethod = ({ row, column, rowIndex, columnIndex }) => {
    if (columnIndex === 0 && tableData.value.length > 0) {
        // 如果是第一行，或者与上一行的 tnameType 不同
        if (rowIndex === 0 || tableData.value[rowIndex].tnameType !== tableData.value[rowIndex - 1].tnameType) {
            // 计算相同 tnameType 的连续行数
            let rowspan = 1;
            let nextIndex = rowIndex + 1;

            while (nextIndex < tableData.value.length &&
                tableData.value[nextIndex].tnameType === tableData.value[rowIndex].tnameType) {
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

const getListApi = async (params) => {
    try {
        const { date, patientOrgId, applyDeptCode, testGroupId, keyword } = query;
        const [startTime, stopTime] = date || [];

        // 调用列表查询接口
        const res = await project_result_stat_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 999,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            patientOrgId, applyDeptCode, keyword, testGroupId,
        });
        if (res.code === 200) {
            const records = res.data.map(e => {
                return {
                    ...e,
                    urgentFlag: e.urgentFlag ? '急' : '',
                    normalRate: `${e.normalRate}%`,
                    abnormalTotalRate: handleData(e.abnormalTotalRate),

                    abnormalRate: handleData(e.abnormalRate),
                    abnormalLowRate: handleData(e.abnormalLowRate),
                    abnormalHighRate: handleData(e.abnormalHighRate),

                    warningRate: handleData(e.warningRate),
                    warningLowRate: handleData(e.warningLowRate),
                    warningHighRate: handleData(e.warningHighRate),

                    criticalRate: handleData(e.criticalRate),
                    criticalLowRate: handleData(e.criticalLowRate),
                    criticalHighRate: handleData(e.criticalHighRate),
                }
            }) || [];

            tableData.value = records;

            return {
                code: 200,
                data: {
                    records,
                    total: res.data?.total || 0
                }
            };
        }
        return { code: 200, data: { records: [], total: 0 } };
    } catch (error) {
        console.error("查询失败:", error);
        return { code: 200, data: { records: [], total: 0 } };
    }
}

const handleData = (text) => {
    return `${text}%`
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
        const { date, patientOrgId, applyDeptCode, testGroupId, keyword } = query;
        const [startTime, stopTime] = date || [];

        // 获取当前分页参数
        const pagination = tableRef.value?.pagination || {};
        const pageNum = pagination.currentPage || 1;
        const pageSize = pagination.pageSize || 999;

        const res = await project_result_stat_export_api({
            pageNum,
            pageSize,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            patientOrgId, 
            applyDeptCode, 
            keyword, 
            testGroupId
        });

        // 处理返回的blob数据
        if (res && res instanceof Blob) {
            saveAs(res, `项目结果统计_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
            ElMessage.success('导出成功');
        } else {
            ElMessage.error('导出失败：未获取到文件数据');
        }

    } catch (error) {
        console.error("项目结果统计导出失败:", error);
        ElMessage.error('导出失败');
    }
}

// 组件挂载时自动加载数据
onMounted(() => {
    if (tableRef.value && tableRef.value.getList) {
        tableRef.value.getList();
    }
})
</script>
