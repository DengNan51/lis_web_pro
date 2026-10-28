<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <!-- 查询框可收缩，筛选项空间不足时保留换行 -->
            <div class="flex items-center gap-[12px] flex-wrap w-full">
                <span class="text-sm text-gray-600">申请时间</span>
                <!-- 固定日期控件宽度，避免在 flex 布局中拉伸 -->
                <div class="w-[320px] flex-shrink-0">
                <el-date-picker v-model="query.date" class="!w-full" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />
                </div>

                <span class="text-sm text-gray-600">送检机构</span>
                <searchSelectVal v-model="query.patientOrgId" placeholder="请选择" clearable class="!w-[150px] flex-shrink-0"
                    :httpFn="getPrganizationPage" :sendData="{ status: 1 }" label="orgName" value="id"
                    listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 150px" />

                <span class="text-sm text-gray-600">科室</span>
                <SelectPinyin v-model="query.receiveOrg" :options="dicts.dept" labelKey="name" valueKey="value" placeholder="请选择科室" class="!w-[150px] flex-shrink-0" clearable />

                <span class="text-sm text-gray-600">样本类型</span>
                <el-select v-model="query.sampleType" placeholder="请选择样本类型" class="!w-[150px] flex-shrink-0" clearable>
                    <el-option v-for="(item, index) in dicts.sample_type" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <!-- 模糊查询条件同时用于统计和导出 -->
                <el-input v-model="keyword" placeholder="请输入条码号、项目名称、项目简码、姓名、登记号、就诊号" class="flex-1 min-w-[200px] max-w-[450px]" clearable @keyup.enter="handleSearch" />

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
            </div>
        </div>

        <div class="flex-1 mt-2">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="false"
                :indexType="false" :get-list-api="getListApi" :is-loading="true" :spanMethod="spanMethod"
                :header-cell-style="headerCellStyle" />
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs"

import { useDicts } from "@/hooks/useDicts";
import { ElMessage } from "element-plus";
import { reactive, ref, nextTick, onMounted, computed } from "vue";
import { outside_stat_api, constant_api, outside_stat_export_api } from "@/api/server/tjfx"
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl"
import { saveAs } from "file-saver";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import SelectPinyin from "@/components/selectPinyin/selectPinyin.vue";

const { dicts } = useDicts([
    "dept", //科室/机构
    "sample_type", // 样本类型
]);

const tableRef = ref(null);
const sampleTypeColumns = ref({});
const dynamicSampleTypeCodes = ref([]); // 实际返回的样本类型code

// 动态生成表格列配置
const columns = computed(() => {
    const cols = [
        { prop: "orgType", label: "机构名称", align: 'center' },
        { prop: "patientOrgName", label: "", align: 'center' }
    ];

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

    cols.push({ prop: "total", label: "总计", align: 'center' });

    return cols;
});

const emptyForm = {
    date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    patientOrgId: '',
    receiveOrg: '',
    sampleType: '',
};
const query = reactive({ ...emptyForm });
const keyword = ref('');

const getListApi = async (params) => {
    try {
        const { date, patientOrgId, receiveOrg, sampleType } = query;
        const [startTime, stopTime] = date || [];

        // 调用列表查询接口
        const res = await outside_stat_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 999,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            patientOrgId,
            receiveOrg,
            sampleType,
            keyword: keyword.value,
        });

        if (res.code === 200) {
            const records = res.data || [];

            // 提取所有唯一的样本类型code
            const sampleTypeCodesSet = new Set();

            records.forEach(record => {
                // 从 sampleTypeCount 数组中提取 code
                if (Array.isArray(record.sampleTypeCount)) {
                    record.sampleTypeCount.forEach(item => {
                        if (item.code) sampleTypeCodesSet.add(item.code);
                    });
                }
            });

            // 更新动态列的code列表
            dynamicSampleTypeCodes.value = Array.from(sampleTypeCodesSet);

            // 转换数据格式，将数组数据映射到对应的prop
            const transformedRecords = records.map(record => {
                const transformed = { ...record };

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

                return { ...transformed, orgType: '接收样本' };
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
        // 样本类型列配置
        sampleTypeColumns.value = res.data.sampleTypeColumns || {}
    } else {
        ElMessage.error(res.message)
    }
}

// 合并单元格方法 - 根据 orgType 合并第一列
const spanMethod = ({ row, column, rowIndex, columnIndex }) => {
    if (columnIndex === 0) {
        const currentData = tableRef.value?.tableData || [];

        // 如果是第一行，或者与上一行的 orgType 不同
        if (rowIndex === 0 || currentData[rowIndex].orgType !== currentData[rowIndex - 1].orgType) {
            // 计算相同 orgType 的连续行数
            let rowspan = 1;
            let nextIndex = rowIndex + 1;

            while (nextIndex < currentData.length &&
                currentData[nextIndex].orgType === currentData[rowIndex].orgType) {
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

// 表头单元格样式
const headerCellStyle = ({ row, column, rowIndex, columnIndex }) => {
    // 只在第一行表头处理合并逻辑
    if (rowIndex === 0) {
        // 隐藏第1列
        if (columnIndex === 1) {
            return { display: "none" };
        }

        // 让第0列占据两列的位置
        if (columnIndex === 0) {
            nextTick(() => {
                // 通过设置原生的colspan属性，让第0列占据2个单元格
                const cell = document.querySelector(`.${column.id}`);
                if (cell) {
                    cell.setAttribute("colspan", "2");
                }
            });
        }
    }

    return {
        textAlign: 'center',
        backgroundColor: "white"
    };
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
    keyword.value = '';
    nextTick(() => {
        if (tableRef.value && tableRef.value.getList) {
            tableRef.value.getList();
        }
    });
}

const handleExport = async () => {
    try {
        const { date, patientOrgId, receiveOrg, sampleType } = query;
        const [startTime, stopTime] = date || [];

        // 获取当前分页参数
        const pagination = tableRef.value?.pagination || {};
        const pageNum = pagination.currentPage || 1;
        const pageSize = pagination.pageSize || 999;

        const res = await outside_stat_export_api({
            pageNum,
            pageSize,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            patientOrgId,
            receiveOrg,
            sampleType,
            keyword: keyword.value
        });

        // 处理返回的blob数据
        if (res && res instanceof Blob) {
            saveAs(res, `外送统计_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
            ElMessage.success('导出成功');
        } else {
            ElMessage.error('导出失败：未获取到文件数据');
        }

    } catch (error) {
        console.error("外送统计导出失败:", error);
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
