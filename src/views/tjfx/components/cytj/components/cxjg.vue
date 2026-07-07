<template>
    <div class="w-full h-full p-[12px] flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <span class="text-sm text-gray-600">采样时间</span>
                <el-date-picker v-model="query.date" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]" />

                <span class="text-sm text-gray-600">就诊类型</span>
                <el-select v-model="query.visitType" placeholder="请选择就诊类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">分管类型</span>
                <searchSelectVal v-model="query.sampleGroupId" placeholder="请选择" clearable class="!w-[230px]"
                    :httpFn="cygwh_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records"
                    pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 230px" />

                <span class="text-sm text-gray-600">样本类型</span>
                <el-select v-model="query.sampleType" placeholder="请选择样本类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.sample_type" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">采样员</span>
                <searchSelectVal v-model="query.sampleUser" placeholder="请选择" clearable class="!w-[230px]"
                    :httpFn="getUserPage" :sendData="{ status: 1 }" label="name" value="employeeCode" listName="records"
                    pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]"
                    style="width: 230px" />

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.applyDeptId" placeholder="请选择申请科室" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">样本状态</span>
                <el-checkbox-group v-model="query.sampleStatus">
                    <el-checkbox v-for="e in sampleStatusList" :key="e.value" :label="e.label" :value="e.value" />
                </el-checkbox-group>

                <el-checkbox label="急样本" v-model="query.urgentFlag" />

                <el-input v-model="query.keyword" placeholder="请输入条码号、项目名称、项目简码、姓名、登记号、就诊号" class="w-[450px]" clearable @keyup.enter="handleSearch">
                </el-input>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
            </div>
        </div>

        <div class="flex-1 mt-2">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true"
                :get-list-api="getListApi" :is-loading="true">
                     <template #urgentFlag="{ row }">
          <el-tag type="danger" effect="dark" v-if="row.urgentFlag === '急'">急</el-tag>
          <span v-else></span>
        </template>
            </ShowTable>
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs"

import { useDicts } from "@/hooks/useDicts";
import { reactive, ref, nextTick, onMounted } from "vue";
import { sample_page_api, constant_api, sample_page_export_api } from "@/api/server/tjfx"
import { cygwh_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz"
import { ElMessage } from "element-plus";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl"
import { saveAs } from "file-saver";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
// 表格列配置
const columns = [
    { prop: "sampleTime", label: "采样时间", minWidth: 120, showOverflowTooltip: true },
    { prop: "sampleUser", label: "采样员", minWidth: 100, showOverflowTooltip: true },
    { prop: "visitNo", label: "就诊号", showOverflowTooltip: true },
    { prop: "patientName", label: "姓名", showOverflowTooltip: true },
    { prop: "patientSexName", label: "性别", },
    { prop: "age", label: "年龄", },
    { prop: "sampleGroupName", label: "分管类型", showOverflowTooltip: true },
    { prop: "sampleType", label: "样本类型", showOverflowTooltip: true },
    { prop: "barCode", label: "条形码", showOverflowTooltip: true },
    { prop: "urgentFlag", label: "急", },
    { prop: "itemName", label: "申请项目", showOverflowTooltip: true },
    { prop: "applyTime", label: "申请时间", showOverflowTooltip: true },
    { prop: "applyDeptName", label: "申请科室", showOverflowTooltip: true },
    { prop: "applyUserName", label: "申请医师", showOverflowTooltip: true },
    { prop: "applyCode", label: "申请单号", showOverflowTooltip: true },
    { prop: "visitType", label: "就诊类型", showOverflowTooltip: true },
    { prop: "diagnosis", label: "诊断", showOverflowTooltip: true }
];

const { dicts } = useDicts([
    "visitType", //就诊类型
    "dept", //科室
    "sample_type", // 样本类型
]);

const tableRef = ref(null);
const sampleStatusList = ref([])

const emptyForm = {
    date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    visitType: '',
    sampleGroupId: '',
    sampleType: '',
    sampleUser: '',
    applyDeptId: "",
    sampleStatus: [],
    urgentFlag: false,
    keyword: ''
};
const query = reactive({ ...emptyForm });

const getListApi = async (params) => {
    try {
        const { date, visitType, sampleGroupId, sampleType, sampleUser, applyDeptId, sampleStatus, urgentFlag, keyword } = query;
        const [startTime, stopTime] = date || [];

        // 调用列表查询接口
        const res = await sample_page_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 20,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            visitType, sampleGroupId, sampleType, sampleUser, applyDeptId,
            sampleStatus: sampleStatus.length ? sampleStatus.join(',') : '',
            urgentFlag: urgentFlag ? 1 : '',
            keyword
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

const getConstant = async () => {
    const res = await constant_api()
    if (res.code === 200) {
        sampleStatusList.value =
            Object.entries(res.data.sampleStatus).map(([key, value]) => ({
                label: value,
                value: key
            }))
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
        const { date, visitType, sampleGroupId, sampleType, sampleUser, applyDeptId, sampleStatus, urgentFlag, keyword } = query;
        const [startTime, stopTime] = date || [];

        // 获取当前分页参数
        const pagination = tableRef.value?.pagination || {};
        const pageNum = pagination.currentPage || 1;
        const pageSize = pagination.pageSize || 20;

        const res = await sample_page_export_api({
            pageNum,
            pageSize,
            offset: 0,
            startTime: startTime || '',
            stopTime: stopTime || '',
            visitType, 
            sampleGroupId, 
            sampleType, 
            sampleUser, 
            applyDeptId,
            sampleStatus: sampleStatus.length ? sampleStatus.join(',') : '',
            urgentFlag: urgentFlag ? 1 : '',
            keyword
        });

        // 处理返回的blob数据
        if (res && res instanceof Blob) {
            saveAs(res, `采样列表_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
            ElMessage.success('导出成功');
        } else {
            ElMessage.error('导出失败：未获取到文件数据');
        }

    } catch (error) {
        console.error("采样列表导出失败:", error);
        ElMessage.error('导出失败');
    }
}

// 组件挂载时自动加载数据
onMounted(() => {
    getConstant()

    if (tableRef.value && tableRef.value.getList) {
        tableRef.value.getList();
    }
})
</script>
