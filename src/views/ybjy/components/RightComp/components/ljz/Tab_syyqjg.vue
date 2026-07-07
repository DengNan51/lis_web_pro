<template>
  <div class="h-full w-full flex flex-col overflow-hidden p-[12px]">
    <!-- 筛选栏 -->
    <div class="flex items-center gap-[12px] mb-3 flex-wrap">
      <span class="text-sm text-gray-700">仪器</span>
      <!-- <el-select v-model="filterInstrument" placeholder="请选择" clearable class="w-[160px]" @change="handleFilterChange">
        <el-option v-for="item in instrumentOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select> -->
      <searchSelectVal
        v-model="filterInstrument"
        placeholder="请选择"
        clearable
        class="!w-[160px]"
        :httpFn="ybjy_ty_syyqjg_instrumentList"
        :sendData="{ groupId: props.groupId }"
        label="tname"
        value="id"
        listName="data"
        :includeKeyword="false"
        @change="handleFilterChange"
        :defaults="[]"
      />
      <span class="text-sm text-gray-700">仪器检验日期</span>
      <el-date-picker v-model="filterDate" type="date" placeholder="请选择日期" format="YYYY/MM/DD" value-format="YYYY-MM-DD" class="w-[160px]" @change="handleFilterChange" />

      <span class="text-sm text-gray-700">仪器样本号</span>
      <el-input v-model="filterSampleNo" placeholder="请输入" clearable class="w-[160px]" @change="handleFilterChange" @keyup.enter="handleQuery" />

      <el-button type="primary" @click="handleQuery">查询</el-button>
      <el-button @click="handleReset" class="!ml-0">重置</el-button>
    </div>

    <!-- 主体区域：左右分栏 -->
    <div class="flex-1 flex gap-3 overflow-hidden min-h-0">
      <!-- 左侧：仪器样本列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="px-3 py-2 bg-gray-50 border-b border-[#e5e6eb] font-semibold text-sm">仪器样本列表</div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="leftTableRef" class="flex-1" :columns="leftColumns" :data="leftTableData" :highlight-current-row="true" :pagination-is-show="false" @handleCurrentChange="onLeftRowClick" />
        </div>
      </div>

      <!-- 右侧：仪器项目结果列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="px-3 py-2 bg-gray-50 border-b border-[#e5e6eb] font-semibold text-sm">仪器项目结果列表</div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="rightTableRef" class="flex-1" :columns="rightColumns" :data="rightTableData" :pagination-is-show="false" :index-type="true" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, nextTick } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  ybjy_ty_syyqjg_list, //仪器样本列表
  ybjy_ty_syyqjg_itemList, //仪器项目结果列表
  ybjy_ty_syyqjg_instrumentList,//查询检验组下的仪器
} from "@/api/server/ybjy/ybjy_right_ljz";
const props = defineProps({
  sampleData: { type: Object, default: null },
  groupId: { type: [Number, String], default: '' },
});

const leftTableRef = ref(null);
const rightTableRef = ref(null);
const leftTableData = ref([]);
const rightTableData = ref([]);
const selectedRow = ref(null);

// 筛选条件
const filterInstrument = ref("");
const filterDate = ref("");
const filterSampleNo = ref("");
const instrumentOptions = ref([]);

// 左侧表格列配置（映射到接口字段 InstrumentSampleListVO）
const leftColumns = [
  { prop: "instrumentDate", label: "仪器检验日期", minWidth: 120 },
  { prop: "sampleNo", label: "样本号", minWidth: 100 },
  { prop: "barCode", label: "条码号", minWidth: 150, showOverflowTooltip: true }
];

// 右侧表格列配置（映射到接口字段 SampleItemResultVO）
const rightColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "resultValue", label: "报告结果", minWidth: 100 },
  { prop: "originalValue", label: "原始结果", minWidth: 100 },
  { prop: "originalResultStatus", label: "原始结果状态", minWidth: 120 },
  { prop: "resultStatus", label: "结果状态", minWidth: 100 },
  { prop: "sortNo", label: "结果序号", minWidth: 100 }
];

// 注意：接口文档中没有提供仪器选项查询接口，仪器筛选功能暂时保留Mock数据
// 如果后续有接口，可以替换为实际API调用
const loadInstrumentOptions = async () => {
  instrumentOptions.value = [
    { label: "血球分析仪-01", value: 1 },
    { label: "生化分析仪-02", value: 2 },
    { label: "尿液分析仪-03", value: 3 },
    { label: "免疫分析仪-04", value: 4 }
  ];
};

// 清空数据
const clearAllData = () => {
  leftTableData.value = [];
  rightTableData.value = [];
  selectedRow.value = null;
};

// 默认选中第一行
const selectFirstRow = async () => {
  if (leftTableData.value.length === 0) {
    clearAllData();
    return;
  }

  await nextTick();
  const firstRow = leftTableData.value[0];
  leftTableRef.value?.elTableRef?.setCurrentRow(firstRow);
  selectedRow.value = firstRow;
  await loadRightTableData(firstRow);
};

// 加载左侧表格数据（仪器样本列表）
const loadLeftTableData = async () => {
  if (!props.sampleData) {
    clearAllData();
    return;
  }

  try {
    const res = await ybjy_ty_syyqjg_list({
      itemId: 0,
      sortNo: "",
      sampleId: props.sampleData?.id,
      instrument_date: filterDate.value || "",
      sampleNo: filterSampleNo.value || "",
      instrumentId: filterInstrument.value
    });

    if (res?.code === 0 || res?.code === 200) {
      leftTableData.value = Array.isArray(res.data) ? res.data : [];
      await selectFirstRow();
    } else {
      ElMessage.error(res?.message || "加载仪器样本列表失败");
      clearAllData();
    }
  } catch (error) {
    console.error("加载仪器样本列表失败:", error);
    ElMessage.error("加载仪器样本列表失败，请重试");
    clearAllData();
  }
};

// 加载右侧表格数据（仪器项目结果列表）
const loadRightTableData = async (row) => {
  if (!row) {
    rightTableData.value = [];
    return;
  }

  try {
    const res = await ybjy_ty_syyqjg_itemList({
      itemId: '',
      sortNo: "",
      sampleId: row.sampleId || "",
      instrument_date: row.instrumentDate || "",
      sampleNo: row.sampleNo || "",
      instrumentId: filterInstrument.value
    });

    if (res?.code === 0 || res?.code === 200) {
      rightTableData.value = Array.isArray(res.data) ? res.data : [];
    } else {
      ElMessage.error(res?.message || "加载仪器项目结果列表失败");
      rightTableData.value = [];
    }
  } catch (error) {
    console.error("加载仪器项目结果列表失败:", error);
    ElMessage.error("加载仪器项目结果列表失败，请重试");
    rightTableData.value = [];
  }
};

// 左侧行点击事件
const onLeftRowClick = (row) => {
  if (!row) return;
  selectedRow.value = row;
  loadRightTableData(row);
};

// 筛选条件变化
const handleFilterChange = () => {
  // 可以在这里添加实时筛选逻辑
};

// 查询
const handleQuery = () => {
  loadLeftTableData();
};

// 重置
const handleReset = () => {
  filterInstrument.value = "";
  filterDate.value = "";
  filterSampleNo.value = "";
  loadLeftTableData();
};

// 初始化数据
const initData = () => {
  if (props.sampleData) {
    loadInstrumentOptions();
    loadLeftTableData();
  } else {
    clearAllData();
    filterInstrument.value = "";
    filterDate.value = "";
    filterSampleNo.value = "";
  }
};

// 监听 sampleData 变化
watch(
  () => props.sampleData,
  () => initData(),
  { deep: true }
);

onMounted(() => {
  initData();
});

// ========== 暴露刷新方法给父组件 ==========
/**
 * 刷新当前 Tab 数据
 * 用于父组件在 tab 切换或样本变化时调用
 */
const refreshData = () => {
  if (props.sampleData?.id) {
    loadInstrumentOptions();
    loadLeftTableData();
  }
};

defineExpose({
  refreshData
});
</script>

<style scoped lang="scss"></style>
