<!-- 室间质评项目合格率 -->
<template>
    <div class="flex items-center gap-3">
        <div class="flex-1">
            <!-- 顶部筛选区域 -->
            <div class="flex items-center gap-3 mb-[12px] w-full">
                <div class="text-[14px] font-bold">
                    质控登记项目查看
                </div>
                <div class="flex items-center gap-[12px] flex-wrap">
                    <el-input v-model="query.keyword" class="flex-1" placeholder="项目名称/编码/简称" :suffix-icon="Search"
                        @input="handleLeftSearch"></el-input>
                    <!-- <el-button type="primary" @click="handleSearch">查询</el-button>
                    <el-button class="!ml-[0]" @click="handleReset">重置</el-button> -->
                </div>
            </div>

            <div class="flex items-center gap-3 mb-[12px] w-full">
                <div class="text-[14px]">
                    时间设置
                </div>
                <div class="flex items-center gap-[12px] flex-wrap">
                    <el-date-picker v-model="query.date" type="daterange" range-separator="~" start-placeholder="开始时间"
                        end-placeholder="截止时间" />
                    <el-button type="primary" @click="handleImportDate">引入</el-button>
                </div>
            </div>

            <div class="min-h-[550px] flex flex-col">
                <ShowTable ref="leftTableRef" class="flex-1" :columns="columns1" :data="leftTableData"
                    :isShowSelection="true" :pagination-is-show="true"
                    @handleSelectionChange="handleLeftSelectionChange">
                    <template #iqc="{ row }">
                        <el-checkbox v-model="row.iqc" />
                    </template>
                    <template #tq="{ row }">
                        <el-checkbox v-model="row.tq" />
                    </template>
                    <template #startTime="{ row }">
                        <el-date-picker v-model="row.startTime" type="date" placeholder="开始时间" size="small"
                            style="width: 120px;" />
                    </template>
                    <template #endTime="{ row }">
                        <el-date-picker v-model="row.endTime" type="date" placeholder="截止时间" size="small"
                            style="width: 120px;" />
                    </template>
                </ShowTable>
            </div>
        </div>

        <div class="flex gap-3">
            <el-button type="primary" :icon="ArrowLeft" class="!ml-[0]" :disabled="rightSelectedRows.length === 0"
                @click="moveToLeft" />
            <el-button type="primary" :icon="ArrowRight" class="!ml-[0]" :disabled="leftSelectedRows.length === 0"
                @click="moveToRight" />
        </div>

        <div class="flex-1">
            <div class="text-[14px] font-bold mb-[8px]">质控项目登记</div>
            <!-- 顶部筛选区域 -->
            <div class="flex items-center gap-3 flex-wrap mb-[12px]">
                <div class="flex items-center gap-[12px] flex-wrap">
                    <span class="text-sm text-gray-600">小组仪器选择</span>
                    <el-cascader v-model="query2.visitType" :options="options" :props="{ multiple: true }" collapse-tags
                        collapse-tags-tooltip clearable placeholder="小组仪器选择" />

                    <el-input v-model="query2.keyword" class="w-[190px]" placeholder="项目名称/编码/简称"
                        :suffix-icon="Search"></el-input>

                    <el-button type="primary" @click="handleSearch">查询</el-button>
                </div>
            </div>

            <div class="min-h-[550px] flex flex-col">
                <ShowTable ref="rightTableRef" class="flex-1" :columns="columns2" :data="rightTableData"
                    :pagination-is-show="true" :isShowSelection="true"
                    @handleSelectionChange="handleRightSelectionChange">
                    <template #iqc="{ row }">
                        <el-checkbox v-model="row.iqc" disabled />
                    </template>
                    <template #tq="{ row }">
                        <el-checkbox v-model="row.tq" disabled />
                    </template>
                </ShowTable>
            </div>
        </div>
    </div>
</template>

<script setup>
import ShowTable from "@/components/showTable/index.vue";
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import { ArrowRight, ArrowLeft, Search } from '@element-plus/icons-vue';
import { debounce } from 'lodash';

const emit = defineEmits(["search", "reset"]);

const query = reactive({
    keyword: "",
    date: "",
});

const query2 = reactive({
    visitType: "",
    keyword: "",
});

// 左右表格数据
const leftTableData = ref([
    {
        id: 1,
        tname: "PRO001",
        nameShort: "血常规检测",
        rackCapacity: "血常规",
        iqc: false, // 参加质评
        tq: false,  // 机构项目
        startTime: "",
        endTime: ""
    },
    {
        id: 2,
        tname: "PRO002",
        nameShort: "肝功能检测",
        rackCapacity: "肝功能",
        iqc: true,
        tq: false,
        startTime: "",
        endTime: ""
    },
    {
        id: 3,
        tname: "PRO003",
        nameShort: "肾功能检测",
        rackCapacity: "肾功能",
        iqc: false,
        tq: true,
        startTime: "",
        endTime: ""
    },
    {
        id: 4,
        tname: "PRO004",
        nameShort: "血脂检测",
        rackCapacity: "血脂",
        iqc: true,
        tq: true,
        startTime: "",
        endTime: ""
    },
    {
        id: 5,
        tname: "PRO005",
        nameShort: "血糖检测",
        rackCapacity: "血糖",
        iqc: false,
        tq: false,
        startTime: "",
        endTime: ""
    }
]);

// 原始数据备份，用于搜索过滤
const originalLeftTableData = ref([...leftTableData.value]);

const rightTableData = ref([
    {
        id: 6,
        tname: "PRO006",
        nameShort: "尿常规检测",
        rackCapacity: "尿常规",
        tq: true,   // 右侧表格默认选中
        iqc: true,
        startTime: "",
        endTime: ""
    },
    {
        id: 7,
        tname: "PRO007",
        nameShort: "心电图检测",
        rackCapacity: "心电图",
        tq: true,   // 右侧表格默认选中
        iqc: true,
        startTime: "",
        endTime: ""
    }
]);

// 左右表格选中的行
const leftSelectedRows = ref([]);
const rightSelectedRows = ref([]);

// 表格引用
const leftTableRef = ref(null);
const rightTableRef = ref(null);

// 表格列配置
const columns1 = [
    { prop: "tname", label: "项目编码", showOverflowTooltip: true },
    { prop: "nameShort", label: "项目名称", showOverflowTooltip: true },
    { prop: "rackCapacity", label: "简称", showOverflowTooltip: true },
    { prop: "iqc", label: "开展IQC", minWidth: 80, showOverflowTooltip: true, slot: "iqc" },
    { prop: "tq", label: "同期检验项目", minWidth: 100, showOverflowTooltip: true, slot: "tq" },
    { prop: "startTime", label: "开始时间", minWidth: 140, showOverflowTooltip: true, slot: "startTime" },
    { prop: "endTime", label: "截止时间", minWidth: 140, showOverflowTooltip: true, slot: "endTime" }
];

const columns2 = [
    { prop: "tname", label: "项目编码", showOverflowTooltip: true },
    { prop: "nameShort", label: "项目名称", showOverflowTooltip: true },
    { prop: "rackCapacity", label: "简称", showOverflowTooltip: true },
    { prop: "iqc", label: "开展IQC", showOverflowTooltip: true, slot: "iqc" },
    { prop: "tq", label: "同期检验项目", showOverflowTooltip: true, slot: "tq" },
];

const options = [
    {
        value: 'guide',
        label: 'Guide',
        children: [
            {
                value: 'disciplines',
                label: 'Disciplines',
            },
            {
                value: 'navigation',
                label: 'Navigation',
            },
        ],
    },
];

const handleSearch = () => {
    ElMessage.info('待完成');
    emit('search', { query, query2 });
};

const handleReset = () => {
    Object.assign(query, {
        keyword: "",
    });
    emit('reset');
};

// 处理左侧表格选中变化
const handleLeftSelectionChange = (selection) => {
    leftSelectedRows.value = selection;
};

// 处理右侧表格选中变化
const handleRightSelectionChange = (selection) => {
    rightSelectedRows.value = selection;
};

// 将左侧选中项移动到右侧
const moveToRight = () => {
    if (leftSelectedRows.value.length === 0) {
        return;
    }

    rightTableData.value.push(...leftSelectedRows.value);
    leftTableData.value = leftTableData.value.filter(
        item => !leftSelectedRows.value.includes(item)
    );

    leftSelectedRows.value = [];
    leftTableRef.value?.clearSelection();
};

// 将右侧选中项移动到左侧
const moveToLeft = () => {
    if (rightSelectedRows.value.length === 0) {
        return;
    }

    leftTableData.value.push(...rightSelectedRows.value);
    rightTableData.value = rightTableData.value.filter(
        item => !rightSelectedRows.value.includes(item)
    );

    rightSelectedRows.value = [];
    rightTableRef.value?.clearSelection();
};

// 引入时间功能 - 将query.date赋值到所有开始时间和截止时间
const handleImportDate = () => {
    if (!query.date || !Array.isArray(query.date) || query.date.length !== 2) {
        ElMessage.warning('请先选择时间范围');
        return;
    }

    const [startDate, endDate] = query.date;

    // 更新左侧表格数据
    leftTableData.value.forEach(item => {
        item.startTime = startDate;
        item.endTime = endDate;
    });

    // 更新右侧表格数据
    rightTableData.value.forEach(item => {
        item.startTime = startDate;
        item.endTime = endDate;
    });

    ElMessage.success('时间引入成功');
};

// 左侧表格搜索功能
const handleLeftSearch = debounce(() => {
}, 300);

// 暴露方法供父组件调用
defineExpose({
    leftTableData,
    rightTableData,
    query,
    query2
});
</script>
