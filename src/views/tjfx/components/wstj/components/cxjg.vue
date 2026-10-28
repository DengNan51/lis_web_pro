<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">申请时间</span>
                <!-- 固定日期控件宽度，避免在 flex 布局中拉伸 -->
                <div class="w-[320px] flex-shrink-0">
                <el-date-picker v-model="query.date" class="!w-full" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />
                </div>

                <span class="text-sm text-gray-600">送检机构</span>
                <searchSelectVal v-model="query.patientOrgId" placeholder="请选择" clearable class="!w-[200px]"
                    :httpFn="getPrganizationPage" :sendData="{ status: 1 }" label="orgName" value="id" listName="records"
                    pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 230px" />

                <span class="text-sm text-gray-600">样本类型</span>
                <el-select v-model="query.sampleType" placeholder="请选择样本类型" class="w-[200px]" clearable>
                    <el-option v-for="(item, index) in dicts.sample_type" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <el-input v-model="query.keyword" placeholder="请输入条码号、项目名称、项目简码、姓名、登记号、就诊号" class="w-[450px]" clearable @keyup.enter="handleSearch">
                </el-input>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
            </div>
        </div>

        <div class="flex-1 mt-2">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true"
                :get-list-api="getListApi" :is-loading="true" />
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs"

import { useDicts } from "@/hooks/useDicts";
import { reactive, ref, nextTick, onMounted } from "vue";
import { outside_page_api, outside_page_export_api } from "@/api/server/tjfx"
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl"
import { saveAs } from "file-saver";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { ElMessage } from "element-plus";

// 表格列配置
const columns = [
    { prop: "signTime", label: "签收时间", showOverflowTooltip: true },
    { prop: "signUser", label: "签收人", showOverflowTooltip: true },
    { prop: "patientOrgName", label: "送检机构", showOverflowTooltip: true },
    { prop: "applyCode", label: "申请单号", showOverflowTooltip: true },
    { prop: "patientId", label: "登记号", showOverflowTooltip: true },
    { prop: "patientName", label: "姓名", showOverflowTooltip: true },
    { prop: "patientSexName", label: "性别", showOverflowTooltip: true },
    { prop: "age", label: "年龄", },
    { prop: "sampleType", label: "样本类型", showOverflowTooltip: true },
    { prop: "barCode", label: "条码号", showOverflowTooltip: true },
    { prop: "urgentFlag", label: "急", showOverflowTooltip: true },
    { prop: "itemName", label: "申请项目", showOverflowTooltip: true },
    { prop: "price", label: "价格", showOverflowTooltip: true },
    { prop: "statusName", label: "报告状态", showOverflowTooltip: true },
    { prop: "auditTime", label: "审核时间", showOverflowTooltip: true },
    { prop: "applyUserName", label: "开单医生", showOverflowTooltip: true },
    { prop: "applyTime", label: "开单时间", showOverflowTooltip: true },
    { prop: "sampleTime", label: "采样时间", showOverflowTooltip: true },
    { prop: "visitType", label: "就诊类型", showOverflowTooltip: true },
    { prop: "diagnosis", label: "诊断", showOverflowTooltip: true },
];

const { dicts } = useDicts([
    "sample_type", // 样本类型
]);

const tableRef = ref(null);

const emptyForm = {
    date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    patientOrgId: '',
    sampleType: '',
    keyword: ''
};
const query = reactive({ ...emptyForm });

const getListApi = async (params) => {
    try {
        const { date, patientOrgId, sampleType, keyword } = query;
        const [startTime, stopTime] = date || [];

        // 调用列表查询接口
        const res = await outside_page_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 20,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            patientOrgId, sampleType, keyword
        });
        if (res.code === 200) {
            return {
                code: 200,
                data: {
                    records: res.data?.records.map(e => {
                        return {
                            ...e,
                            urgentFlag: e.urgentFlag ? '急' : ''
                        }
                    }) || [],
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
        const { date, patientOrgId, sampleType, keyword } = query;
        const [startTime, stopTime] = date || [];

        // 获取当前分页参数
        const pagination = tableRef.value?.pagination || {};
        const pageNum = pagination.currentPage || 1;
        const pageSize = pagination.pageSize || 20;

        const res = await outside_page_export_api({
            pageNum,
            pageSize,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            patientOrgId, 
            sampleType, 
            keyword
        });

        // 处理返回的blob数据
        if (res && res instanceof Blob) {
            saveAs(res, `外送列表_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
            ElMessage.success('导出成功');
        } else {
            ElMessage.error('导出失败：未获取到文件数据');
        }

    } catch (error) {
        console.error("外送列表导出失败:", error);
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
