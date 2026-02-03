<template>
    <div class="flex items-center gap-3">
        <div class="flex-1">
            <div class="text-[14px] font-bold mb-[8px]">
                质控统计项目
            </div>
            <!-- 顶部筛选区域 -->
            <div class="flex items-center gap-3 flex-wrap mb-[12px] w-full">
                <div class="flex items-center gap-[12px] flex-wrap w-full">
                    <el-input v-model="query.keyword" class="flex-1" placeholder="项目名称/编码/简称"
                        :suffix-icon="Search"></el-input>
                    <el-button type="primary" @click="handleSearch">查询</el-button>
                    <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
                </div>
            </div>

            <div class="min-h-[550px] flex flex-col">
                <ShowTable ref="leftTableRef" class="flex-1" :columns="columns1" :data="leftTableData"
                    :isShowSelection="true" :pagination-is-show="true"
                    @handleSelectionChange="handleLeftSelectionChange">
                    <template #tq="{ row }">
                        <el-checkbox v-model="row.checked" />
                    </template>
                    <template #iqc="{ row }">
                        <el-checkbox v-model="row.checked" />
                    </template>
                </ShowTable>
            </div>
        </div>

        <div class="flex gap-3">
            <el-button type="primary" :icon="ArrowLeft" class="!ml-[0]"
                :disabled="rightSelectedRows.length === 0" @click="moveToLeft" />
            <el-button type="primary" :icon="ArrowRight" class="!ml-[0]"
                :disabled="leftSelectedRows.length === 0" @click="moveToRight" />
        </div>

        <div class="flex-1">
            <div class="text-[14px] font-bold mb-[8px]">质控项目登记</div>
            <!-- 顶部筛选区域 -->
            <div class="flex items-center gap-3 flex-wrap mb-[12px]">
                <div class="flex items-center gap-[12px] flex-wrap">
                    <span class="text-sm text-gray-600">小组仪器选择</span>
                    <el-cascader v-model="query2.visitType" :options="options" clearable class="w-[140px]"
                        placeholder="小组仪器选择" />

                    <span class="text-sm text-gray-600">日期选择</span>
                    <el-date-picker v-model="query2.date" type="date" format="YYYY-MM-DD" range-separator="-"
                        value-format="YYYY-MM-DD" style="width: 140px;" />
                    <el-input v-model="query2.keyword" class="w-[190px]" placeholder="项目名称/编码/简称"
                        :suffix-icon="Search"></el-input>

                    <el-button type="primary" @click="handleSearch">查询</el-button>
                </div>
            </div>

            <div class="min-h-[550px] flex flex-col">
                <ShowTable ref="rightTableRef" class="flex-1" :columns="columns2" :data="rightTableData"
                    :pagination-is-show="true" :isShowSelection="true"
                    @handleSelectionChange="handleRightSelectionChange">
                    <template #tq="{ row }">
                        <el-checkbox v-model="row.checked" />
                    </template>
                    <template #iqc="{ row }">
                        <el-checkbox v-model="row.checked" />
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

const emit = defineEmits(["search", "reset"]);

const query = reactive({
    keyword: "",
});

const query2 = reactive({
    visitType: "",
    date: "",
    keyword: "",
});

// 左右表格数据
const leftTableData = ref([]);
const rightTableData = ref([]);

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
    { prop: "iqc", label: "开展IQC", showOverflowTooltip: true },
    { prop: "tq", label: "同期检验项目", minWidth: 100, showOverflowTooltip: true },
    { prop: "status", label: "开始时间", showOverflowTooltip: true },
    { prop: "status", label: "截止时间", showOverflowTooltip: true }
];

const columns2 = [
    { prop: "tname", label: "项目编码", showOverflowTooltip: true },
    { prop: "nameShort", label: "项目名称", showOverflowTooltip: true },
    { prop: "rackCapacity", label: "简称", showOverflowTooltip: true },
    { prop: "status", label: "开展IQC", showOverflowTooltip: true },
    { prop: "status", label: "同期检验项目", minWidth: 100, showOverflowTooltip: true },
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

// 暴露方法供父组件调用
defineExpose({
    leftTableData,
    rightTableData,
    query,
    query2
});
</script>
