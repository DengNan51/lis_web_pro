<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-26 17:40:41
 * @Description: 质控对比-质控信息页签
-->
<template>
  <div class="h-full w-full flex overflow-hidden">
    <!-- 左侧：表格和图表 -->
    <div class="w-[60%] h-full flex flex-col min-h-0">
      <!-- 上部：表格 -->
      <div class="h-[200px] mb-[12px]">
        <ShowTable ref="tableRef" class="h-full" :columns="columns" :pagination-is-show="false" :get-list-api="getTableListApi" :is-show-selection="true" :row-click-to-select="true" :indexType="false" @handleSelectionChange="handleSelectionChange" />
      </div>
      <!-- 下部：图表 -->
      <div class="flex-1 min-h-0 flex flex-col">
        <div class="flex items-center justify-end p-2">
          <el-button type="primary" size="small" @click="handleSetChartConfig">图表配置</el-button>
        </div>
        <div class="flex-1 border border-[#e5e6eb] rounded-md">
          <Z_echarts ref="chartRef" :chart-data="chartData" />
        </div>
      </div>
    </div>

    <!-- 右侧：动态标签页 -->
    <div class="w-[40%] h-full flex flex-col min-h-0 pl-[12px]">
      <template v-if="selectedQcMaterials.length > 0">
        <div class="flex items-center mb-[12px] overflow-scroll">
          <el-button type="primary" @click="handleOutOfControl">失控处理</el-button>
          <el-button type="primary" :disabled="isEditMode" @click="handleRejudge">全部重新判定</el-button>
          <!-- 详细信息标签页不显示编辑/删除按钮，其他标签页显示 -->
          <template v-if="activeTabName !== '对比信息'">
            <el-button v-if="!isEditMode" type="primary" @click="handleEdit">修改</el-button>
            <el-button v-else type="primary" @click="handleSave">保存</el-button>
            <el-button type="danger" @click="handleDelete">删除</el-button>
          </template>
          <!-- <el-button type="primary" @click="handleSetChartConfig">图表配置</el-button> -->
          <!-- 多选 -->
          <div class="pl-4 flex gap-4 items-center">
            <el-checkbox v-model="outOfIsCal" :true-value="1" :false-value="0">失控数据不参与计算</el-checkbox>
            <el-checkbox v-model="showUnusedData" :true-value="1" :false-value="0">显示不使用质控数据</el-checkbox>
          </div>
        </div>
        <el-tabs v-model="activeTabName" @tab-change="handleTabChange">
          <el-tab-pane class="h-full" v-for="(item, index) in rightTabList" :key="index" :name="item.tabKey" :label="item.name"></el-tab-pane>
        </el-tabs>
        <div class="flex-1 min-h-0">
          <ShowTable ref="compareTableRef" class="h-full" :columns="compareColumns" :pagination-is-show="false" :indexType="activeTabName === '对比信息' ? false : true" :get-list-api="getCompareListApi">
            <!-- 动态表头自定义插槽（详细信息标签页的动态多级表头） -->
            <template v-for="item in headerList" :key="`header-${item.ID}`" v-slot:[`${item.YIQI_PROPS}-header`]>
              <div v-if="activeTabName === '对比信息'" class="text-center">
                <div class="font-bold border-b border-gray-200">{{ item.YIQI }}-{{ item.PH }}-{{ item.CONCENTRATION_LEVEL }}</div>
                <div class="text-sm text-yellow-600 rounded px-1 mt-1">{{ item.PROJECT_NAME }}</div>
              </div>
            </template>

            <!-- 详细信息标签页：动态列的可编辑报告值 -->
            <template v-for="item in headerList" :key="`report-${item.ID}`" v-slot:[`reportValue_${item.ID}`]="{ row, index }">
              <template v-if="activeTabName === '对比信息'">
                <el-input v-if="isEditMode" v-model="row[`reportValue_${item.ID}`]" size="small" />
                <span v-else :class="{ 'text-red-500': row[`reportValue_${item.ID}`] && parseFloat(row[`reportValue_${item.ID}`]) > 30 }">{{ row[`reportValue_${item.ID}`] }}</span>
              </template>
            </template>

            <!-- 非详细信息标签页：可编辑的报告值 -->
            <template #reportValue="{ row, index }">
              <template v-if="activeTabName !== '对比信息'">
                <el-input v-if="isEditMode" v-model="row.reportValue" size="small" />
                <span v-else :class="{ 'text-red-500': row.reportValue && parseFloat(row.reportValue) > 30 }">{{ row.reportValue }}</span>
              </template>
            </template>

            <!-- 非详细信息标签页：可编辑的定性描述 -->
            <template #qualitativeDescription="{ row, index }">
              <template v-if="activeTabName !== '对比信息'">
                <el-input v-if="isEditMode" v-model="row.qualitativeDescription" size="small" />
                <span v-else>{{ row.qualitativeDescription }}</span>
              </template>
            </template>

            <!-- 非详细信息标签页：可编辑的备注 -->
            <template #remark="{ row, index }">
              <template v-if="activeTabName !== '对比信息'">
                <el-input v-if="isEditMode" v-model="row.remark" size="small" />
                <span v-else>{{ row.remark }}</span>
              </template>
            </template>

            <!-- 质控状态：用 el-tag 显示 -->
            <template #qcStatus="{ row, index }">
              <el-tag v-if="row.qcStatus === '在控'" type="success" size="small">在控</el-tag>
              <el-tag v-else-if="row.qcStatus === '警告'" type="warning" size="small">警告</el-tag>
              <el-tag v-else-if="row.qcStatus === '失控'" type="danger" size="small">失控</el-tag>
              <el-tag v-else type="info" size="small">{{ row.qcStatus }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </template>
      <el-empty v-else description="请勾选左侧质控物" />
    </div>

    <!-- Z图配置弹框 -->
    <DialogEchartsConfig ref="dialogZConfigRef" config-type="z" title="Z值图配置" @save="handleSaveZConfig" />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, inject } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Z_echarts from "@/views/zk/echarts/Z_echarts/Z_echarts.vue";
import DialogEchartsConfig from "@/views/zk/echarts/DialogEchartsConfig/DialogEchartsConfig.vue";
import dayjs from "dayjs";
import {
  zkdb_zkxx_getTableList, //质控信息---查询质控信息
  zkdb_zkxx_headerList, //质控信息---质控信息-对比-头信息
  zkdb_zkxx_db_tableList, //质控信息---质控信息-对比-数据(对比信息)
  zkdb_zkxx_getDetailByHeaderId, //质控信息---根据headerid查详情
  zkdb_zkxx_deleteHeaderIdDetail, //质控信息---删除（详情）
  zkdb_zkxx_updateHeaderIdDetail, //质控信息---修改（详情）
  zkdb_zkxx_echartData, //质控信息---质控对比图
  zkdb_zkxx_comparisonDetail //质控对比---质控信息---质控信息-对比-明细
} from "@/api/server/zk/zkdb.js";
const switchZkComp = inject("switchZkComp", null);
const props = defineProps({
  selectedRows: { type: Array, required: true },
  selectedRowIds: { type: Array, required: true }
});

const tableRef = ref();
const chartRef = ref();
const compareTableRef = ref();
// Z图配置弹框引用
const dialogZConfigRef = ref(null);
const activeTabName = ref("对比信息");
const selectedQcMaterials = ref([]); // 选中的质控物
const outOfIsCal = ref(1); // 失控数据不参与计算
const showUnusedData = ref(1); // 显示不使用质控数据
const isEditMode = ref(false); // 是否处于编辑模式
const excludeOutOfControl = ref(false); // 失控数据不参与计算
const headerList = ref([]); // 后端返回的动态表头列表
const tabList = ref([]); // 后端返回的标签页列表

// 图表数据（Y轴使用1-7范围）
// 注意：echartsConfig 配置信息来源于后端，刷新页面后会重新从后端获取，前端保存只是临时修改
const chartData = ref({
  // Y轴数据（1-7范围）
  yAxisData: [
    { label: "-3SD", value: 1, color: "#ff0000" },
    { label: "-2SD", value: 2, color: "#ff9900" },
    { label: "-1SD", value: 3, color: "#666666" },
    { label: "靶值", value: 4, color: "#00cc00" },
    { label: "+1SD", value: 5, color: "#666666" },
    { label: "+2SD", value: 6, color: "#ff9900" },
    { label: "+3SD", value: 7, color: "#ff0000" }
  ],
  // 水平参考线
  markLines: [
    { label: "+3SD", value: 7, color: "#ff0000" },
    { label: "+2SD", value: 6, color: "#ff9900" },
    { label: "+1SD", value: 5, color: "#999999" },
    { label: "靶值", value: 4, color: "#00cc00" },
    { label: "-1SD", value: 3, color: "#999999" },
    { label: "-2SD", value: 2, color: "#ff9900" },
    { label: "-3SD", value: 1, color: "#ff0000" }
  ],
  // 折线系列数据
  series: [],
  // echartsConfig: 从后端获取的配置信息（刷新页面后会重新获取）
  echartsConfig: {
    xAxisType: "date",
    showSplitLine: false,
    showLine: true,
    showSymbol: true,
    connectNulls: false,
    showVerticalLine: false,
    verticalLineColor: "#2E7D32"
  }
});

// 左侧表格列配置
const columns = [
  { prop: "sequence", label: "行号", width: 55 },
  { prop: "instrumentModule", label: "仪器-模块", minWidth: 120 },
  { prop: "qcMaterialName", label: "仪器质控物", minWidth: 120 },
  { prop: "concentrationName", label: "浓度", minWidth: 100 },
  { prop: "manufacturer", label: "厂家", minWidth: 120 },
  { prop: "batchNumber", label: "批号", minWidth: 100 },
  { prop: "batchValidity", label: "批号有效期", minWidth: 120, format: (row) => dayjs(row.batchValidity).format("YYYY-MM-DD") },
  { prop: "batchStartDate", label: "批号开始使用日期", minWidth: 140, format: (row) => dayjs(row.batchStartDate).format("YYYY-MM-DD") },
  { prop: "batchEndDate", label: "批号截至期", minWidth: 120, format: (row) => dayjs(row.batchEndDate).format("YYYY-MM-DD") },
  { prop: "itemName", label: "项目名称", minWidth: 120 },
  { prop: "itemShortName", label: "项目简称", minWidth: 100 }
];

// 对比信息表格列配置（动态生成）
const compareColumns = computed(() => {
  if (activeTabName.value !== "对比信息") {
    return [
      { prop: "receiveDate", label: "接收日期", minWidth: 120 },
      { prop: "receiveTime", label: "接收时间", minWidth: 120 },
      { prop: "reportValue", label: "报告值", minWidth: 120 },
      { prop: "originalInstrumentResult", label: "仪器原始结果", minWidth: 100 },
      { prop: "targetValue", label: "靶值", minWidth: 100 },
      { prop: "sdValue", label: "标准差", minWidth: 100 },
      { prop: "cvValue", label: "CV", minWidth: 100 },
      { prop: "allowedCv", label: "允许C", minWidth: 100 },
      { prop: "teaValue", label: "TEa", minWidth: 100 },
      { prop: "allowedTea", label: "允许TEa", minWidth: 100 },
      { prop: "calculatedTargetValue", label: "计算靶值", minWidth: 100 },
      { prop: "calculatedSd", label: "计算SD", minWidth: 100 },
      { prop: "calculatedCv", label: "计算CV", minWidth: 100 },
      { prop: "qcStatus", label: "质控状态", minWidth: 100 },
      { prop: "outOfControlRule", label: "失控规则", minWidth: 100 },
      { prop: "qualitativeDescription", label: "定性描述", minWidth: 100 },
      { prop: "operator", label: "操作者", minWidth: 100 },
      { prop: "remark", label: "备注", minWidth: 100 }
    ];
  }
  const fixedHeader = [{ prop: "receiveTime", label: "接收时间", minWidth: 100 }];
  // 动态内容 使用后端返回的 headerList
  const dynamicHeader = headerList.value.map((item, index) => {
    return {
      prop: item.YIQI_PROPS,
      headerClassName: `batch-header-batch${index + 1}`,
      label: `${item.YIQI}-${item.PH}-${item.CONCENTRATION_LEVEL}`, // 这个label会被插槽替换
      minWidth: 200,
      children: item.CHILDREN.map((child) => ({
        ...child,
        minWidth: 100
      }))
    };
  });
  console.log(dynamicHeader, "dynamicHeader");
  return [
    // 多级表头：将相关字段分组到"对比信息"下
    ...fixedHeader,
    ...dynamicHeader
  ];
});

// 右侧标签页列表
const rightTabList = computed(() => {
  const fixedList = [
    {
      name: "对比信息",
      tabKey: "对比信息",
      id: null
    }
  ];
  // 使用后端返回的标签页列表
  const dynamicList = tabList.value.map((item) => {
    return {
      name: `${item.itemName}-${item.instrumentName}-${item.concentrationName}-${item.batchNumber}`, // 浓度+批号
      tabKey: String(item.id),
      id: item.id,
      ...item
    };
  });
  return [...fixedList, ...dynamicList];
});
//标签页切换
const handleTabChange = (tabName) => {
  console.log(tabName, "wrwrwerwr");
  // 切换标签页时退出编辑模式
  isEditMode.value = false;
  getRightTableList();
};
/**
 * 获取左侧表格数据（质控信息详情）
 */
const getTableListApi = async (params) => {
  console.log(props.selectedRowIds, "props.selectedRowIds");
  if (!props.selectedRowIds || props.selectedRowIds.length === 0) {
    return { code: 200, data: { records: [], total: 0 } };
  }
  const queryParams = {
    materialItemIds: props.selectedRowIds
  };

  const res = await zkdb_zkxx_getTableList(queryParams);
  // 添加序号
  if (res && res.data) {
    res.data.sequence = 1;
  }
  return res;
};

/**
 * 获取对比信息表格数据
 * 详细信息标签页调用对比信息接口
 * 其他标签页调用质控详情接口（根据id）
 */
const getCompareListApi = async (params) => {
  const { tabName, qcMaterialId, selectedMaterialBatchIds } = params;

  if (!selectedMaterialBatchIds || selectedMaterialBatchIds.length === 0) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  // 详细信息标签页：调用对比数据接口
  if (tabName === "对比信息") {
    const queryParams = {
      outOfIsCal: outOfIsCal.value,
      showUnusedData: showUnusedData.value,
      materialBatchIds: selectedMaterialBatchIds
    };
    const res = await zkdb_zkxx_db_tableList(queryParams);
    console.log(res, "ress");

    return res;
  }

  // 其他标签页：调用质控详情接口（根据headerid查询）
  if (!qcMaterialId) {
    return { code: 200, data: { records: [], total: 0 } };
  }

  const queryParams = {
    outOfIsCal: outOfIsCal.value,
    showUnusedData: showUnusedData.value,
    matItemPeriodDetailId: qcMaterialId
  };
  const res = await zkdb_zkxx_comparisonDetail(queryParams);
  return res;
};

/**
 * 获取对比信息（Mock）- 详细信息标签页的动态列数据
 */
const getCompareInfoMock = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // 根据勾选的质控物动态生成数据
      const mockData = [
        {
          id: 1,
          acceptTime: "2025-11-11 11:00:00"
        },
        {
          id: 2,
          acceptTime: "2025-11-11 14:30:00"
        },
        {
          id: 3,
          acceptTime: "2025-11-11 18:00:00"
        }
      ];

      // 为每条数据动态添加勾选质控物对应的列数据
      const enrichedData = mockData.map((row, rowIndex) => {
        const newRow = { ...row };
        selectedQcMaterials.value.forEach((qc) => {
          // 为每个质控物生成对应的列数据
          newRow[`reportValue_${qc.id}`] = (Math.random() * 10 + 30).toFixed(0); // 随机报告值
          newRow[`targetValue_${qc.id}`] = "35.00"; // 靶值
          newRow[`acceptTime_${qc.id}`] = `${11 + rowIndex}:00:00`; // 接收时间
        });
        return newRow;
      });

      resolve({
        code: 200,
        data: {
          records: enrichedData,
          total: enrichedData.length
        }
      });
    }, 200);
  });
};

/**
 * 获取质控详情（Mock）
 */
const getQcDetailMock = async (params) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const mockData = [
        {
          id: 1,
          acceptTime: "2025-08-26 15:25:00",
          reportValue: "45.2",
          originalValue: "45.0",
          targetValue: "45.5",
          stdDev: "1.2",
          cv: "2.6",
          allowC: "3.0",
          tea: "5.0",
          allowTea: "6.0",
          calcTargetValue: "45.3",
          calcSD: "1.1",
          calcCV: "2.4",
          qcStatus: "在控",
          outOfControlRule: "-",
          qualitativeDescription: "正常",
          operator: "张三",
          remark: ""
        },
        {
          id: 2,
          acceptTime: "2025-08-27 16:30:00",
          reportValue: "44.8",
          originalValue: "44.6",
          targetValue: "45.5",
          stdDev: "1.3",
          cv: "2.9",
          allowC: "3.0",
          tea: "5.5",
          allowTea: "6.0",
          calcTargetValue: "45.1",
          calcSD: "1.2",
          calcCV: "2.7",
          qcStatus: "警告",
          outOfControlRule: "12S",
          qualitativeDescription: "接近上限",
          operator: "李四",
          remark: "需注意"
        },
        {
          id: 3,
          acceptTime: "2025-08-28 10:15:00",
          reportValue: "52.5",
          originalValue: "52.3",
          targetValue: "45.5",
          stdDev: "2.1",
          cv: "4.5",
          allowC: "3.0",
          tea: "8.0",
          allowTea: "6.0",
          calcTargetValue: "45.2",
          calcSD: "2.0",
          calcCV: "4.4",
          qcStatus: "失控",
          outOfControlRule: "13S",
          qualitativeDescription: "超出控制限",
          operator: "王五",
          remark: "需重新检测"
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
const handleSelectionChange = async (selection) => {
  selectedQcMaterials.value = selection;
  console.log(selectedQcMaterials.value, "selectedQcMaterials.value");
  if (selection.length === 0) {
    // 未勾选时清空数据
    tabList.value = [];
    headerList.value = [];
    chartData.value.series = [];
    activeTabName.value = "对比信息";
    return;
  }

  // 获取勾选的ids
  const selectedIds = selection.map((item) => item.id);
  const materialBatchIds = selection.map((item) => item.materialBatchId);

  // 调用接口获取标签页列表和表头列表
  await getTabListAndHeaderList(materialBatchIds);

  // 调用接口更新图表数据
  await updateChartData(materialBatchIds);

  // 重置为详细信息标签页
  activeTabName.value = "对比信息";

  // 刷新右侧表格数据
  getRightTableList();
};
const getRightTableList = async () => {
  // 根据当前标签页查找对应的数据
  const currentTab = rightTabList.value.find((tab) => tab.tabKey === activeTabName.value);

  // 获取勾选数据的materialBatchId合集数组
  const selectedMaterialBatchIds = selectedQcMaterials.value.map((item) => item.materialBatchId).filter((id) => id !== undefined && id !== null);

  await compareTableRef.value?.getList({
    tabName: activeTabName.value,
    qcMaterialId: currentTab?.id,
    selectedMaterialBatchIds: selectedMaterialBatchIds
  });
};
/**
 * 获取标签页列表和表头列表
 */
const getTabListAndHeaderList = async (materialBatchIds) => {
  if (!materialBatchIds || materialBatchIds.length === 0) {
    tabList.value = [];
    headerList.value = [];
    return;
  }

  const queryParams = {
    outOfIsCal: outOfIsCal.value,
    showUnusedData: showUnusedData.value,
    materialBatchIds: materialBatchIds
  };

  const res = await zkdb_zkxx_headerList(queryParams);
  if (res && res.data) {
    // 后端返回的数据就是标签页列表，同时包含表头信息
    tabList.value = res.data || [];

    // 处理表头列表，构建动态列配置
    headerList.value = res.data.map((item) => ({
      YIQI: item.instrumentName,
      YIQI_PROPS: `batch${item.id}`,
      ID: item.id,
      PH: item.batchNumber,
      CONCENTRATION_LEVEL: item.concentrationName,
      PROJECT_NAME: item.itemName,
      CHILDREN: (item.fields || []).map((field) => ({
        prop: `${field.field}_${item.id}`, //_${item.id}
        label: field.fieldName,
        minWidth: 100
      }))
    }));
  }
};

/**
 * 更新图表数据
 */
const updateChartData = async (materialBatchIds) => {
  if (!materialBatchIds || materialBatchIds.length === 0) {
    chartData.value.series = [];
    return;
  }

  const queryParams = {
    materialBatchIds: materialBatchIds
  };

  const res = await zkdb_zkxx_echartData(queryParams);
  console.log("res---------", res);
  if (res && res.data) {
    // 后端返回的图表数据，根据实际格式处理
    // 这里假设后端返回的格式与当前chartData结构兼容
    if (res.data.series) {
      chartData.value.series = res.data.series;
    }
    // 如果后端还返回了其他配置，也一并更新
    if (res.data.yAxisData) {
      chartData.value.yAxisData = res.data.yAxisData;
    }
    if (res.data.markLines) {
      chartData.value.markLines = res.data.markLines;
    }
  }
};

/**
 * 生成模拟Z图数据（Y轴值使用1-7范围，包含date和batch）
 */
const generateMockData = () => {
  const baseDate = new Date("2025-01-01");
  return Array.from({ length: 10 }, (_, i) => {
    const currentDate = new Date(baseDate);
    currentDate.setDate(currentDate.getDate() + i);

    // 有些点为null
    if (Math.random() > 0.2) {
      const rand = Math.random();
      let value;
      let status;

      // 生成1-7范围的值
      if (rand < 0.7) {
        // 70% 在控：3-5
        value = 3.5 + Math.random() * 1.5;
        status = "在控";
      } else if (rand < 0.9) {
        // 20% 警告：2-3 或 5-6
        value = Math.random() < 0.5 ? 2 + Math.random() : 5 + Math.random();
        status = "警告";
      } else {
        // 10% 失控：1-2 或 6-7
        value = Math.random() < 0.5 ? 1 + Math.random() : 6 + Math.random();
        status = "失控";
      }

      return {
        value: parseFloat(value.toFixed(1)),
        date: currentDate.toISOString().substring(0, 10),
        batch: i + 1,
        name: ["张三", "李四", "王五", "赵六"][Math.floor(Math.random() * 4)],
        status: status
      };
    } else {
      return null;
    }
  }).filter((item) => item !== null); // 过滤掉null值
};

/**
 * 进入编辑模式
 */
const handleEdit = () => {
  isEditMode.value = true;
};

/**
 * 保存修改（仅非详细信息标签页）
 */
const handleSave = async () => {
  if (activeTabName.value === "对比信息") {
    return;
  }

  const tableData = compareTableRef.value?.tableData || [];
  if (tableData.length === 0) {
    return;
  }

  // 构建更新数据
  const updateList = tableData.map((row) => ({
    id: row.id,
    measuredValue: parseFloat(row.reportValue) || 0
  }));

  try {
    await zkdb_zkxx_updateHeaderIdDetail(updateList);
    import("element-plus").then(({ ElMessage }) => {
      ElMessage.success("保存成功");
    });
    isEditMode.value = false;
    getRightTableList();
  } catch (error) {
    console.error("保存失败:", error);
  }
};
const handleRejudge = () => {
  // TODO: 调用重新判定接口
  console.log("重新判定");
};
/**
 * 导出
 */
const handleExport = () => {
  // TODO: 调用导出接口
  console.log("导出");
};

/**
 * 设置图表配置
 */
const handleSetChartConfig = () => {
  if (chartData.value.series.length > 0) {
    dialogZConfigRef.value?.open(chartData.value.echartsConfig);
  } else {
    // 使用 Element Plus 的 ElMessage
    import("element-plus").then(({ ElMessage }) => {
      ElMessage.warning("请先勾选质控物");
    });
  }
};

/**
 * 保存Z图配置
 */
const handleSaveZConfig = (config) => {
  chartData.value.echartsConfig = { ...config };
  // 使用 Element Plus 的 ElMessage
  import("element-plus").then(({ ElMessage }) => {
    ElMessage.success("Z图配置已保存");
  });
};

/**
 * 失控处理
 */
const handleOutOfControl = () => {
  const tableData = compareTableRef.value?.tableData || [];
  if (tableData.length === 0) {
    ElMessage.warning("没有需要处理的数据");
    return;
  }
  // 提取表格数据中的 resultId 数组
  const insQcPeriodResultIds = tableData.filter((item) => item.id).map((item) => item.id);
  // 跳转到失控处理页面，携带 resultId 数组
  if (switchZkComp) {
    switchZkComp("/skcl", { insQcPeriodResultIds });
  } else {
    ElMessage.warning("无法跳转到失控处理页面");
  }
  console.log("失控处理");
};

/**
 * 删除（仅非详细信息标签页）
 */
const handleDelete = async () => {
  if (activeTabName.value === "对比信息") {
    return;
  }

  const tableData = compareTableRef.value?.tableData || [];
  const selectedRows = compareTableRef.value?.elTableRef?.getSelectionRows() || [];

  if (selectedRows.length === 0) {
    import("element-plus").then(({ ElMessage }) => {
      ElMessage.warning("请先选择要删除的数据");
    });
    return;
  }

  try {
    await import("element-plus").then(async ({ ElMessageBox, ElMessage }) => {
      await ElMessageBox.confirm("确认删除选中的数据？", "提示", {
        type: "warning",
        confirmButtonText: "确定",
        cancelButtonText: "取消"
      });

      // 批量删除
      for (const row of selectedRows) {
        await zkdb_zkxx_deleteHeaderIdDetail({ id: row.id });
      }

      ElMessage.success("删除成功");
      getRightTableList();
    });
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除失败:", error);
    }
  }
};

const refreshTable = () => {
  // 清空选中数据
  selectedQcMaterials.value = [];
  tabList.value = [];
  headerList.value = [];
  isEditMode.value = false;

  // 刷新表格
  tableRef.value?.getList({}, true); // 质控物信息
  activeTabName.value = "对比信息";
};

watch(
  () => props.selectedRowIds,
  (newVal) => {
    refreshTable();
  },
  { immediate: true }
);

watch(
  () => [outOfIsCal.value, showUnusedData.value],
  async () => {
    if (!selectedQcMaterials.value || selectedQcMaterials.value.length === 0) {
      return;
    }

    const materialBatchIds = selectedQcMaterials.value.map((item) => item.materialBatchId).filter((id) => id !== undefined && id !== null);
    await getTabListAndHeaderList(materialBatchIds);
    // await updateChartData(materialBatchIds);

    const currentTab = rightTabList.value.find((tab) => tab.tabKey === activeTabName.value);
    if (!currentTab) {
      activeTabName.value = "对比信息";
    }
    getRightTableList();
  }
);

onMounted(() => {
  refreshTable();
});
</script>

<style scoped lang="scss">
// 动态批号列表头背景色（斑马色相间效果）
:deep(.el-table) {
  // 批号1 - 绿色背景
  .batch-header-batch1.el-table__cell {
    background-color: #e8f5e9 !important;
  }

  // 批号2 - 橙色背景
  .batch-header-batch2.el-table__cell {
    background-color: #fff3e0 !important;
  }

  // 批号3 - 粉色背景
  .batch-header-batch3.el-table__cell {
    background-color: #fce4ec !important;
  }

  // 批号4 - 蓝色背景
  .batch-header-batch4.el-table__cell {
    background-color: #e3f2fd !important;
  }

  // 批号5 - 紫色背景
  .batch-header-batch5.el-table__cell {
    background-color: #f3e5f5 !important;
  }

  // 批号6 - 青色背景
  .batch-header-batch6.el-table__cell {
    background-color: #e0f2f1 !important;
  }

  // 批号7 - 黄色背景
  .batch-header-batch7.el-table__cell {
    background-color: #fff9c4 !important;
  }

  // 批号8 - 灰蓝背景
  .batch-header-batch8.el-table__cell {
    background-color: #eceff1 !important;
  }

  // 批号9 - 浅红背景
  .batch-header-batch9.el-table__cell {
    background-color: #ffebee !important;
  }

  // 批号10 - 浅绿背景
  .batch-header-batch10.el-table__cell {
    background-color: #f1f8e9 !important;
  }

  // 更多批号可以继续添加，或使用循环颜色
  // 批号11+ 循环使用前10个颜色
  @for $i from 11 through 50 {
    $color-index: ($i - 1) % 10 + 1;
    .batch-header-batch#{$i}.el-table__cell {
      @if $color-index == 1 {
        background-color: #e8f5e9 !important;
      } @else if $color-index == 2 {
        background-color: #fff3e0 !important;
      } @else if $color-index == 3 {
        background-color: #fce4ec !important;
      } @else if $color-index == 4 {
        background-color: #e3f2fd !important;
      } @else if $color-index == 5 {
        background-color: #f3e5f5 !important;
      } @else if $color-index == 6 {
        background-color: #e0f2f1 !important;
      } @else if $color-index == 7 {
        background-color: #fff9c4 !important;
      } @else if $color-index == 8 {
        background-color: #eceff1 !important;
      } @else if $color-index == 9 {
        background-color: #ffebee !important;
      } @else if $color-index == 10 {
        background-color: #f1f8e9 !important;
      }
    }
  }
}
</style>
