<template>
    <div class="w-full h-full flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">报告时间</span>
                <el-date-picker v-model="query.date" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 350px;"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">检验组</span>
                <searchSelectVal v-model="query.testGroupId" placeholder="请选择" clearable class="!w-[350px]"
                    :httpFn="jyzsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records"
                    pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 350px" />

                <span class="text-sm text-gray-600">就诊类型</span>
                <el-select v-model="query.visitType" placeholder="请选择就诊类型" class="w-[350px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.applyDeptCode" placeholder="请选择申请科室" class="w-[350px]" clearable>
                    <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">项目名称</span>
                <el-input v-model="query.itemName" placeholder="请输入项目名称" class="w-[450px]" clearable @keyup.enter="handleSearch">
                </el-input>

                <el-checkbox label="仅看复查样本" v-model="query.isRecheck" />

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
            </div>
        </div>

        <div class="flex-1 flex flex-col p-[12px] overflow-hidden">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true"
                :indexType="false" :spanMethod="spanMethod" :get-list-api="getListApi" :is-loading="true" 
                :max-height="'100%'" />
        </div>
    </div>
</template>

<script setup>
import dayjs from "dayjs"
import ShowTable from "@/components/showTable/index.vue";

import { useDicts } from "@/hooks/useDicts";
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"
import { ElMessage } from "element-plus";
import { reactive, ref, nextTick, onMounted, computed } from "vue";
import { project_count_stat_api, constant_api, project_count_stat_export_api } from "@/api/server/tjfx"
import { saveAs } from "file-saver";
import searchSelectVal from "@/components/searchSelectVal/index.vue";

const { dicts } = useDicts([
    "visitType", //就诊类型
    'dept'
]);

const tableRef = ref(null);
const visitTypeColumns = ref({});
const applyDeptColumns = ref({});
const dynamicVisitTypeCodes = ref([]); // 实际返回的就诊类型code
const dynamicApplyDeptCodes = ref([]); // 实际返回的申请科室code

const emptyForm = {
    date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    applyDeptCode: '',
    testGroupId: '',
    itemName: '',
    isRecheck: false,
    visitType: ''
};
const query = reactive({ ...emptyForm });

// 动态生成表格列配置
const columns = computed(() => {
    const cols = [
        { prop: "testGroupName", label: "检验组", align: 'center' },
        { prop: "itemName", label: "项目名称", align: 'center' }
    ];

    // 就诊类型动态列
    if (dynamicVisitTypeCodes.value.length > 0) {
        cols.push({
            prop: "",
            label: "就诊类型",
            align: 'center',
            children: dynamicVisitTypeCodes.value.map(code => ({
                prop: `visitType_${code}`,
                label: visitTypeColumns.value[code] || code,
                align: 'center'
            }))
        });
    }

    // 申请科室动态列
    if (dynamicApplyDeptCodes.value.length > 0) {
        cols.push({
            prop: "",
            label: "申请科室",
            align: 'center',
            children: dynamicApplyDeptCodes.value.map(code => ({
                prop: `applyDept_${code}`,
                label: applyDeptColumns.value[code] || code,
                align: 'center'
            }))
        });
    }

    return cols;
});

const tableData = ref([]);

const spanMethod = ({ rowIndex, columnIndex }) => {
    if (columnIndex === 0 && tableData.value.length > 0) {
        // 如果是第一行，或者与上一行的 testGroupId 不同
        if (rowIndex === 0 || tableData.value[rowIndex].testGroupId !== tableData.value[rowIndex - 1].testGroupId) {
            // 计算相同 testGroupId 的连续行数
            let rowspan = 1;
            let nextIndex = rowIndex + 1;

            while (nextIndex < tableData.value.length &&
                tableData.value[nextIndex].testGroupId === tableData.value[rowIndex].testGroupId) {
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
        const { date, applyDeptCode, testGroupId, isRecheck, itemName, visitType } = query;
        const [startTime, stopTime] = date || [];

        // 调用列表查询接口
        const res = await project_count_stat_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 20,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            isRecheck: isRecheck ? 1 : '',
            applyDeptCode, testGroupId, itemName,
            visitType
        });
        if (res.code === 200) {
            const records = res.data || [];

            // 提取所有唯一的就诊类型code和申请科室code
            const visitTypeCodesSet = new Set();
            const applyDeptCodesSet = new Set();

            records.forEach(record => {
                // 从 visitTypeList 数组中提取 code
                if (Array.isArray(record.visitTypeList)) {
                    record.visitTypeList.forEach(item => {
                        if (item.code) visitTypeCodesSet.add(item.code);
                    });
                }

                // 从 deptList 数组中提取 code
                if (Array.isArray(record.deptList)) {
                    record.deptList.forEach(item => {
                        if (item.code) applyDeptCodesSet.add(item.code);
                    });
                }
            });

            // 更新动态列的code列表
            dynamicVisitTypeCodes.value = Array.from(visitTypeCodesSet);
            dynamicApplyDeptCodes.value = Array.from(applyDeptCodesSet);

            // 直接转换数据格式，保持原始顺序
            const transformedRecords = records.map(record => {
                const transformed = { ...record };

                // 先为所有就诊类型code初始化为0
                dynamicVisitTypeCodes.value.forEach(code => {
                    transformed[`visitType_${code}`] = 0;
                });

                // 将 visitTypeList 数组转换为对象属性
                if (Array.isArray(record.visitTypeList)) {
                    record.visitTypeList.forEach(item => {
                        transformed[`visitType_${item.code}`] = item.count;
                    });
                }

                // 先为所有申请科室code初始化为0
                dynamicApplyDeptCodes.value.forEach(code => {
                    transformed[`applyDept_${code}`] = 0;
                });

                // 将 deptList 数组转换为对象属性
                if (Array.isArray(record.deptList)) {
                    record.deptList.forEach(item => {
                        transformed[`applyDept_${item.code}`] = item.count;
                    });
                }

                return transformed;
            });

            tableData.value = transformedRecords;
            

            return {
                code: 200,
                data: {
                    records: transformedRecords,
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


const getConstant = async () => {
    const res = await constant_api()
    if (res.code === 200) {
        // 就诊类型列配置
        visitTypeColumns.value = res.data.visitTypeColumns || {}

        // 申请科室列配置
        applyDeptColumns.value = res.data.deptColumns || {}
    } else {
        ElMessage.error(res.message)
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
        const { date, applyDeptCode, testGroupId, isRecheck, itemName, visitType } = query;
        const [startTime, stopTime] = date || [];

        // 获取当前分页参数
        const pagination = tableRef.value?.pagination || {};
        const pageNum = pagination.currentPage || 1;
        const pageSize = pagination.pageSize || 20;

        const res = await project_count_stat_export_api({
            pageNum,
            pageSize,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            isRecheck: isRecheck ? 1 : '',
            applyDeptCode, 
            testGroupId, 
            itemName,
            visitType
        });

        // 处理返回的blob数据
        if (res && res instanceof Blob) {
            saveAs(res, `项目量统计_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
            ElMessage.success('导出成功');
        } else {
            ElMessage.error('导出失败：未获取到文件数据');
        }

    } catch (error) {
        console.error("项目量统计导出失败:", error);
        ElMessage.error('导出失败');
    }
}

// 组件挂载时自动加载数据
onMounted(async () => {
    await getConstant()

    if (tableRef.value && tableRef.value.getList) {
        tableRef.value.getList();
    }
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