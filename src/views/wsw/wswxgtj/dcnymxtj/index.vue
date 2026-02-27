<template>
    <div class="w-full h-full flex flex-col">
        <!-- 顶部筛选区域 -->
        <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
            <div class="flex items-center gap-[12px] flex-wrap">
                <el-select v-model="query.dateType" placeholder="日期类型" class="w-[100px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>
                <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期"
                    end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD"
                    :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
                    style="width: 300px;" />

                <span class="text-sm text-gray-600">就诊类型</span>
                <el-select v-model="query.visitType" placeholder="请选择就诊类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">采样组</span>
                <el-select v-model="query.sampleGroup" placeholder="请选择采样组" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">分管类型</span>
                <el-select v-model="query.manageType" placeholder="请选择分管类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.visitType" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">样本类型</span>
                <el-select v-model="query.sampleType" placeholder="请选择样本类型" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.sample_type" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">申请科室</span>
                <el-select v-model="query.applyDeptId" placeholder="请选择申请科室" class="w-[230px]" clearable>
                    <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name"
                        :value="item.value" />
                </el-select>

                <span class="text-sm text-gray-600">项目名称</span>
                <el-input v-model="query.keyword" placeholder="请输入项目名称" class="w-[230px]" clearable>
                </el-input>

                <el-button type="primary" @click="handleSearch">查询</el-button>
                <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                <!-- <el-button class="!ml-[0]" @click="handleExport">导出</el-button> -->
            </div>
        </div>

        <div class="flex-1 p-[12px]">
            <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="true"
                :get-list-api="getListApi" />
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import dayjs from "dayjs"

import { ref, reactive, nextTick, onMounted } from "vue";
import { useDicts } from "@/hooks/useDicts";
import { ElMessage } from "element-plus";
import { resistance_detail_api } from "@/api/server/wsw/wswxgtj";

const { dicts } = useDicts([
    "visitType", //就诊类型
    "sample_type", // 样本类型
    "dept", //科室
]);

const emptyForm = {
    dateType: "",
    visitType: "",
    keyword: "",
    dateRange: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
    sampleGroup: "",
    manageType: "",
    sampleType: "",
    applyDeptId: ""
};
const query = reactive({ ...emptyForm });

const tableRef = ref(null);

// 表格列配置
const columns = [
    { prop: "deptName", label: "科室", showOverflowTooltip: true },
    { prop: "checkDate", label: "检验日期", showOverflowTooltip: true },
    { prop: "groupName", label: "小组", showOverflowTooltip: true },
    { prop: "sampleNo", label: "样本号", showOverflowTooltip: true },
    { prop: "sampleTypeName", label: "样本类型", showOverflowTooltip: true },
    { prop: "visitTypeName", label: "就诊类型", showOverflowTooltip: true },
    { prop: "applyDeptName", label: "科室", showOverflowTooltip: true },
    { prop: "patientName", label: "患者姓名", showOverflowTooltip: true },
    { prop: "age", label: "年龄", showOverflowTooltip: true },
    { prop: "patientSex", label: "性别", showOverflowTooltip: true },
    { prop: "outHospitalNo", label: "门诊号", showOverflowTooltip: true },
    { prop: "inHospitalNo", label: "住院号", showOverflowTooltip: true },
    { prop: "projectName", label: "项目名称", showOverflowTooltip: true },
    { prop: "bacteriaName", label: "细菌名称", showOverflowTooltip: true },
    { prop: "antibioticName", label: "抗生素名称", showOverflowTooltip: true },
    { prop: "resistancePhenotype", label: "耐药表型", showOverflowTooltip: true },
    { prop: "bacteriaComment", label: "细菌评语", showOverflowTooltip: true },
];

const getListApi = async (params) => {
    try {
        // 调用列表查询接口
        const res = await resistance_detail_api({
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 20,
            offset: 0,
            // ...query
        });
        if (res.code === 200) {
            return {
                code: 200,
                data: {
                    records: res.data?.records || [],
                    total: res.data?.total || 0
                }
            };
        }
        return { code: 200, data: { records: [], total: 0 } };
    } catch (error) {
        console.error("查询多重耐药明细统计失败:", error);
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

const handleExport = () => {
    ElMessage.info('待完成')
}

// 组件挂载时自动加载数据
onMounted(() => {
    if (tableRef.value && tableRef.value.getList) {
        tableRef.value.getList();
    }
})
</script>