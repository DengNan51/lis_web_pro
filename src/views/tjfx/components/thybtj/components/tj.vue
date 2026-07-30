<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">退回时间</span>
                <el-date-picker v-model="query.date" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 260px;"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">退回类型</span>
                <el-select v-model="query.returnType" placeholder="请选择退回类型" class="w-[200px]" clearable>
                    <el-option v-for="(item, index) in dicts.reject_type" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">送检机构</span>
                <searchSelectVal v-model="query.patientOrgId" placeholder="请选择" clearable class="!w-[230px]"
                    :httpFn="getPrganizationPage" :sendData="{ status: 1 }" label="orgName" value="id"
                    listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 230px" />

                <span class="text-sm text-gray-600">分管类型</span>
                <searchSelectVal v-model="query.sampleGroupId" placeholder="请选择" clearable class="!w-[230px]"
                    :httpFn="cygwh_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records"
                    pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 230px" />

                <span class="text-sm text-gray-600">样本类型</span>
                <el-select v-model="query.sampleType" placeholder="请选择样本类型" class="w-[200px]" clearable>
                    <el-option v-for="(item, index) in dicts.sample_type" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">申请科室</span>
                <SelectPinyin v-model="query.applyDeptCode" :options="dicts.dept" labelKey="name" valueKey="value" placeholder="请选择申请科室" class="w-[200px]" clearable />

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
            </div>
        </div>

        <div class="flex-1 mt-2">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="false"
                :indexType="false" :get-list-api="getListApi" :is-loading="true" :spanMethod="spanMethod" />
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs"

import { useDicts } from "@/hooks/useDicts";
import { ElMessage } from "element-plus";
import { reactive, ref, nextTick, onMounted, computed } from "vue";
import { return_stat_api, constant_api, return_stat_export_api } from "@/api/server/tjfx"
import { cygwh_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl"
import { saveAs } from "file-saver";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import SelectPinyin from "@/components/selectPinyin/selectPinyin.vue";

const { dicts } = useDicts([
    "dept", //科室/机构
    "sample_type", // 样本类型
    "reject_type", // 退回类型
]);

const tableRef = ref(null);
const sampleGroupColumns = ref({});
const sampleTypeColumns = ref({});
const dynamicSampleGroupCodes = ref([]); // 实际返回的分管类型code
const dynamicSampleTypeCodes = ref([]); // 实际返回的样本类型code

// 动态生成表格列配置
const columns = computed(() => {
    const cols = [
        { prop: "patientOrgName", label: "送检机构", align: 'center' },
        { prop: "applyDeptName", label: "申请科室", align: 'center' },
        { prop: "total", label: "样本总数", align: 'center' },
        { prop: "returnRete", label: "拒收率", align: 'center' },
        { prop: "returnReason", label: "退回原因", align: 'center' }
    ];

    // 分管类型动态列
    if (dynamicSampleGroupCodes.value.length > 0) {
        cols.push({
            prop: "",
            label: "分管类型",
            align: 'center',
            children: dynamicSampleGroupCodes.value.map(code => ({
                prop: `sampleGroup_${code}`,
                label: sampleGroupColumns.value[code] || code,
                align: 'center'
            }))
        });
    }

    cols.push({ prop: "sampleGroupTotal", label: "总计", align: 'center' });

    // 样本类型动态列
    if (dynamicSampleTypeCodes.value.length > 0) {
        cols.push({
            prop: "",
            label: "样本类型",
            align: 'center',
            children: dynamicSampleTypeCodes.value.map(code => ({
                prop: `sampleType_${code}`,
                label: sampleTypeColumns.value[code] || code,
                align: 'center'
            }))
        });
    }

    return cols;
});

const emptyForm = {
    date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    returnType: '',
    patientOrgId: '',
    sampleGroupId: '',
    sampleType: '',
    applyDeptCode: '',
};
const query = reactive({ ...emptyForm });

const getListApi = async (params) => {
    try {
        const { date, returnType, patientOrgId, sampleGroupId, sampleType, applyDeptCode } = query;
        const [startTime, stopTime] = date || [];

        // 调用列表查询接口
        const res = await return_stat_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 999,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            returnType,
            patientOrgId,
            sampleGroupId,
            sampleType,
            applyDeptCode,
        });

        if (res.code === 200) {
            const records = res.data || [];

            // 提取所有唯一的分管类型code和样本类型code
            const sampleGroupCodesSet = new Set();
            const sampleTypeCodesSet = new Set();

            records.forEach(record => {
                // 从 sampleGroupCount 数组中提取 code
                if (Array.isArray(record.sampleGroupCount)) {
                    record.sampleGroupCount.forEach(item => {
                        if (item.code) sampleGroupCodesSet.add(item.code);
                    });
                }

                // 从 sampleTypeCount 数组中提取 code
                if (Array.isArray(record.sampleTypeCount)) {
                    record.sampleTypeCount.forEach(item => {
                        if (item.code) sampleTypeCodesSet.add(item.code);
                    });
                }
            });

            // 更新动态列的code列表
            dynamicSampleGroupCodes.value = Array.from(sampleGroupCodesSet);
            dynamicSampleTypeCodes.value = Array.from(sampleTypeCodesSet);

            // 按 patientOrgId 分组
            const groupedByOrgId = {};
            records.forEach(record => {
                const orgId = record.patientOrgId;
                if (!groupedByOrgId[orgId]) {
                    groupedByOrgId[orgId] = [];
                }
                groupedByOrgId[orgId].push(record);
            });

            // 转换为二维数组，每个机构是一个数组
            const orgGroupedArray = Object.values(groupedByOrgId);

            // 在每个机构内部再按 applyDeptCode 分组，然后展开
            const transformedRecords = orgGroupedArray.flatMap(orgRecords => {
                // 对当前机构的数据按 applyDeptCode 分组
                const groupedByDept = {};
                orgRecords.forEach(record => {
                    const deptCode = record.applyDeptCode;
                    if (!groupedByDept[deptCode]) {
                        groupedByDept[deptCode] = [];
                    }
                    groupedByDept[deptCode].push(record);
                });

                // 转换为二维数组，每个科室是一个数组
                const deptGroupedArray = Object.values(groupedByDept);

                // 展开科室分组，并转换数据格式
                return deptGroupedArray.flatMap(deptRecords => {
                    return deptRecords.map(record => {
                        const transformed = { ...record };

                        // 先为所有分管类型code初始化为0
                        dynamicSampleGroupCodes.value.forEach(code => {
                            transformed[`sampleGroup_${code}`] = 0;
                        });

                        // 将 sampleGroupCount 数组转换为对象属性
                        if (Array.isArray(record.sampleGroupCount)) {
                            record.sampleGroupCount.forEach(item => {
                                transformed[`sampleGroup_${item.code}`] = item.count;
                            });
                        }

                        // 先为所有样本类型code初始化为0
                        dynamicSampleTypeCodes.value.forEach(code => {
                            transformed[`sampleType_${code}`] = 0;
                        });

                        // 将 sampleTypeCount 数组转换为对象属性
                        if (Array.isArray(record.sampleTypeCount)) {
                            record.sampleTypeCount.forEach(item => {
                                transformed[`sampleType_${item.code}`] = item.count;
                            });
                        }

                        return { ...transformed, returnRete: `${record.returnRete}%` };
                    });
                });
            });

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
        // 分管类型列配置
        sampleGroupColumns.value = res.data.sampleGroupColumns || {}

        // 样本类型列配置
        sampleTypeColumns.value = res.data.sampleTypeColumns || {}
    } else {
        ElMessage.error(res.message)
    }
}

// 合并单元格方法
const spanMethod = ({ rowIndex, columnIndex }) => {
    const currentData = tableRef.value?.tableData || [];
    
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
    
    // 第1列：申请科室 - 按 patientOrgId + applyDeptCode 合并
    if (columnIndex === 1) {
        const currentRow = currentData[rowIndex];
        const prevRow = currentData[rowIndex - 1];
        
        if (rowIndex === 0 || 
            currentRow.patientOrgId !== prevRow.patientOrgId ||
            currentRow.applyDeptCode !== prevRow.applyDeptCode) {
            let rowspan = 1;
            let nextIndex = rowIndex + 1;
            while (nextIndex < currentData.length &&
                currentData[nextIndex].patientOrgId === currentRow.patientOrgId &&
                currentData[nextIndex].applyDeptCode === currentRow.applyDeptCode) {
                rowspan++;
                nextIndex++;
            }
            return { rowspan, colspan: 1 };
        } else {
            return { rowspan: 0, colspan: 0 };
        }
    }
    
    // 第2、3列：样本总数、拒收率 - 按 patientOrgId + applyDeptCode 合并
    if (columnIndex === 2 || columnIndex === 3) {
        const currentRow = currentData[rowIndex];
        const prevRow = currentData[rowIndex - 1];
        
        if (rowIndex === 0 || 
            currentRow.patientOrgId !== prevRow.patientOrgId ||
            currentRow.applyDeptCode !== prevRow.applyDeptCode) {
            let rowspan = 1;
            let nextIndex = rowIndex + 1;
            while (nextIndex < currentData.length &&
                currentData[nextIndex].patientOrgId === currentRow.patientOrgId &&
                currentData[nextIndex].applyDeptCode === currentRow.applyDeptCode) {
                rowspan++;
                nextIndex++;
            }
            return { rowspan, colspan: 1 };
        } else {
            return { rowspan: 0, colspan: 0 };
        }
    }
};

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
        const { date, returnType, patientOrgId, sampleGroupId, sampleType, applyDeptCode } = query;
        const [startTime, stopTime] = date || [];

        // 获取当前分页参数
        const pagination = tableRef.value?.pagination || {};
        const pageNum = pagination.currentPage || 1;
        const pageSize = pagination.pageSize || 999;

        const res = await return_stat_export_api({
            pageNum,
            pageSize,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            returnType,
            patientOrgId,
            sampleGroupId,
            sampleType,
            applyDeptCode
        });

        // 处理返回的blob数据
        if (res && res instanceof Blob) {
            saveAs(res, `退回样本统计_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
            ElMessage.success('导出成功');
        } else {
            ElMessage.error('导出失败：未获取到文件数据');
        }

    } catch (error) {
        console.error("退回样本统计导出失败:", error);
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
