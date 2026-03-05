<template>
    <div class="w-full h-full p-[12px]">
        <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true"
            :get-list-api="getListApi" :is-loading="true" />

    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import { ref } from "vue";
import { positive_sample_api } from "@/api/server/wsw/wswxgtj"
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"

const props = defineProps({
    query: {
        type: Object,
        default: () => ({})
    },
    experimentalTypeList: {
        type: Array,
        default: () => []
    }
})

const tableRef = ref(null);
const testGroupMap = ref({});

// 获取检验小组映射
const getTestGroupMap = async () => {
    try {
        const res = await jyzsz_getTableList({
            keyword: '',
            currentPage: 1,
            pageIndex: 1,
            pageNum: 1,
            pageSize: 1000
        })
        if (res.code === 200) {
            const map = {};
            res.data.records.forEach(item => {
                map[item.id] = item.tname;
            });
            testGroupMap.value = map;
        }
    } catch (error) {
        console.error("查询检验小组失败:", error);
    }
}

// 表格列配置
const columns = [
    { prop: "inspectionTime", label: "检验时间", minWidth: 150, showOverflowTooltip: true },
    { prop: "testGroup", label: "检验小组", minWidth: 100, showOverflowTooltip: true },
    { prop: "sampleNo", label: "样本号", width: 100, showOverflowTooltip: true },
    { prop: "barCode", label: "条码号", showOverflowTooltip: true },
    { prop: "patientId", label: "登记号", showOverflowTooltip: true },
    { prop: "patientName", label: "姓名", showOverflowTooltip: true },
    { prop: "patientSexName", label: "性别", showOverflowTooltip: true },
    { prop: "age", label: "年龄", showOverflowTooltip: true },
    { prop: "visitNo", label: "门诊号/住院号", minWidth: 120, showOverflowTooltip: true },
    { prop: "sampleType", label: "样本类型", showOverflowTooltip: true },
    { prop: "labApplyItem", label: "检验项目", showOverflowTooltip: true },
    { prop: "microbeName", label: "检出细菌", showOverflowTooltip: true },
    { prop: "antibioticName", label: "抗生素", showOverflowTooltip: true },
    { prop: "experimentType", label: "实验类型", showOverflowTooltip: true },
    { prop: "reportValue", label: "检验结果", showOverflowTooltip: true },
    { prop: "orderTime", label: "申请时间", showOverflowTooltip: true },
    { prop: "applyDeptName", label: "申请科室", showOverflowTooltip: true },
    { prop: "applyUserName", label: "申请医师", showOverflowTooltip: true },
    { prop: "applyCode", label: "申请单号", showOverflowTooltip: true },
    { prop: "phone", label: "科室联系电话", minWidth: 120, showOverflowTooltip: true },
    { prop: "diagnosis", label: "临床诊断", showOverflowTooltip: true },
];

const getListApi = async (params) => {
    try {
        const { timeType, applyDeptCode, checkDate, visitType, sampleType, testGroupId, experimentalType, keyword } = props.query;
        const [startTime, stopTime] = checkDate || [];

        // 确保映射数据已加载
        if (Object.keys(testGroupMap.value).length === 0) {
            await getTestGroupMap();
        }

        // 调用列表查询接口
        const res = await positive_sample_api({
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
            keyword,
        });
        if (res.code === 200) {
            return {
                code: 200,
                data: {
                    records: res.data?.records.map(e => {
                        return {
                            ...e,
                            testGroup: testGroupMap.value[e.testGroupId] || e.testGroup || '',
                            experimentType: props.experimentalTypeList.find(item => item.key === e.experimentType).value || ''
                        }
                    }) || [],
                    total: res.data?.total || 0
                }
            };
        }
        return { code: 200, data: { records: [], total: 0 } };
    } catch (error) {
        console.error("查询阳性样本列表失败:", error);
        return { code: 200, data: { records: [], total: 0 } };
    }
}

// 暴露刷新表格的方法给父组件调用
const refreshTable = () => {
    if (tableRef.value && tableRef.value.getList) {
        tableRef.value.getList();
    }
}

defineExpose({
    refreshTable
})
</script>