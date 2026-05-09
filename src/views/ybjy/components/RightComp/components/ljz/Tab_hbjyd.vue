<template>
  <div class="h-full flex flex-col overflow-hidden p-[12px]">
    <!-- 上半区：仅显示表格 -->
    <div class="h-1/2 min-h-0 overflow-hidden">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getTableListApi" :highlight-current-row="true" :pagination-is-show="false" :is-show-selection="false">
        <template #itemName="{ row }">
          <div :style="{ color: [2, 4, 6].includes(row.alertLevel) ? '#D54941' : [1, 3, 5].includes(row.alertLevel) ? '#3562EC' : '' }" class="flex items-center">
            {{ row.itemName }}
          </div>
        </template>
        <template #itemShortName="{ row }">
          <div :style="{ color: [2, 4, 6].includes(row.alertLevel) ? '#D54941' : [1, 3, 5].includes(row.alertLevel) ? '#3562EC' : '' }">{{ row.itemShortName }}</div>
        </template>
        <template #resultValue-header>
          <span class="text-[#0b5cff]">报告值</span>
        </template>
        <template #resultValue="{ row }">
          <div class="w-full" :style="{ color: [2, 4, 6].includes(row.alertLevel) ? row.resultColor || '#D54941' : [1, 3, 5].includes(row.alertLevel) ? row.resultColor || '#3562EC' : '' }">
            {{ row.displayResultValue || row.resultValue }}
          </div>
        </template>
        <template #resultStatus="{ row }">
          <div :style="{ color: [2, 4, 6].includes(row.alertLevel) ? row.resultColor || '#D54941' : [1, 3, 5].includes(row.alertLevel) ? row.resultColor || '#3562EC' : '' }">{{ [1, 2, 3, 4, 5, 6].includes(row.alertLevel) ? row.resultStatus : "" }}</div>
        </template>
        <template #resultDescription-header>
          <span class="text-[#0b5cff]">结果说明</span>
        </template>
      </ShowTable>
    </div>

    <!-- 下半区：留空 -->
    <div class="h-1/2 min-h-0"></div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import ShowTable from "@/components/showTable/index.vue";

defineOptions({
  name: "Tab_hbjyd"
});

const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
  groupId: {
    type: [String, Number],
    default: null
  }
});

const tableRef = ref();

/**
 * 表格列定义
 */
const columns = [
  { prop: "groupItemName", label: "组合项目", minWidth: 120 },
  { prop: "itemName", label: "检测项目", minWidth: 130 },
  { prop: "itemShortName", label: "简称", width: 80 },
  { prop: "resultValue", label: "报告值", minWidth: 100, showOverflowTooltip: false },
  { prop: "resultStatus", label: "结果状态", width: 80, showOverflowTooltip: false },
  { prop: "resultUnit", label: "结果单位", width: 80 },
  { prop: "referenceRange", label: "参考范围", minWidth: 120 },
  { prop: "originalValue", label: "原始值", minWidth: 100 },
  { prop: "instrumentName", label: "检验仪器", width: 100 },
  { prop: "historyResult", label: "历史结果", minWidth: 120 },
  { prop: "criticalRange", label: "危急值范围", minWidth: 120 },
  { prop: "resultDescription", label: "结果说明", minWidth: 150 }
];

/**
 * 假接口：表格数据
 */
const hbjydFakeTableApi = async () => {
  return Promise.resolve({
    code: 200,
    data: [
      {
        id: 1,
        groupItemName: "肝功能",
        itemName: "总蛋白",
        itemShortName: "TP",
        alertLevel: 0,
        resultValue: "68",
        displayResultValue: "68",
        resultStatus: "正常",
        resultUnit: "g/L",
        referenceRange: "60-83",
        originalValue: "68",
        instrumentName: "仪器A",
        historyResult: "67",
        criticalRange: "-",
        resultDescription: "无异常"
      },
      {
        id: 2,
        groupItemName: "肾功能",
        itemName: "肌酐",
        itemShortName: "CREA",
        alertLevel: 1,
        resultValue: "120",
        displayResultValue: "120",
        resultStatus: "偏高",
        resultUnit: "umol/L",
        referenceRange: "44-106",
        originalValue: "120",
        instrumentName: "仪器B",
        historyResult: "98",
        criticalRange: ">=300",
        resultDescription: "轻度升高"
      }
    ]
  });
};

/**
 * 表格请求
 */
const getTableListApi = async () => {
  if (!props.sampleData?.id) {
    return Promise.resolve({ code: 0, data: [] });
  }
  const res = await hbjydFakeTableApi({
    sampleId: props.sampleData.id,
    testGroupId: props.groupId
  });
  return res;
};

watch(
  () => props.sampleData,
  (newVal) => {
    if (newVal?.id && tableRef.value?.getList) {
      tableRef.value.getList({}, true);
    }
  },
  { immediate: true, deep: true }
);
</script>

<style scoped lang="scss"></style>
