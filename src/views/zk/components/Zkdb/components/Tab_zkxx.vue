<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 17:40:41
 * @Description: 质控对比-质控信息页签
-->
<template>
  <div class="h-full w-full flex overflow-hidden gap-[12px]">
    <!-- 左侧：表格和图表 -->
    <div class="w-[60%] h-full flex flex-col min-h-0">
      <!-- 上部：表格 -->
      <div class="h-[200px] mb-[12px]">
        <ShowTable ref="tableRef" class="h-full" :columns="columns" :pagination-is-show="false" :get-list-api="getTableListApi" :is-show-selection="true" @handleSelectionChange="handleSelectionChange" />
      </div>
      <!-- 下部：图表 -->
      <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md">
        <Z_echarts ref="chartRef" :chart-data="chartData" />
      </div>
    </div>

    <!-- 右侧：动态标签页 -->
    <div class="w-[40%] h-full flex flex-col min-h-0">
      <div class="flex items-center gap-2 mb-[12px]">
        <el-button type="primary" @click="handleSave">保存</el-button>
        <el-button type="primary" @click="handleExport">导出</el-button>
        <el-button plain @click="handleOutOfControl">失控处理</el-button>
        <el-button type="danger" plain @click="handleDelete">删除</el-button>
        <div class="flex-1"></div>
        <!-- 多选 -->
        <el-checkbox-group v-model="selectedQcMaterials">
          <el-checkbox label="失控数据不参与计算" value="1"></el-checkbox>
          <el-checkbox label="示不使用质控数据" value="2"></el-checkbox>
        </el-checkbox-group>
      </div>
      <el-tabs v-model="activeTabName" @change="handleTabChange">
        <el-tab-pane class="h-full" v-for="(item, index) in rightTabList" :key="index" :label="item.name"></el-tab-pane>
      </el-tabs>
      <div class="flex-1 min-h-0">
        <ShowTable ref="compareTableRef" class="h-full" :columns="compareColumns" :pagination-is-show="false" :get-list-api="getCompareListApi" />
      </div>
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
const activeTabName = ref("详细信息"); //
const selectedQcMaterials = ref([]); //选中的质控物
const excludeOutOfControl = ref(false); //失控数据不参与计算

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
  if (activeTabName.value !== "详细信息") {
    return [
      { prop: "index", label: "行号", width: 80 },
      { prop: "acceptDate", label: "接收日期", minWidth: 120 },
      { prop: "acceptTime", label: "接收时间", minWidth: 100 },
      { prop: "itemName", label: "项目名称", minWidth: 100 },
      { prop: "itemShortName", label: "项目简称", minWidth: 100 },
      { prop: "reportValue", label: "质控数据", minWidth: 100 },
      { prop: "use", label: "使用", minWidth: 100 },
      { prop: "targetValue", label: "靶值", minWidth: 100 }
    ];
  }
  const fixedHeader = [
    { prop: "sequence", label: "行号", width: 80 },
    { prop: "acceptDate", label: "接收日期", minWidth: 120 },
    { prop: "acceptTime", label: "接收时间", minWidth: 100 }
  ];
  //动态内容 后端返回
  let headerList = [
    {
      YIQI: "仪器1",
      YIQI_PROPS: "batch1",
      ID: 1,
      PH: "批号1",
      CONCENTRATION_LEVEL: "浓度水平1",
      CHILDREN: [
        { prop: `reportValue_1`, label: "报告值", width: 100 },
        { prop: `targetValue_1`, label: "靶值", width: 100 }
      ]
    },
    {
      YIQI: "仪器2",
      YIQI_PROPS: "batch2",
      ID: 2,
      PH: "批号2",
      CONCENTRATION_LEVEL: "浓度水平2",
      CHILDREN: [
        { prop: `reportValue_2`, label: "报告值", width: 100 },
        { prop: `targetValue_2`, label: "靶值", width: 100 }
      ]
    },
    {
      YIQI: "仪器3",
      YIQI_PROPS: "batch3",
      ID: 3,
      PH: "批号3",
      CONCENTRATION_LEVEL: "浓度水平3",
      CHILDREN: [
        { prop: `reportValue_3`, label: "报告值", width: 100 },
        { prop: `targetValue_3`, label: "靶值", width: 100 }
      ]
    }
  ];
  let dynamicHeader = headerList.map((item, index) => {
    return {
      prop: item.YIQI_PROPS,
      headerClassName: `batch-header-batch${item.ID}`,
      label: `${item.YIQI}-${item.PH}-${item.CONCENTRATION_LEVEL}`,
      width: 100,
      children: item.CHILDREN
    };
  });
  return [
    // 多级表头：将相关字段分组到"详细信息"下
    ...fixedHeader,
    ...dynamicHeader,
  ];
});
//右侧标签页列表
const rightTabList = computed(() => {
  let fixedList = [
    {
      name: "详细信息"
    }
  ];
  let dynamicList = selectedQcMaterials.value.map((item) => {
    return {
      name: `${item.concentration}_${item.batchNo}` //浓度+批号
    };
  });
  return [...fixedList, ...dynamicList];
});
//标签页切换
const handleTabChange = (tabName) => {
  console.log(tabName);
  getRightTableList();
};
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
  selectedQcMaterials.value = selection;
  getRightTableList();
  // TODO: 根据勾选项调用接口更新图表数据
  updateChartData(selection);
};
const getRightTableList = async () => {
  await compareTableRef.value?.getList({
    selectedQcMaterials: selectedQcMaterials.value,
    qcMaterialId: selectedQcMaterials.value.find((item) => item.concentration + "_" + item.batchNo === activeTabName.value)?.id || "对比信息"
  });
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
