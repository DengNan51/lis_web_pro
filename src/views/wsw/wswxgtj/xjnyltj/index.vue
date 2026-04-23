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
                    <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name"
                        :value="item.code" />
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

                <span class="text-sm text-gray-600">检验项目</span>
                <searchSelectVal v-model="query.labApplyItem" placeholder="请选择" clearable class="!w-[230px]"
                    :httpFn="xmsz_getTableList" :sendData="{ status: 1, specialtyCode: 3 }" label="tname" value="id" listName="records"
                    pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]" style="width: 230px"
                    @change="labApplyItemChange" />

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
import { bacteria_resistance_api, bacteria_resistance__export_api } from "@/api/server/wsw/wswxgtj";
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"
import { xmsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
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

const emptyForm = {
    timeType: '1',
    date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    applyDeptCode: "",
    visitType: "",
    sampleType: "",
    testGroupId: "",
    labApplyItem: ''
};
const query = reactive({ ...emptyForm });

const tableRef = ref(null);

// 表格列配置
const columns = [
    { prop: "applyDeptName", label: "申请科室", showOverflowTooltip: true },
    { prop: "testGroupName", label: "检验小组", showOverflowTooltip: true },
    { prop: "sampleType", label: "样本类型", showOverflowTooltip: true },
    { prop: "visitType", label: "就诊类型", showOverflowTooltip: true },
    { prop: "microbeName", label: "细菌名称", showOverflowTooltip: true },
    { prop: "microbeCount", label: "细菌数量", showOverflowTooltip: true },
    { prop: "antibioticName", label: "抗生素", },
    { prop: "rcount", label: "耐药菌数", },
    { prop: "rRate", label: "耐药率", showOverflowTooltip: true },
    { prop: "scount", label: "敏感菌数", showOverflowTooltip: true },
    { prop: "sRate", label: "敏感率", showOverflowTooltip: true },
    { prop: "icount", label: "中介菌数", showOverflowTooltip: true },
    { prop: "iRate", label: "中介菌率", showOverflowTooltip: true },
];

const getListApi = async (params) => {
    try {
        const { timeType, applyDeptCode, date, visitType, sampleType, testGroupId, labApplyItem } = query;
        const [startTime, stopTime] = date || [];

        // 调用列表查询接口
        const res = await bacteria_resistance_api({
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
            labApplyItem,
        });
        if (res.code === 200) {
            return {
                code: 200,
                data: {
                    records: res.data?.records.map(e => {
                        return {
                            ...e,
                            sRate: e.srate != null ? `${e.srate}%` : '',
                            iRate: e.irate != null ? `${e.irate}%` : '',
                            rRate: e.rrate != null ? `${e.rrate}%` : '',
                        }
                    }) || [],
                    total: res.data?.total || 0
                }
            };
        }
        return { code: 200, data: { records: [], total: 0 } };
    } catch (error) {
        console.error("查询细菌耐药率统计失败:", error);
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
        const { timeType, applyDeptCode, date, visitType, sampleType, testGroupId, labApplyItem } = query;
        const [startTime, stopTime] = date || [];

        // 获取当前分页参数
        const pagination = tableRef.value?.pagination || {};
        const pageNum = pagination.currentPage || 1;
        const pageSize = pagination.pageSize || 20;

        const res = await bacteria_resistance__export_api({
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
            labApplyItem
        });

        // 处理返回的blob数据
        if (res && res instanceof Blob) {
            saveAs(res, `细菌耐药率统计_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
            ElMessage.success('导出成功');
        } else {
            ElMessage.error('导出失败：未获取到文件数据');
        }

    } catch (error) {
        console.error("细菌耐药率统计导出失败:", error);
        ElMessage.error('导出失败');
    }
}

const labApplyItemChange = (_val, datas) => {
    query.labApplyItem = datas.tname
}

// 组件挂载时自动加载数据
onMounted(() => {
    if (tableRef.value && tableRef.value.getList) {
        tableRef.value.getList();
    }
})
</script>