<template>
  <div class="jygc h-full flex overflow-hidden">
    <div class="left-panel w-[55%] flex flex-col">
      <div class="flex items-center gap-2 px-3 py-2 overflow-hidden">
        <div class="text-sm text-[#666] flex-shrink-0">检验过程</div>
        <el-select v-model="query.group" class="w-[120px]" placeholder="请选择" clearable>
          <el-option v-for="opt in groupOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
        <div class="text-sm text-[#666] flex-shrink-0">检验日期</div>
        <el-date-picker v-model="query.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY/MM/DD" value-format="YYYY-MM-DD" class="w-[240px]" />
        <el-button type="primary" @click="refreshLeft(true)">查询</el-button>
      </div>
      <div class="flex-1 px-3">
        <ShowTable ref="leftTableRef" class="h-full" :columns="leftColumns" :pagination-is-show="true" :index-type="true" :highlight-current-row="true" :get-list-api="getLeftListApi" @handleCurrentChange="handleLeftCurrentChange" />
      </div>
    </div>

    <div class="right-panel flex flex-col w-[45%]">
      <div class="px-3 py-2">
        <div class="text-sm font-semibold">结果列表</div>
      </div>
      <div class="flex-1">
        <ShowTable ref="rightTableRef" class="h-full" :columns="rightColumns" :pagination-is-show="false" :index-type="true" :get-list-api="getRightListApi" :empty-description="selectedLeftRow ? '暂无数据' : '请先选择左侧一行'" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";

const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  }
});

const leftTableRef = ref();
const rightTableRef = ref();

const query = reactive({
  group: "",
  dateRange: [dayjs().add(-30, "day").format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")]
});

const groupOptions = [
  { label: "全部", value: "" },
  { label: "组1", value: "1" },
  { label: "组2", value: "2" }
];

const selectedLeftRow = ref(null);

const leftColumns = [
  { prop: "groupName", label: "小组", minWidth: 80 },
  { prop: "inspectTime", label: "检验日期", minWidth: 140 },
  { prop: "sampleNo", label: "样本号", minWidth: 90 },
  { prop: "barcodeNo", label: "条码号", minWidth: 90 },
  { prop: "emrNo", label: "病历号", minWidth: 90 }
];

const rightColumns = [
  { prop: "status", label: "状态", minWidth: 80 },
  { prop: "stainMethod", label: "染色方法", minWidth: 100 },
  { prop: "stainJudgement", label: "染色判读", minWidth: 100 },
  { prop: "smearResult", label: "涂片结果", minWidth: 100 },
  { prop: "fungusSmear", label: "真菌涂片", minWidth: 100 },
  { prop: "combinedSmear", label: "结合作图涂片", minWidth: 120 }
];

const getLeftListApi = async (params) => {
  const page = Number(params?.page || 1);
  const size = Number(params?.size || 10);

  const all = [
    {
      id: "1",
      groupName: "",
      inspectTime: "2025-10-10 10:00:00",
      sampleNo: "",
      barcodeNo: "",
      emrNo: ""
    }
  ];

  const records = all.slice((page - 1) * size, page * size);
  return {
    code: 200,
    data: {
      records,
      total: all.length
    }
  };
};

const getRightListApi = async (params) => {
  if (!selectedLeftRow.value) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }

  const page = Number(params?.page || 1);
  const size = Number(params?.size || 10);

  const all = [];
  const records = all.slice((page - 1) * size, page * size);
  return {
    code: 200,
    data: {
      records,
      total: all.length
    }
  };
};

const refreshLeft = (reset = false) => {
  leftTableRef.value?.getList(
    {
      group: query.group,
      startDate: query.dateRange?.[0],
      endDate: query.dateRange?.[1],
      sampleId: props.sampleData?.id
    },
    reset
  );
};

const refreshRight = (reset = false) => {
  rightTableRef.value?.getList(
    {
      leftId: selectedLeftRow.value?.id,
      sampleId: props.sampleData?.id
    },
    reset
  );
};

const handleLeftCurrentChange = (row) => {
  selectedLeftRow.value = row || null;
  refreshRight(true);
};

onMounted(() => {
  refreshLeft(true);
});
</script>

<style scoped lang="scss">
.jygc {
  gap: 12px;
}
.left-panel {
  border-right: 1px solid #e5e6eb;
}
</style>