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
        <ShowTable ref="tableRef" class="h-full" :columns="columns" :pagination-is-show="false" :get-list-api="getTableListApi" :is-show-selection="true" :row-click-to-select="true" :indexType="true" @handleSelectionChange="handleSelectionChange" />
      </div>
      <!-- 下部：图表 -->
      <div class="flex-1 min-h-0 flex flex-col">
        <div class="flex items-center justify-end p-2">
          <el-button type="primary" size="small" :disabled="!chartData?.series?.length" @click="handleSetChartConfig">图表配置</el-button>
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
          <!-- 详细信息标签页不显示编辑/删除按钮，其他标签页显示 -->
          <template v-if="activeTabName !== '对比信息'">
            <!-- <el-button v-if="!isEditMode" type="primary" @click="handleEdit">修改</el-button>
            <el-button v-else type="primary" @click="handleSave">保存</el-button>
            <el-button type="danger" @click="handleDelete">删除</el-button> -->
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
          <ShowTable
            ref="compareTableRef"
            class="h-full"
            :columns="compareColumns"
            :pagination-is-show="false"
            :indexType="activeTabName === '对比信息' ? false : true"
            :get-list-api="getCompareListApi"
            :is-show-selection="activeTabName !== '对比信息'"
            :row-click-to-select="activeTabName !== '对比信息'"
          >
            <!-- 动态表头自定义插槽（详细信息标签页的动态多级表头） -->
            <template v-for="item in headerList" :key="`header-${item.ID}`" v-slot:[`${item.YIQI_PROPS}-header`]>
              <div v-if="activeTabName === '对比信息'" class="text-center" :style="{ backgroundColor: item.COLOR || '#f5f5f5' }">
                <!--<div class="font-bold border-b border-gray-200">{{ item.YIQI }}-{{ item.PH }}-{{ item.CONCENTRATION_LEVEL }}</div>-->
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
                <span v-else :style="{ color: getStatusColor(row?.outOfControlFlag) }">{{ row?.reportValue ?? "" }}</span>
              </template>
            </template>

            <!-- 非详细信息标签页：可编辑的定性描述 -->
            <template #qualitativeDescription="{ row, index }">
              <template v-if="activeTabName !== '对比信息'">
                <el-input v-if="isEditMode" v-model="row.qualitativeDescription" size="small" />
                <span v-else>{{ row.qualitativeDescription }}</span>
              </template>
            </template>
            <!-- 非详细信息标签页：是否使用 -->
            <template #status="{ row, index }">
              <template v-if="activeTabName !== '对比信息'">
                {{ row.status == "0" ? "否" : row.status == "1" ? "是" : "" }}
              </template>
            </template>
            <!-- 非详细信息标签页：可编辑的备注 -->
            <template #remark="{ row, index }">
              <template v-if="activeTabName !== '对比信息'">
                <el-input v-if="isEditMode" v-model="row.remark" size="small" />
                <span v-else>{{ row.remark }}</span>
              </template>
            </template>
            <!-- 质控状态 -->
            <template #outOfControlFlagName="{ row }">
              <span class="px-2 py-1 text-white text-[12px]" :style="{ backgroundColor: getStatusColor(row.outOfControlFlag) }">
                {{ row.outOfControlFlagName }}
              </span>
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
import _ from "lodash";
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
import {
  cjs_getTableList //查询参数设置（设置图的）
} from "@/api/server/zk/Zkjcsjwh";
import LOCAL_DICTS from "@/stores/localDicts.js";
import { useSso } from "@/stores/sso.js";
const switchZkComp = inject("switchZkComp", null);
const props = defineProps({
  selectedRows: { type: Array, required: true },
  selectedRowIds: { type: Array, required: true },
  dateRange: { type: Array, required: true }
});
const ssoStore = useSso();
const orgId = ssoStore.ssoData?.data?.orgId;
const tableRef = ref();
const chartRef = ref();
const compareTableRef = ref();
// Z图配置弹框引用
const dialogZConfigRef = ref(null);
const activeTabName = ref("对比信息");
const selectedQcMaterials = ref([]); // 选中的质控物
const isAdjustingSelection = ref(false); // 程序性取消勾选时抑制重复提示/刷新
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
  // { prop: "sequence", label: "行号", width: 55 },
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
      { prop: "outOfControlFlagName", label: "质控状态", minWidth: 80, slot: "outOfControlFlagName" },
      { prop: "outOfControlRule", label: "失控规则", minWidth: 100 },
      { prop: "qualitativeDescription", label: "定性描述", minWidth: 100 },
      { prop: "status", label: "是否使用", minWidth: 100 },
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
      // name: [item.itemName, item.instrumentName, item.concentrationName, item.batchNumber].filter(Boolean).join("-"), // 浓度+批号
      name: item.itemName, // 浓度+批号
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
 * 默认选中前两条数据
 */
const defaultSelectFirstTwo = () => {
  // 默认勾选并高亮前两条
  if (tableRef.value?.tableData?.length >= 2) {
    const firstRow = tableRef.value?.tableData?.[0];
    const secondRow = tableRef.value?.tableData?.[1];

    // 设置高亮前两条
    tableRef.value?.elTableRef?.setCurrentRow(firstRow);
    tableRef.value?.elTableRef?.setCurrentRow(secondRow);

    // 设置勾选前两条
    tableRef.value?.elTableRef?.toggleRowSelection(firstRow, true);
    tableRef.value?.elTableRef?.toggleRowSelection(secondRow, true);

    // 手动触发选择变化事件
    selectedQcMaterials.value = [firstRow, secondRow];
    handleSelectionChange([firstRow, secondRow]);
  }
};

/**
 * 获取左侧表格数据（质控信息详情）
 */
const getTableListApi = (params) => {
  return new Promise(async (resolve, reject) => {
    console.log(props.selectedRowIds, "props.selectedRowIds");
    if (!props.selectedRowIds || props.selectedRowIds.length === 0) {
      resolve({ code: 200, data: { records: [], total: 0 } });
      return;
    }
    const queryParams = {
      materialItemIds: props.selectedRowIds,
      startDate: props.dateRange?.[0] || "",
      endDate: props.dateRange?.[1] || ""
    };

    const res = await zkdb_zkxx_getTableList(queryParams);
    // 添加序号
    if (res && res.data) {
      res.data.sequence = 1;

      // 数据长度大于等于2时，默认选中前两条
      if (res.data.length >= 2) {
        // 延迟执行选中操作，确保表格已经渲染完成
        setTimeout(() => {
          defaultSelectFirstTwo();
        }, 100);
      }
    }

    resolve(res);
  });
};

// itemIds 来自 iqcComparison/detail，只取 itemId 字段
const getSelectedItemIds = (selection = selectedQcMaterials.value) => {
  return selection
    .map((item) => item?.itemId)
};

/**
 * 获取对比信息表格数据
 * 详细信息标签页调用对比信息接口
 * 其他标签页调用质控详情接口（根据id）
 */
const getCompareListApi = (params) => {
  return new Promise(async (resolve) => {
    const { tabName, qcMaterialId, selectedMaterialBatchIds, itemIds } = params;

    if (!selectedMaterialBatchIds || selectedMaterialBatchIds.length === 0) {
      resolve({ code: 200, data: { records: [], total: 0 } });
      return;
    }

    // 详细信息标签页：调用对比数据接口
    if (tabName === "对比信息") {
      const queryParams = {
        outOfIsCal: outOfIsCal.value,
        showUnusedData: showUnusedData.value,
        materialBatchIds: selectedMaterialBatchIds,
        itemIds: itemIds || [],
        startDate: props.dateRange?.[0] || "",
        endDate: props.dateRange?.[1] || ""
      };
      const res = await zkdb_zkxx_db_tableList(queryParams);
      console.log(res, "ress");

      resolve(res);
      return;
    }

    // 其他标签页：调用质控详情接口（根据headerid查询）
    if (!qcMaterialId) {
      resolve({ code: 200, data: { records: [], total: 0 } });
      return;
    }

    const queryParams = {
      outOfIsCal: outOfIsCal.value,
      showUnusedData: showUnusedData.value,
      insQcMatBathId: qcMaterialId,
      itemIds: itemIds || [],
      startDate: props.dateRange?.[0] || "",
      endDate: props.dateRange?.[1] || ""
    };
    const res = await zkdb_zkxx_comparisonDetail(queryParams);

    resolve(res);
  });
};

/**
 * 处理表格勾选变化
 */
const handleSelectionChange = async (selection) => {
  const MAX_QC_MATERIALS_SELECT_COUNT = 5;

  const safeSelection = Array.isArray(selection) ? selection : [];

  // 程序性取消勾选期间：不要重复弹提示/不要触发接口刷新
  if (isAdjustingSelection.value) {
    selectedQcMaterials.value = safeSelection.slice(0, MAX_QC_MATERIALS_SELECT_COUNT);
    return;
  }

  if (safeSelection.length > MAX_QC_MATERIALS_SELECT_COUNT) {
    ElMessage.warning("最多只能勾选5个质控物");

    isAdjustingSelection.value = true;
    // 直接去掉后面多选的，保留前面5个
    for (let i = MAX_QC_MATERIALS_SELECT_COUNT; i < safeSelection.length; i++) {
      tableRef.value?.elTableRef?.toggleRowSelection(safeSelection[i], false);
    }

    // 在这里直接按“最终保留的前 5 个”刷新数据，避免依赖最后一次 selection-change
    const finalSelection = safeSelection.slice(0, MAX_QC_MATERIALS_SELECT_COUNT);
    selectedQcMaterials.value = finalSelection;
    if (finalSelection.length === 0) {
      tabList.value = [];
      headerList.value = [];
      chartData.value.series = [];
      activeTabName.value = "对比信息";
      isAdjustingSelection.value = false;
      return;
    }

    const materialBatchIds = finalSelection.map((item) => item.materialBatchId);
    const itemIds = getSelectedItemIds(finalSelection);
    await getTabListAndHeaderList(materialBatchIds, itemIds);
    await updateChartData(materialBatchIds, itemIds);
    activeTabName.value = "对比信息";
    getRightTableList();

    setTimeout(() => {
      isAdjustingSelection.value = false;
    }, 200);
    return;
  }

  selectedQcMaterials.value = safeSelection;
  console.log(selectedQcMaterials.value, "selectedQcMaterials.value");
  if (safeSelection.length === 0) {
    // 未勾选时清空数据
    tabList.value = [];
    headerList.value = [];
    chartData.value.series = [];
    activeTabName.value = "对比信息";
    return;
  }

  const materialBatchIds = safeSelection.map((item) => item.materialBatchId);
  const itemIds = getSelectedItemIds(safeSelection);

  await getTabListAndHeaderList(materialBatchIds, itemIds);
  await updateChartData(materialBatchIds, itemIds);

  activeTabName.value = "对比信息";
  getRightTableList();
};
const getRightTableList = async () => {
  const currentTab = rightTabList.value.find((tab) => tab.tabKey === activeTabName.value);

  const selectedMaterialBatchIds = selectedQcMaterials.value.map((item) => item.materialBatchId).filter((id) => id !== undefined && id !== null);

  await compareTableRef.value?.getList({
    tabName: activeTabName.value,
    qcMaterialId: currentTab?.id,
    selectedMaterialBatchIds: selectedMaterialBatchIds,
    itemIds: getSelectedItemIds()
  });
};
/**
 * 获取标签页列表和表头列表
 */
const getTabListAndHeaderList = _.debounce(async (materialBatchIds, itemIds) => {
  if (!materialBatchIds || materialBatchIds.length === 0) {
    tabList.value = [];
    headerList.value = [];
    return;
  }

  const queryParams = {
    outOfIsCal: outOfIsCal.value,
    showUnusedData: showUnusedData.value,
    materialBatchIds: materialBatchIds,
    itemIds: itemIds || [],
    startDate: props.dateRange?.[0] || "",
    endDate: props.dateRange?.[1] || ""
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
      COLOR: item.color, // 保存后端返回的颜色字段
      CHILDREN: (item.fields || []).map((field) => ({
        prop: `${field.field}_${item.id}`, //_${item.id}
        label: field.fieldName,
        minWidth: 100
      }))
    }));
  }
}, 500);

/**
 * 更新图表数据
 */
const updateChartData = _.debounce(async (materialBatchIds, itemIds, config) => {
  if (!materialBatchIds || materialBatchIds.length === 0) {
    chartData.value.series = [];
    return;
  }

  let deleteDateFlag = 0;
  // config不为空，当前由配置确定后刷新
  if (config) {
    deleteDateFlag = config?.config?.showPoints ? 1 : 0;
  } else {
    deleteDateFlag = xtcsData.value?.showPoints;
  }

  const queryParams = {
    materialBatchIds: materialBatchIds,
    outOfIsCal: outOfIsCal.value,
    showUnusedData: showUnusedData.value,
    itemIds: itemIds || [],
    deleteDateFlag: deleteDateFlag,
    startDate: props.dateRange?.[0] || "",
    endDate: props.dateRange?.[1] || ""
  };

  const res = await zkdb_zkxx_echartData(queryParams);
  console.log("res---------", res);
  if (res && res.data) {
    // 后端返回的图表数据，根据实际格式处理
    // 这里假设后端返回的格式与当前chartData结构兼容
    chartData.value = res.data;
    chartData.value.echartsConfig = {
      xAxisType: xtcsData.value.xAxisType == 1 ? "date" : "batch",
      showDate: xtcsData.value.showDate == 1 ? true : false,
      showStatus: xtcsData.value.showStatus == 1 ? true : false,
      showResult: xtcsData.value.showResult == 1 ? true : false,
      showOperator: xtcsData.value.showOperator == 1 ? true : false,
      showVerticalLine: xtcsData.value.showVerticalLine == 1 ? true : false,
      showSplitLine: xtcsData.value.showSplitLine == 1 ? true : false,
      showLine: xtcsData.value.showLine == 1 ? true : false,
      showPoints: deleteDateFlag == 1 ? true : false,
      padZero: false,
      hiddenTopLine: true,
      warningColor: "#FF9933",
      outOfControlColor: "#E53935",
      verticalLineColor: "#2E7D32",
      ...config
    };
  }
}, 500);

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

  for (let i = 0; i < tableData.length; i++) {
    const item = tableData[i];
    const index = i + 1;
    // qcType 0 定量 1 定性
    if (item.qcType == 0 && isNaN(item.emptyValue)) {
      ElMessage.error(`第${index}行报告值必须为数值`);
      return;
    }
  }

  // 构建更新数据
  const updateList = tableData.map((row) => ({
    id: row.id,
    measuredValue: parseFloat(row.reportValue) || 0,
    remark: row.remark || ""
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
  if (chartData.value.series?.length > 0) {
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
 * 参考 Yzk_SingleNd/zkxx/index.vue 的逻辑，保存配置后重新刷新Z图数据
 * 并将 config.showPoints 映射为 deleteDateFlag 参数传给接口
 */
const handleSaveZConfig = async (config) => {
  // 重新刷新Z图数据，将 config 传入以便使用 config.showPoints 作为 deleteDateFlag
  const materialBatchIds = selectedQcMaterials.value.map((item) => item.materialBatchId).filter((id) => id !== undefined && id !== null);
  if (materialBatchIds.length > 0) {
    await updateChartData(materialBatchIds, getSelectedItemIds(), config);
  }

  // chartData.value.echartsConfig = { ...config };
  // console.log(chartData.value.echartsConfig,'chartData.value.echartsConfig');
  //
  // // 使用 Element Plus 的 ElMessage
  // import("element-plus").then(({ ElMessage }) => {
  //   ElMessage.success("Z图配置已保存");
  // });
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
  console.log(compareTableRef.value.store, "compareTableRef.value");
  const selectedRows = compareTableRef.value?.elTableRef?.getSelectionRows() || [];

  if (selectedRows.length === 0) {
    import("element-plus").then(({ ElMessage }) => {
      ElMessage.warning("请先选择要删除的数据");
    });
    return;
  }

  try {
    await import("element-plus").then(async ({ ElMessageBox, ElMessage }) => {
      await ElMessageBox.confirm("是否确实不再使用此条质控？", "提示", {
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
    const itemIds = getSelectedItemIds();
    await getTabListAndHeaderList(materialBatchIds, itemIds);
    await updateChartData(materialBatchIds, itemIds);

    const currentTab = rightTabList.value.find((tab) => tab.tabKey === activeTabName.value);
    if (!currentTab) {
      activeTabName.value = "对比信息";
    }
    getRightTableList();
  }
);
/**
 * 获取参数设置列表
 */
const xtcsData = ref({});
const getXtszTableListApi = async () => {
  if (!orgId) {
    ElMessage.warning("未获取到机构ID");
    return { code: 200, data: [] };
  }

  const res = await cjs_getTableList({ orgId });
  if (res?.code === 0 || res?.code === 200) {
    xtcsData.value = res.data?.reduce((acc, item) => {
      // 目前只返了这两个参数，之后后端返完了再补上别的
      if (item.paramName === "X轴显示方式") {
        acc.xAxisType = item.paramValue;
      } else if (item.paramName === "质控点显示-质控日期") {
        acc.showDate = item.paramValue;
      } else if (item.paramName === "质控点显示-质控状态") {
        acc.showStatus = item.paramValue;
      } else if (item.paramName === "质控点显示-质控结果") {
        acc.showResult = item.paramValue;
      } else if (item.paramName === "质控点显示-操作者") {
        acc.showOperator = item.paramValue;
      } else if (item.paramName === "质控点显示-质控竖线") {
        acc.showVerticalLine = item.paramValue;
      } else if (item.paramName === "显示质控实效分割线") {
        acc.showSplitLine = item.paramValue;
      } else if (item.paramName === "显示质控图") {
        acc.showLine = item.paramValue;
      } else if (item.paramName === "显示不使用质控点") {
        acc.showPoints = item.paramValue;
      }
      return acc;
    }, {});
    console.log(xtcsData.value, "xtcsData.value");
  }
};
// 获取状态颜色
const getStatusColor = (status) => {
  if (status === null || status === undefined) {
    return;
  }
  const val = Number(status);
  const list = LOCAL_DICTS?.ZKZT_COLORS || [];
  const hit = list.find((x) => Number(x?.value) === val);
  return hit?.color || "#999";
};
onMounted(() => {
  getXtszTableListApi();
  refreshTable();
});
</script>

<style scoped lang="scss">
/* 移除前端自定义的表头颜色样式，完全使用后端返回的颜色 */
</style>
