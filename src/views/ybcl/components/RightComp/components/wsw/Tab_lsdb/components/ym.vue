<template>
  <div class="ym h-full flex flex-col overflow-hidden">
    <div class="toolbar flex items-center gap-3 px-3 py-2">
      <div class="text-sm text-[#666]">检验日期</div>
      <el-date-picker v-model="query.dateRange" type="daterange" range-separator="~" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY/MM/DD" value-format="YYYY-MM-DD" class="w-[220px] ![flex-grow:0]" />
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
import { ref, reactive, computed, onMounted } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";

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
  { prop: "groupName", label: "小组", minWidth: 90 },
  { prop: "inspectTime", label: "检验日期", minWidth: 150 },
  { prop: "sampleNo", label: "样本号", minWidth: 120 },
  { prop: "barcodeNo", label: "条码号", minWidth: 120 },
  { prop: "emrNo", label: "病历号", minWidth: 120 },
  { prop: "process", label: "检验过程", minWidth: 120 },
  { prop: "microbe", label: "微生物", minWidth: 120 }
];

const bottomColumns = [
  { prop: "antibioticName", label: "抗生素名称", minWidth: 150 },
  { prop: "type", label: "类型", minWidth: 80 },
  { prop: "coccus1", label: "球菌", minWidth: 80 },
  { prop: "status1", label: "药敏状态", minWidth: 120 },
  { prop: "coccus2", label: "球菌", minWidth: 80 },
  { prop: "status2", label: "药敏状态", minWidth: 120 }
];

const bottomEmptyText = computed(() => {
  if (viewMode.value === "single") return selectedTopRow.value ? "暂无数据" : "请先选择上方一行";
  return selectedTopRows.value.length > 0 ? "暂无数据" : "请先在上方勾选";
});

const getTopListApi = async (params) => {
  const page = Number(params?.page || 1);
  const size = Number(params?.size || 10);

  const all = [
    {
      id: "1",
      groupName: "",
      inspectTime: "2025-10-10 10:00:00",
      sampleNo: "",
      barcodeNo: "",
      emrNo: "",
      process: "",
      microbe: ""
    }
  ];

  const records = all.slice((page - 1) * size, page * size);
  return { code: 200, data: { records, total: all.length } };
};

const getBottomListApi = async (params) => {
  const hasSelection = viewMode.value === "single" ? !!selectedTopRow.value : selectedTopRows.value.length > 0;
  if (!hasSelection) return { code: 200, data: { records: [], total: 0 } };

  const all = [
    { antibioticName: "青霉素G", type: "1", coccus1: "4", status1: "敏感", coccus2: "13", status2: "耐药" },
    { antibioticName: "青霉素G", type: "1", coccus1: "4", status1: "敏感", coccus2: "13", status2: "耐药" }
  ];
  return { code: 200, data: { records: all, total: all.length } };
};

const refreshTop = (reset = false) => {
  topTableRef.value?.getList(
    {
      startDate: query.dateRange?.[0],
      endDate: query.dateRange?.[1],
      sampleId: props.sampleData?.id
    },
    reset
  );
};

const refreshBottom = (reset = false) => {
  bottomTableRef.value?.getList(
    {
      ids: viewMode.value === "single" ? [selectedTopRow.value?.id].filter(Boolean) : selectedTopRows.value.map((r) => r.id)
    },
    reset
  );
};

const handleViewModeChange = () => {
  selectedTopRow.value = null;
  selectedTopRows.value = [];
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