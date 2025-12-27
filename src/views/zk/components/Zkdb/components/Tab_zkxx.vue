<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 17:40:41
 * @Description: 质控对比-质控信息页签
-->
<template>
  <div class="h-full w-full flex overflow-hidden gap-[12px]">
    <!-- 左侧：表格和图表 -->
    <div class="flex-1 h-full flex flex-col min-h-0">
      <!-- 上部：表格 -->
      <div class="h-[200px] mb-[12px]">
        <ShowTable
          ref="tableRef"
          class="h-full"
          :columns="columns"
          :pagination-is-show="false"
          :get-list-api="getTableListApi"
          :is-show-selection="true"
          @handleSelectionChange="handleSelectionChange"
        />
      </div>
      <!-- 下部：图表 -->
      <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md">
        <Z_echarts ref="chartRef" :chart-data="chartData" />
      </div>
    </div>

    <!-- 右侧：动态标签页 -->
    <div class="w-[50%] h-full flex flex-col min-h-0">
      <div class="flex items-center gap-2 mb-[12px]">
        <el-button type="primary" @click="handleSave">保存</el-button>
        <el-button type="primary" @click="handleExport">导出</el-button>
        <el-button plain @click="handleOutOfControl">失控处理</el-button>
        <el-button type="danger" plain @click="handleDelete">删除</el-button>
        <div class="flex-1"></div>
        <el-checkbox v-model="excludeOutOfControl">失控数据不参与计算</el-checkbox>
      </div>
      <el-tabs v-model="activeTabName" class="flex-1 flex flex-col min-h-0">
        <el-tab-pane label="对比信息" name="compare" class="h-full">
          <div class="h-full overflow-hidden flex flex-col">
            <!-- 动态质控物信息卡片 -->
            <div v-if="selectedQcMaterials.length > 0" class="flex gap-[12px] mb-[12px]">
              <div
                v-for="(item, index) in selectedQcMaterials"
                :key="index"
                class="flex-1 border border-[#e5e6eb] rounded-md p-[8px]"
              >
                <div class="text-[12px] font-semibold mb-[4px]">{{ item.name }}</div>
                <div class="text-[11px] text-[#666]">
                  <div>批号：{{ item.batchNo }}</div>
                  <div>浓度：{{ item.concentration }}</div>
                </div>
              </div>
            </div>
            <!-- 对比信息表格 -->
            <div class="flex-1 min-h-0">
              <ShowTable
                ref="compareTableRef"
                class="h-full"
                :columns="compareColumns"
                :pagination-is-show="false"
                :get-list-api="getCompareListApi"
              />
            </div>
          </div>
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Z_echarts from "@/views/zk/echarts/Z_echarts/Z_echarts.vue";

const props = defineProps({
  selectedRow: { type: Object, required: true }
});

const tableRef = ref();
const chartRef = ref();
const compareTableRef = ref();
const activeTabName = ref("compare");
const selectedQcMaterials = ref([]);
const excludeOutOfControl = ref(false);

// 图表数据
const chartData = ref({
  xAxisData: ["1", "2", "3", "4", "5", "6", "7", "8"],
  series: [
    {
      name: "在控",
      data: [6.654, 5.654, 5.654, 6.654, null, null, null, null],
      color: "#5470c6"
    },
    {
      name: "警告",
      data: [null, null, null, null, 6.654, 5.654, null, null],
      color: "#fac858"
    },
    {
      name: "失控",
      data: [null, null, null, null, null, null, 5.654, 6.654],
      color: "#ee6666"
    },
    {
      name: "质控物1",
      data: [6.654, 5.654, 5.654, 6.654, 6.654, 5.654, 5.654, 6.654],
      color: "#91cc75"
    },
    {
      name: "质控物2",
      data: [6.654, 5.654, 5.654, 6.654, 6.654, 5.654, 5.654, 6.654],
      color: "#73c0de"
    }
  ]
});

// 左侧表格列配置
const columns = [
  { prop: "sequence", label: "行号", width: 80 },
  { prop: "instrumentModel", label: "仪器-模块", minWidth: 120 },
  { prop: "instrumentSerial", label: "仪器序列号", minWidth: 120 },
  { prop: "concentration", label: "浓度", minWidth: 100 },
  { prop: "manufacturer", label: "厂商", minWidth: 120 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 120 },
  { prop: "itemCode", label: "项目标码", minWidth: 120 },
  { prop: "qcBatchNo", label: "质控批号", minWidth: 120 }
];

// 对比信息表格列配置（动态生成）
const compareColumns = computed(() => {
  const baseColumns = [
    { prop: "sequence", label: "行号", width: 80 },
    { prop: "acceptDate", label: "接收日期", minWidth: 120 },
    { prop: "acceptTime", label: "接收时间", minWidth: 100 }
  ];

  // 根据勾选的质控物动态添加列
  selectedQcMaterials.value.forEach((item, index) => {
    const prefix = `qc${index + 1}`;
    baseColumns.push(
      { prop: `${prefix}InstrumentName`, label: `仪器名称`, minWidth: 120 },
      { prop: `${prefix}ItemName`, label: `项目名称`, minWidth: 120 },
      { prop: `${prefix}BatchNo`, label: `批号+浓度`, minWidth: 120 },
      { prop: `${prefix}TargetValue`, label: `靶值`, minWidth: 100 },
      { prop: `${prefix}Bias`, label: `偏倚`, minWidth: 100 }
    );
  });

  return baseColumns;
});

/**
 * 获取左侧表格数据（Mock）
 */
const getTableListApi = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          sequence: 1,
          instrumentModel: "AU5800-1",
          instrumentSerial: "AU5800001",
          concentration: "L1",
          manufacturer: "BIO-RAD",
          batchNo: "20231001",
          itemName: "ALT",
          itemCode: "ALT",
          qcBatchNo: "QC20231001"
        },
        {
          id: 2,
          sequence: 2,
          instrumentModel: "AU5800-2",
          instrumentSerial: "AU5800002",
          concentration: "L2",
          manufacturer: "BIO-RAD",
          batchNo: "20231002",
          itemName: "ALT",
          itemCode: "ALT",
          qcBatchNo: "QC20231002"
        },
        {
          id: 3,
          sequence: 3,
          instrumentModel: "AU5800-1",
          instrumentSerial: "AU5800001",
          concentration: "L1",
          manufacturer: "BIO-RAD",
          batchNo: "20231003",
          itemName: "AST",
          itemCode: "AST",
          qcBatchNo: "QC20231003"
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
};

/**
 * 获取对比信息表格数据（Mock）
 */
const getCompareListApi = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          sequence: 1,
          acceptDate: "2025-08-26",
          acceptTime: "15:25:00",
          qc1InstrumentName: "AU5800-1",
          qc1ItemName: "ALT",
          qc1BatchNo: "20231001-L1",
          qc1TargetValue: "45.2",
          qc1Bias: "0.3",
          qc2InstrumentName: "AU5800-2",
          qc2ItemName: "ALT",
          qc2BatchNo: "20231002-L2",
          qc2TargetValue: "46.1",
          qc2Bias: "-0.2"
        },
        {
          id: 2,
          sequence: 2,
          acceptDate: "2025-08-27",
          acceptTime: "16:30:00",
          qc1InstrumentName: "AU5800-1",
          qc1ItemName: "ALT",
          qc1BatchNo: "20231001-L1",
          qc1TargetValue: "44.8",
          qc1Bias: "0.5",
          qc2InstrumentName: "AU5800-2",
          qc2ItemName: "ALT",
          qc2BatchNo: "20231002-L2",
          qc2TargetValue: "45.9",
          qc2Bias: "0.1"
        },
        {
          id: 3,
          sequence: 3,
          acceptDate: "2025-08-28",
          acceptTime: "10:15:00",
          qc1InstrumentName: "AU5800-1",
          qc1ItemName: "ALT",
          qc1BatchNo: "20231001-L1",
          qc1TargetValue: "45.5",
          qc1Bias: "-0.1",
          qc2InstrumentName: "AU5800-2",
          qc2ItemName: "ALT",
          qc2BatchNo: "20231002-L2",
          qc2TargetValue: "46.3",
          qc2Bias: "0.4"
        }
      ];

      resolve({
        code: 200,
        data: {
          records: mockData,
          total: mockData.length
        }
      });
    }, 200);
  });
};

/**
 * 处理表格勾选变化
 */
const handleSelectionChange = (selection) => {
  selectedQcMaterials.value = selection.map((item) => ({
    name: `${item.instrumentModel}`,
    batchNo: item.batchNo,
    concentration: item.concentration
  }));

  // TODO: 根据勾选项调用接口更新图表数据
  updateChartData(selection);
};

/**
 * 更新图表数据
 */
const updateChartData = (selection) => {
  // TODO: 根据勾选的数据调用接口获取图表数据
  console.log("更新图表数据", selection);
};

/**
 * 保存
 */
const handleSave = () => {
  // TODO: 调用保存接口
  console.log("保存");
};

/**
 * 导出
 */
const handleExport = () => {
  // TODO: 调用导出接口
  console.log("导出");
};

/**
 * 失控处理
 */
const handleOutOfControl = () => {
  // TODO: 调用失控处理接口
  console.log("失控处理");
};

/**
 * 删除
 */
const handleDelete = () => {
  // TODO: 调用删除接口
  console.log("删除");
};

const refreshTable = () => {
  tableRef.value?.getList({}, true);
  compareTableRef.value?.getList({}, true);
};

watch(
  () => props.selectedRow,
  (newVal) => {
    if (newVal && newVal.id) {
      refreshTable();
    }
  },
  { immediate: true }
);

onMounted(() => {
  refreshTable();
});
</script>

<style scoped lang="scss"></style>
