<template>
    <div class="w-full h-full p-[12px]">
        <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true"
            :get-list-api="getListApi" />

    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import { ref, onMounted } from "vue";
import { positive_sample_api } from "@/api/server/wsw/wswxgtj"

const props = defineProps({
    query: {
        type: Object,
        default: () => ({})
    }
})

const tableRef = ref(null);

// 表格列配置
const columns = [
    { prop: "checkDate", label: "检验时间", minWidth: 120, showOverflowTooltip: true },
    { prop: "sampleGroup", label: "检验小组", minWidth: 100, showOverflowTooltip: true },
    { prop: "sampleNo", label: "样本号", width: 100, showOverflowTooltip: true },
    { prop: "barCode", label: "条码号", showOverflowTooltip: true },
    { prop: "visitNo", label: "登记号", showOverflowTooltip: true },
    { prop: "patientName", label: "姓名", showOverflowTooltip: true },
    { prop: "patientSex", label: "性别", },
    { prop: "age", label: "年龄", },
    { prop: "outHospitalNo", label: "门诊号/住院号", minWidth: 120, showOverflowTooltip: true },
    { prop: "sampleGroupName", label: "分管类型", showOverflowTooltip: true },
    { prop: "sampleTypeName", label: "样本类型", showOverflowTooltip: true },
    { prop: "itemName", label: "检验项目", showOverflowTooltip: true },
    { prop: "status", label: "检出细菌", showOverflowTooltip: true },
    { prop: "status", label: "抗生素", showOverflowTooltip: true },
    { prop: "experimentType", label: "实验类型", showOverflowTooltip: true },
    { prop: "itemResult", label: "检验结果", showOverflowTooltip: true },
    { prop: "applyTime", label: "申请时间", showOverflowTooltip: true },
    { prop: "applyDeptName", label: "申请科室", showOverflowTooltip: true },
    { prop: "applyUserName", label: "申请医师", showOverflowTooltip: true },
    { prop: "applyCode", label: "申请单号", showOverflowTooltip: true },
    { prop: "phone", label: "科室联系电话", minWidth: 120, showOverflowTooltip: true },
    { prop: "diagnosis", label: "临床诊断", showOverflowTooltip: true },
];

const getListApi = async (params) => {
    try {
        // 调用列表查询接口
        const res = await positive_sample_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 20,
            offset: 0,
            // ...props.query
        });
        if (res.code === 200) {
            return {
                code: 200,
                data: {
                    records: res.data?.records.map(e => {
                        return {
                            ...e,
                            urgentFlag: e.urgentFlag ? '是' : '否'
                        }
                    }) || [],
                    total: res.data?.total || 0
                }
            };
        }
        return { code: 200, data: { records: [], total: 0 } };
    } catch (error) {
        console.error("查询冰箱列表失败:", error);
        return { code: 200, data: { records: [], total: 0 } };
    }
}

// 暴露刷新表格的方法给父组件调用
const refreshTable = () => {
    if (tableRef.value && tableRef.value.getList) {
        tableRef.value.getList();
    }
}

// 组件挂载时自动加载数据
onMounted(() => {
    refreshTable();
})

defineExpose({
    refreshTable
})
</script>