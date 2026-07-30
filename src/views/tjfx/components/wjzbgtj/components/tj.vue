<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">报告时间</span>
                <el-date-picker v-model="query.date" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 260px;"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">送检机构</span>
                <searchSelectVal v-model="query.patientOrgId" placeholder="请选择" clearable class="!w-[230px]"
                    :httpFn="getPrganizationPage" :sendData="{ status: 1 }" label="orgName" value="id"
                    listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 230px" />

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.applyDeptCode" placeholder="请选择申请科室" class="w-[200px]" clearable>
                    <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">检验组</span>
                <searchSelectVal v-model="query.groupId" placeholder="请选择" clearable class="!w-[230px]"
                    :httpFn="jyzsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records"
                    pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 230px" />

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
import { reactive, ref, nextTick, onMounted } from "vue";
import { critical_stat_api, critical_stat_export_api } from "@/api/server/tjfx"
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl"
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"
import { saveAs } from "file-saver";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { ElMessage } from "element-plus";


// 表格列配置
const columns = [
    { prop: "patientOrgName", label: "送检机构", align: 'center' },
    { prop: "applyDeptName", label: "申请科室", align: 'center' },
    { prop: "criticalCount", label: "危急值报告数量", align: 'center' },
    { prop: "sentCount", label: "已通知危急值报告数量", align: 'center' },
    { prop: "telephoneCount", label: "电话通知危急值报告数量", align: 'center' },
    { prop: "depRate", label: "危急值报告科室占比", align: 'center' },
    { prop: "orgRate", label: "危急值报告全院占比", align: 'center' },
];

const { dicts } = useDicts([
    "visitType", //就诊类型
    "dept", //科室
    "sample_type", // 样本类型
]);

const tableRef = ref(null);
const tableData = ref([]);

const emptyForm = {
    date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    patientOrgId: '',
    applyDeptCode: '',
    groupId: '',
};
const query = reactive({ ...emptyForm });

// 合并单元格方法
const spanMethod = ({ rowIndex, columnIndex }) => {
    const currentData = tableData.value || [];
    
    // 第0列：送检机构 - 按 patientOrgId 合并
    if (columnIndex === 0) {
        if (rowIndex === 0 || currentData[rowIndex].patientOrgId !== currentData[rowIndex - 1].patientOrgId) {
            let rowspan = 1;
            let nextIndex = rowIndex + 1;
            while (nextIndex < currentData.length &&
                currentData[nextIndex].patientOrgId === currentData[rowIndex].patientOrgId) {
                rowspan++;
                nextIndex++;
            }
            return { rowspan, colspan: 1 };
        } else {
            return { rowspan: 0, colspan: 0 };
        }
    }
};

const getListApi = async (params) => {
    try {
        const { date, patientOrgId, applyDeptCode, groupId, } = query;
        const [startTime, stopTime] = date || [];

        // 调用列表查询接口
        const res = await critical_stat_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 999,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            patientOrgId, applyDeptCode, groupId,
        });
        if (res.code === 200) {
            const telephoneCountMap = {
                0: '未通知',
                1: '通知成功',
                2: '通知失败',
            }

            const records = res.data.map(e => {
                return {
                    ...e,
                    urgentFlag: e.urgentFlag ? '急' : '',
                    depRate: e.depRate ? `${e.depRate}%` : '',
                    orgRate: e.orgRate ? `${e.orgRate}%` : '',
                    // telephoneCount: telephoneCountMap[e.telephoneCount]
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
        const { date, patientOrgId, applyDeptCode, groupId } = query;
        const [startTime, stopTime] = date || [];

        // 获取当前分页参数
        const pagination = tableRef.value?.pagination || {};
        const pageNum = pagination.currentPage || 1;
        const pageSize = pagination.pageSize || 999;

        const res = await critical_stat_export_api({
            pageNum,
            pageSize,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            patientOrgId, 
            applyDeptCode, 
            groupId
        });

        // 处理返回的blob数据
        if (res && res instanceof Blob) {
            saveAs(res, `危急值报告统计_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
            ElMessage.success('导出成功');
        } else {
            ElMessage.error('导出失败：未获取到文件数据');
        }

    } catch (error) {
        console.error("危急值报告统计导出失败:", error);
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
