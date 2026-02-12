<template>
  <div class="ym h-full flex flex-col overflow-hidden">
    <div class="toolbar flex items-center gap-3 px-3 py-2">
      <div class="text-sm text-[#666]">检验日期</div>
      <el-date-picker v-model="query.dateRange" type="daterange" range-separator="~" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY/MM/DD" value-format="YYYY-MM-DD" class="w-[220px] ![flex-grow:0]" @change="refreshTop(true)"/>
      <el-radio-group v-model="viewMode" class="ml-2" @change="handleViewModeChange">
        <el-radio :value="'single'">单个查看</el-radio>
        <el-radio :value="'multiple'">多个查看</el-radio>
      </el-radio-group>
      <!-- <el-button type="primary" class="ml-auto" @click="refreshTop(true)">查询</el-button> -->
    </div>

    <div class="top-panel flex-1 min-h-0 px-3">
      <ShowTable
        ref="topTableRef"
        class="h-full"
        :columns="topColumns"
        :pagination-is-show="false"
        :index-type="true"
        :highlight-current-row="viewMode === 'single'"
        :is-show-selection="viewMode === 'multiple'"
        :row-click-to-select="viewMode === 'multiple'"
        :get-list-api="getTopListApi"
        @handleCurrentChange="handleTopCurrentChange"
        @handleSelectionChange="handleTopSelectionChange"
      />
    </div>

    <div class="divider px-3 py-2 my-2">
      <div class="text-sm font-semibold">结果列表</div>
    </div>

    <div class="bottom-panel flex-1 min-h-0 px-3 pb-2">
      <ShowTable
        ref="bottomTableRef"
        class="h-full"
        :columns="bottomColumns"
        :pagination-is-show="false"
        :index-type="false"
        :get-list-api="getBottomListApi"
        :empty-description="bottomEmptyText"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
  import {
    lsdb_sensitive_list, //  药敏-查询历史鉴定结果（查询药敏tab 上方列表）
    lsdb_sensitive_column, // 药敏-查询table 动态列
    lsdb_resultList, // 药敏-查询结果列表
  } from "@/api/server/ybjy/ybjy_right_wsw.js";
const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  }
});

const topTableRef = ref();
const bottomTableRef = ref();

const query = reactive({
  dateRange: [dayjs().add(-30, "day").format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")]
});

const viewMode = ref("single");

const selectedTopRow = ref(null);
const selectedTopRows = ref([]);

const topColumns = [
  { prop: "testGroupName", label: "小组", minWidth: 90 },
  { prop: "inspectionTime", label: "检验日期", minWidth: 150 },
  { prop: "sampleNo", label: "样本号", minWidth: 120 },
  { prop: "barCode", label: "条码号", minWidth: 120 },
  { prop: "medicalRecordNo", label: "病历号", minWidth: 120 },
  { prop: "visitNo", label: "就诊号", minWidth: 120 },
  { prop: "microbeName", label: "微生物", minWidth: 120 }
];

const baseBottomColumns = [
  { prop: "antibioticName", label: "抗生素名称", minWidth: 150 },
  { prop: "type", label: "类型", minWidth: 80 }
];
const bottomColumns = ref([...baseBottomColumns]);

const bottomEmptyText = computed(() => {
  if (viewMode.value === "single") return selectedTopRow.value ? "暂无数据" : "请先选择上方一行";
  return selectedTopRows.value.length > 0 ? "暂无数据" : "请先在上方勾选";
});

const getTopListApi = async (params) => {
  try {
    const res = await lsdb_sensitive_list({
      sampleId: props.sampleData?.id || 2,
      startTime: params?.startDate || "",
      endTime: params?.endDate || ""
    });
    
    if (res?.code === 0 || res?.code === 200) {
      const list = res.data || [];
      return { 
        code: 200, 
        data: { 
          records: list, 
          total: list.length 
        } 
      };
    } else {
      console.error("获取药敏列表失败:", res?.message);
      return { code: 200, data: { records: [], total: 0 } };
    }
  } catch (error) {
    console.error("获取药敏列表失败:", error);
    return { code: 200, data: { records: [], total: 0 } };
  }
};

const getBottomListApi = async (params) => {
  const hasSelection = viewMode.value === "single" ? !!selectedTopRow.value : selectedTopRows.value.length > 0;
  if (!hasSelection) {
    bottomColumns.value = [...baseBottomColumns];
    return { code: 200, data: { records: [], total: 0 } };
  }

  try {
    // 获取选中的microbeItemIds
    const microbeItemIds = viewMode.value === "single" 
      ? selectedTopRow.value?.microbeItemId ? [selectedTopRow.value.microbeItemId] : []
      : selectedTopRows.value.map(r => r.microbeItemId).filter(Boolean);

    if (microbeItemIds.length === 0) {
      return { code: 200, data: { records: [], total: 0 } };
    }

    // 先获取动态列
    const columnRes = await lsdb_sensitive_column({ microbeItemIds });
    if (columnRes?.code === 0 || columnRes?.code === 200) {
      const columns = columnRes.data || [];
      
      // 更新底部表格列配置
      const dynamicCols = columns.map(col => ({
        prop: col.property,
        label: col.columnName,
        minWidth: 100
      }));
      
      bottomColumns.value = [
        { prop: "antibioticName", label: "抗生素名称", minWidth: 150 },
        { prop: "type", label: "类型", minWidth: 80 },
        ...dynamicCols
      ];
    }

    // 获取结果列表数据
    const resultRes = await lsdb_resultList({ microbeItemIds });
    if (resultRes?.code === 0 || resultRes?.code === 200) {
      const list = resultRes.data || [];
      return { 
        code: 200, 
        data: { 
          records: list, 
          total: list.length 
        } 
      };
    } else {
      console.error("获取结果列表失败:", resultRes?.message);
      return { code: 200, data: { records: [], total: 0 } };
    }
  } catch (error) {
    console.error("获取底部数据失败:", error);
    return { code: 200, data: { records: [], total: 0 } };
  }
};

const refreshTop = (reset = false) => {
  topTableRef.value?.getList(
    {
      startDate: query.dateRange?.[0],
      endDate: query.dateRange?.[1],
      sampleId: props.sampleData?.id || 2
    },
    reset
  );
};

const refreshBottom = (reset = false) => {
  bottomTableRef.value?.getList({}, reset);
};

const clearTopTableSelectionState = () => {
  const elTable = topTableRef.value?.elTableRef;
  elTable?.setCurrentRow?.(null);
  elTable?.clearSelection?.();
};

const handleViewModeChange = async () => {
  selectedTopRow.value = null;
  selectedTopRows.value = [];
  bottomColumns.value = [...baseBottomColumns];
  await nextTick();
  clearTopTableSelectionState();
  refreshBottom(true);
};

const handleTopCurrentChange = (row) => {
  if (viewMode.value !== "single") return;
  selectedTopRow.value = row || null;
  refreshBottom(true);
};

const handleTopSelectionChange = (rows) => {
  if (viewMode.value !== "multiple") return;
  selectedTopRows.value = rows || [];
  refreshBottom(true);
};

onMounted(() => {
  refreshTop(true);
});
</script>

<style scoped lang="scss">

</style>