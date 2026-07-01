<!-- 室内质控项目开展率 -->
<template>
    <div class="flex items-center gap-3 w-full">
        <div class="flex-1 min-w-0">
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

            <div class="h-[550px] flex flex-col" v-loading="leftLoading">
                <ShowTable ref="leftTableRef" :columns="columns1" :isShowSelection="true" :pagination-is-show="false"
                    :row-key="row => row.id || row.itemCode" @handleSelectionChange="handleLeftSelectionChange"
                    :get-list-api="getLeftList">
                    <template #isActive="{ row }">
                        <el-checkbox v-model="row.isActive" />
                    </template>
                    <template #isSyncActive="{ row }">
                        <el-checkbox v-model="row.isSyncActive" />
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

        <div class="flex flex-col gap-3 flex-shrink-0">
            <el-button type="primary" :icon="ArrowLeft" class="!ml-[0]" :disabled="rightSelectedRows.length === 0"
                @click="moveToLeft" />
            <el-button type="primary" :icon="ArrowRight" class="!ml-[0]" :disabled="leftSelectedRows.length === 0"
                @click="moveToRight" />
        </div>

        <div class="flex-1 min-w-0">
            <div class="text-[14px] font-bold mb-[8px]">质控项目登记</div>
            <!-- 顶部筛选区域 -->
            <div class="flex items-center gap-3 flex-wrap mb-[12px]">
                <div class="flex items-center gap-[12px] flex-wrap">
                    <span class="text-sm text-gray-600">小组仪器选择</span>
                    <el-cascader v-model="query2.instrumentIds" :options="options" :props="{ multiple: true }"
                        collapse-tags collapse-tags-tooltip clearable placeholder="小组仪器选择"
                        @change="handleInstrumentChange" />

                    <el-input v-model="query2.keyword" class="w-[190px]" placeholder="项目名称/编码/简称"
                        :suffix-icon="Search"></el-input>

                    <el-button type="primary" @click="handleSearch">查询</el-button>
                </div>
            </div>

            <div class="h-[550px] flex flex-col" v-loading="rightLoading">
                <ShowTable ref="rightTableRef" :columns="columns2" :get-list-api="getRightList"
                    :pagination-is-show="true" :isShowSelection="true" :row-key="row => row.id || row.itemCode"
                    :selectable="rightSelectable"
                    @handleSelectionChange="handleRightSelectionChange">
                    <template #isIqc="{ row }">
                        <el-checkbox v-model="row.isIqc" disabled />
                    </template>
                    <template #isSyncTest="{ row }">
                        <el-checkbox v-model="row.isSyncTest" disabled />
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
import { getTeamTreeApi, getRithgListApi, snzkxmkzl_save, snzkxmkzl_left_list } from "@/api/server/zlzb"
import { onMounted } from "vue";

const emit = defineEmits(["search", "reset"]);

const query = reactive({
    keyword: "",
    date: "",
});

const query2 = reactive({
    instrumentIds: [],
    keyword: "",
});

// 左右表格选中的行
const leftSelectedRows = ref([]);
const rightSelectedRows = ref([]);

// 存储左侧列表的所有 id
const leftItemIds = ref([]);

// 右侧表格复选框是否可选的判断函数
const rightSelectable = (row) => {
    // 如果该行的 itemId 在左侧列表中存在，则禁用复选框
    // 统一转为字符串进行比较
    return !leftItemIds.value.includes(String(row.itemId));
};

// loading 状态
const leftLoading = ref(false);
const rightLoading = ref(false);

// 表格引用
const leftTableRef = ref(null);
const rightTableRef = ref(null);

// 表格列配置
const columns1 = [
    { prop: "itemCode", label: "项目编码", showOverflowTooltip: true },
    { prop: "itemName", label: "项目名称", showOverflowTooltip: true },
    { prop: "itemShortName", label: "简称", showOverflowTooltip: true },
    { prop: "isActive", label: "开展IQC", minWidth: 80, showOverflowTooltip: true, slot: "isActive" },
    { prop: "isSyncActive", label: "同期检验项目", minWidth: 100, showOverflowTooltip: true, slot: "isSisSyncActiveyncTest" },
    { prop: "startTime", label: "开始时间", minWidth: 140, showOverflowTooltip: true, slot: "startTime" },
    { prop: "endTime", label: "截止时间", minWidth: 140, showOverflowTooltip: true, slot: "endTime" }
];

const columns2 = [
    { prop: "itemCode", label: "项目编码", showOverflowTooltip: true },
    { prop: "itemName", label: "项目名称", showOverflowTooltip: true },
    { prop: "itemShortName", label: "简称", showOverflowTooltip: true },
    { prop: "isIqc", label: "开展IQC", showOverflowTooltip: true, slot: "isIqc" },
    { prop: "isSyncTest", label: "同期检验项目", showOverflowTooltip: true, slot: "isSyncTest" },
];

const options = ref([])

// 处理小组仪器选择变化，只取最后一层的 id
const handleInstrumentChange = (value) => {
    if (Array.isArray(value) && value.length > 0) {
        // 提取每个选项的最后一层 id
        query2.instrumentIds = value.map(item => {
            if (Array.isArray(item) && item.length > 0) {
                return item[item.length - 1];
            }
            return item;
        });
    } else {
        query2.instrumentIds = [];
    }
};

const handleSearch = () => {
    // 触发右侧表格查询
    if (rightTableRef.value && rightTableRef.value.getList) {
        rightTableRef.value.getList();
    }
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

// 将左侧选中项移动到右侧（删除操作）
const moveToRight = async () => {
    if (leftSelectedRows.value.length === 0) {
        return;
    }

    leftLoading.value = true;
    rightLoading.value = true;

    // 保存选中的数据（标记为删除）
    await save(leftSelectedRows.value.map(e => {
        return {
            ...e,
            isDelete: 1
        }
    }));

    // 清空选中状态
    leftSelectedRows.value = [];
    leftTableRef.value?.elTableRef?.clearSelection();
};

// 将右侧选中项移动到左侧（添加操作）
const moveToLeft = async () => {
    if (rightSelectedRows.value.length === 0) {
        return;
    }

    // 筛选出 isAdded 不为 1 的数据（未添加过的）
    const itemsToMove = rightSelectedRows.value.filter(item => item.isAdded !== 1);

    if (itemsToMove.length === 0) {
        ElMessage.warning('所选项目已全部已添加');
        return;
    }

    leftLoading.value = true;
    rightLoading.value = true;

    // 保存要添加的数据
    await save(itemsToMove);

    // 清空选中状态
    rightSelectedRows.value = [];
    rightTableRef.value?.elTableRef?.clearSelection();
};

// 引入时间功能 - 将query.date赋值到所有开始时间和截止时间
const handleImportDate = () => {
    if (!query.date || !Array.isArray(query.date) || query.date.length !== 2) {
        ElMessage.warning('请先选择时间范围');
        return;
    }

    const [startDate, endDate] = query.date;

    // 获取左侧表格数据
    const leftData = leftTableRef.value?.tableData || [];

    // 更新左侧表格数据
    leftData.forEach(item => {
        item.startTime = startDate;
        item.endTime = endDate;
    });

    ElMessage.success('时间引入成功');
};

// 左侧表格搜索功能
const handleLeftSearch = debounce(() => {
    // 加载左侧
    if (leftTableRef.value && leftTableRef.value.getList) {
        leftTableRef.value.getList();
    }
}, 300);

// 左侧列表
const getLeftList = async (params) => {
    leftLoading.value = true;

    try {
        // 调用列表查询接口
        const res = await snzkxmkzl_left_list({
            ...query,
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 20,
        });
        if (res.code === 200) {
            const leftData = {
                code: 200,
                data: {
                    records: res.data?.records.map(e => {
                        return {
                            ...e,
                            isActive: Boolean(e.isActive),
                            isSyncActive: Boolean(e.isSyncActive),
                        }
                    }) || [],
                    total: res.data?.total || 0
                }
            };
            
            // 获取左侧所有的 id，用于禁用右侧相同 id 的复选框
            // 统一转为字符串存储
            leftItemIds.value = leftData.data.records.map(item => String(item.itemId));
            
            return leftData;
        }
        return { code: 200, data: { records: [], total: 0 } };
    } catch (error) {
        console.error("查询失败:", error);
        return { code: 200, data: { records: [], total: 0 } };
    } finally {
        leftLoading.value = false;
    }
}

// 保存
const save = async (params) => {
    const res = await snzkxmkzl_save(params.map(e => {
        return {
            ...e,
            isSyncActive: Number(e.isSyncTest || e.isSyncActive),
            isActive: Number(e.isIqc || e.isActive)
        }
    }))

    if (res.code === 200) {
        // 重新加载两侧表格
        if (leftTableRef.value && leftTableRef.value.getList) {
            leftTableRef.value.getList();
        }
        if (rightTableRef.value && rightTableRef.value.getList) {
            rightTableRef.value.getList();
        }
    } else {
        ElMessage.error(res.msg)
    }

    return res;
}

// 获取小组仪器
const getTeamTree = async () => {
    const res = await getTeamTreeApi()
    if (res.code === 200) {
        options.value = res.data.flatMap(e => 
            e.instruments.map(item => ({
                label: item.tname,
                value: item.id,
            }))
        )
    } else {
        ElMessage.error(res.msg)
    }
}

// 右侧列表
const getRightList = async (params) => {
    rightLoading.value = true;

    try {
        // 调用列表查询接口
        const res = await getRithgListApi({
            ...query2,
            pageNum: params?.pageNum || params?.currentPage || 1,
            pageSize: params?.pageSize || 20,
        });
        if (res.code === 200) {
            return {
                code: 200,
                data: {
                    records: res.data?.records.map(e => {
                        return {
                            ...e,
                            isIqc: Boolean(e.isIqc),
                            isSyncTest: Boolean(e.isSyncTest),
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
    } finally {
        rightLoading.value = false;
    }
}

onMounted(() => {
    leftLoading.value = true;
    rightLoading.value = true;

    getTeamTree()

    // 加载右侧表格数据
    if (rightTableRef.value && rightTableRef.value.getList) {
        rightTableRef.value.getList();
    }

    // 加载左侧
    if (leftTableRef.value && leftTableRef.value.getList) {
        leftTableRef.value.getList();
    }
})

// 暴露方法供父组件调用
defineExpose({
    leftTableData: () => leftTableRef.value?.tableData || [],
    rightTableData: () => rightTableRef.value?.tableData || [],
    query,
    query2
});
</script>
