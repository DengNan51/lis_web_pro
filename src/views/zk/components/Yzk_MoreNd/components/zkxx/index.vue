<template>
  <div class="zkxx zkxx_mb h-full flex overflow-hidden">
    <!-- 左侧区域 -->
    <div class="left-area flex flex-col overflow-hidden w-1/2">
      <div class="flex items-center px-3 mt-3 w-[500px]">
            <span class="mr-2 text-[14px] text-[#646464]">日期</span>
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="—"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              class=""
              format="YYYY-MM-DD"
              value-format="YYYY-MM-DD"
              clearable
            />
          </div>
      <!-- 上方表格 -->
      <div class="table-area flex-1 flex flex-col overflow-hidden min-h-0 p-3">
        <ShowTable
          ref="leftTableRef"
          class="flex-1"
          :columns="leftColumns"
          :highlight-current-row="true"
          :pagination-is-show="false"
          :is-show-selection="true"
          :get-list-api="getLeftListApi"
          @handleCurrentChange="onLeftRowClick"
          @handleSelectionChange="handleSelectionChange"
        />
      </div>
      <!-- 下方tab切换统计图 -->
      <div class="chart-area flex flex-col overflow-hidden flex-1 border-t border-[#e7e7e7]">
        <div class="flex items-center justify-between px-3 pt-2">
          <div class="chart-tabs flex">
            <div
              v-for="(tab, idx) in chartTabs"
              :key="idx"
              class="chart-tab px-4 py-1 cursor-pointer text-[14px] border border-[#e7e7e7]"
              :class="{ 'active': activeChartTab === tab.name }"
              @click="activeChartTab = tab.name"
            >
              {{ tab.label }}
            </div>
          </div>
          <el-button type="primary" @click="handleSetDisplayData">设置显示数据</el-button>
        </div>
        <!-- 统计图 -->
        <div class="flex-1 flex items-center justify-center p-3 overflow-hidden">
          <!-- LJ 图 -->
          <div v-if="activeChartTab === 'LJ'" class="w-full h-full">
            <template v-if="showLjChart">
              <div class="w-full h-full overflow-auto">
                <div
                  v-for="(ljItem, idx) in ljChartDataList"
                  :key="idx"
                  class="w-full"
                  :style="{ height: ljChartDataList.length > 1 ? '420px' : '100%' }"
                >
                  <LJ_echarts
                    :qc-name="ljItem.qcName"
                    :target="ljItem.target"
                    :limitUp="ljItem.limitUp"
                    :limitDown="ljItem.limitDown"
                    :sd="ljItem.sd"
                    :qc-data="ljItem.qcData"
                    :y-axis-data="ljItem.yAxisData"
                    :mark-lines="ljItem.markLines"
                    :colors="ljItem.colors"
                    :echarts-config="ljItem.echartsConfig"
                  />
                </div>
              </div>
            </template>
            <el-empty v-else description="请选择质控物" />
          </div>
          <!-- Z 分图 -->
          <div v-else class="w-full h-full">
            <template v-if="showZChart">
              <div class="w-full h-full overflow-auto">
                <div
                  v-for="(zItem, idx) in zChartDataList"
                  :key="idx"
                  class="w-full"
                  :style="{ height: zChartDataList.length > 1 ? '420px' : '100%' }"
                >
                  <Z_echarts :chart-data="zItem" />
                </div>
              </div>
            </template>
            <el-empty v-else description="请选择质控物" />
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧区域 -->
    <div class="right-area flex flex-col overflow-hidden w-1/2">
      <!-- tab切换区域 -->
      <div class="flex items-center border-b border-[#e7e7e7]">
        <el-tabs v-model="activeRightTab" class="flex-1 right-tabs">
          <el-tab-pane v-for="(t, idx) in rightTabs" :key="idx" :label="t.label" :name="t.name" />
        </el-tabs>
      </div>
      <!-- tab内容区域 -->
      <div class="flex-1 min-h-0 overflow-hidden">
        <!-- 对比信息 -->
        <Dbxx v-if="activeRightTab === 'Dbxx'" ref="dbxxRef" :dynamic-headers="dynamicHeaders" :selected-item="props.selectedItem" :date-range="dateRange" :selected-rows="selectedLeftRows" />
        <!-- 动态批号tabs -->
        <Ph v-else :key="activeRightTab" ref="phRef" :batch-info="currentBatchInfo" :selected-item="props.selectedItem" :date-range="dateRange" />
      </div>
    </div>
  </div>
  <!-- LJ图配置弹框 -->
  <DialogEchartsConfig ref="dialogLjConfigRef" config-type="lj" @save="handleSaveConfig"/>
  <!-- Z图配置弹框 -->
  <DialogEchartsConfig ref="dialogZConfigRef" config-type="line" title="Z值图配置" @save="handleSaveZConfig"/>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import LJ_echarts from "@/views/zk/echarts/LJ_echarts/LJ_echarts.vue";
import Z_echarts from "@/views/zk/echarts/Z_echarts/Z_echarts.vue";
import DialogEchartsConfig from "@/views/zk/echarts/DialogEchartsConfig/DialogEchartsConfig.vue";
import Dbxx from "./components/dbxx.vue";
import Ph from "./components/ph.vue";
import { 
  getMaterialList, 
  getCompareInfoHeaders,
  getMonthlyLjGraphic, //L-J图数据查询
  getMonthlyZScoreGraphic //Z图数据查询
 } from "@/api/server/zk/yzk_dnd.js";

// 接收父组件传递的数据
const props = defineProps({
  selectedItem: {
    type: Object,
    default: null
  }
});

// 获取当月第一天和最后一天
const getMonthRange = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  
  const formatDate = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  
  return [formatDate(firstDay), formatDate(lastDay)];
};

const dateRange = ref(getMonthRange())

// 左侧表格引用
const leftTableRef = ref();
const dbxxRef = ref();
const phRef = ref();
// LJ图配置弹框引用
const dialogLjConfigRef = ref(null);
// Z图配置弹框引用
const dialogZConfigRef = ref(null);

// 选中的左侧行
const selectedLeftRow = ref(null);

// LJ 图表数据
const showLjChart = ref(false);
const ljChartDataList = ref([]);

// Z 图表数据
const showZChart = ref(false);
const zChartDataList = ref([]);

// 统计图tab
const chartTabs = ref([
  { label: "L-J图", name: "LJ" },
  { label: "Z分图", name: "Z" }
]);

//默认L-J图
const activeChartTab = ref("LJ");

// 右侧tab
const activeRightTab = ref("Dbxx");

// 动态表头数据（传递给dbxx组件）
const dynamicHeaders = ref([]);

// 动态生成右侧tabs：对比信息（固定） + 批号列表（动态）
const rightTabs = computed(() => {
  const baseTabs = [{ label: "对比信息", name: "Dbxx" }];
  // 根据接口返回的dynamicHeaders动态生成批号tabs
  if (dynamicHeaders.value?.length) {
    dynamicHeaders.value.forEach((item) => {
      baseTabs.push({
        label: item.tableName,
        name: item.resultId
      });
    });
  }
  return baseTabs;
});

// 当前选中的批号信息（传递给Ph组件）
const currentBatchInfo = computed(() => {
  if (activeRightTab.value === "Dbxx" || !dynamicHeaders.value?.length) {
    return null;
  }
  return dynamicHeaders.value.find(item => item.resultId === activeRightTab.value) || null;
});

// 左侧表格列配置
const leftColumns = ref([
  { prop: "instrumentQcName", label: "仪器质控物", minWidth: 100 },
  { prop: "concentrationLevel", label: "浓度", minWidth: 60 },
  { prop: "manufacturer", label: "厂家", minWidth: 80 },
  { prop: "batchId", label: "批号", minWidth: 100 },
  { prop: "validDate", label: "批号有效期", minWidth: 100 },
  { prop: "startUseDate", label: "批号开始使用日期", minWidth: 130 },
  { prop: "endUseDate", label: "批号截至日期", minWidth: 100 }
]);

// mock数据
const getMockLeftData = () => {
  return {
    code: 200,
    data: {
      records: [
        {
          batchId: 1,
          instrumentQcName: "质控物1",
          concentration: "L",
          manufacturer: "",
          batchNo: "20250801",
          batchExpireDate: "2025/10/30",
          batchStartDate: "2025/08/30",
          batchEndDate: "2025/10/30",
          batchList: [
            { batchId: "batch_L", batchName: "批号-L", batchType: "low" },
            { batchId: "batch_M", batchName: "批号-M", batchType: "medium" },
            { batchId: "batch_H", batchName: "批号-H", batchType: "high" }
          ]
        },
        {
          batchId: 2,
          instrumentQcName: "质控物2",
          concentration: "H",
          manufacturer: "",
          batchNo: "20250801",
          batchExpireDate: "",
          batchStartDate: "",
          batchEndDate: "",
          batchList: [
            { batchId: "batch_H2", batchName: "批号-H", batchType: "high" }
          ]
        },
        {
          batchId: 3,
          instrumentQcName: "质控物3",
          concentration: "M",
          manufacturer: "",
          batchNo: "20250801",
          batchExpireDate: "",
          batchStartDate: "",
          batchEndDate: "",
          batchList: [
            { batchId: "batch_M2", batchName: "批号-M", batchType: "medium" },
            { batchId: "batch_L2", batchName: "批号-L", batchType: "low" }
          ]
        }
      ],
      total: 3
    }
  };
};

// 获取左侧列表数据API（包含动态批号列表）
const getLeftListApi = async (params) => {
  // 如果没有选中项目，返回空数据
  if (!props.selectedItem) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
  
  try {
    const requestParams = {
      instrumentId: props.selectedItem.instrumentId,
      itemId: props.selectedItem.itemId,
      startTime: dateRange.value?.[0] || '',
      endTime: dateRange.value?.[1] || ''
    };
    const res = await getMaterialList(requestParams);
    if (res.code === 200 && res.data) {
      return {
        code: 200,
        data: {
          records: res.data || [],
          total: res.data?.length || 0
        }
      };
    }
    // 接口无数据时使用mock数据
    return getMockLeftData();
  } catch (error) {
    console.error('获取质控信息列表失败:', error);
    // 接口失败时使用mock数据
    return getMockLeftData();
  }
};

// 获取右侧列表数据API
const getRightListApi = async (params) => {
  // 如果没有选中左侧行，返回空数据
  if (!selectedLeftRow.value) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
  // 模拟根据左侧选中行返回不同数据
  return {
    code: 200,
    data: {
      records: [
        {
          id: 1,
          receiveDate: "2025-08-26",
          receiveTime: "15:25:00",
          reportValue: "5.654",
          instrumentResult: "5.654",
          targetValue: "5.12",
          sd: "0.256",
          cv: "5.0",
          allowCv: "6.0",
          tea: "8",
          allowTea: "10",
          calcTargetValue: "5.12",
          calcSd: "0.256",
          calcCv: "5.0",
          qcStatus: "在控",
          outOfControlRule: "",
          qualitativeDesc: "",
          operator: "张三",
          remark: ""
        },
        {
          id: 2,
          receiveDate: "2025-08-25",
          receiveTime: "14:30:00",
          reportValue: "5.183",
          instrumentResult: "5.183",
          targetValue: "5.12",
          sd: "0.256",
          cv: "5.0",
          allowCv: "6.0",
          tea: "8",
          allowTea: "10",
          calcTargetValue: "5.12",
          calcSd: "0.256",
          calcCv: "5.0",
          qcStatus: "警告",
          outOfControlRule: "1-2S/1-3S",
          qualitativeDesc: "",
          operator: "李四",
          remark: ""
        },
        {
          id: 3,
          receiveDate: "2025-08-24",
          receiveTime: "10:15:00",
          reportValue: "5.101",
          instrumentResult: "5.101",
          targetValue: "5.12",
          sd: "0.256",
          cv: "5.0",
          allowCv: "6.0",
          tea: "8",
          allowTea: "10",
          calcTargetValue: "5.12",
          calcSd: "0.256",
          calcCv: "5.0",
          qcStatus: "失控",
          outOfControlRule: "1-2S",
          qualitativeDesc: "",
          operator: "王五",
          remark: ""
        }
      ],
      total: 3
    }
  };
};

// 获取状态颜色
const getStatusColor = (status) => {
  const colorMap = {
    "在控": "#52c41a",
    "警告": "#faad14",
    "失控": "#f5222d"
  };
  return colorMap[status] || "#999";
};

// 左侧行点击事件
const onLeftRowClick = (row) => {
  selectedLeftRow.value = row;
  // 切换行时，默认选中第一个tab（对比信息）
  activeRightTab.value = "Dbxx";
  // 更新图表数据
  updateChartData();
};

// 左侧表格复选框选中事件
const selectedLeftRows = ref([]);
const handleSelectionChange = async (selection) => {
  selectedLeftRows.value = selection;
  console.log("选中的行:", selection);
  // 更新图表数据（根据多选生成图表）
  updateChartData();
  // 调用接口获取动态表头和tabs数据
  await getCompareHeaders(selection);
  // 切换到对比信息tab
  activeRightTab.value = "Dbxx";
  // 刷新对比信息表格
  dbxxRef.value?.refreshTable?.();
};

// 获取对比信息表头和动态tabs
const getCompareHeaders = async (selection) => {
  // 如果没有选中项目或没有选中行，清空动态表头
  if (!props.selectedItem || !selection || selection.length === 0) {
    dynamicHeaders.value = [];
    return;
  }
  
  try {
    // 收集选中行的batchId
    const batchIds = selection.map(row => row.batchId).filter(id => id);
    
    const params = {
      instrumentId: props.selectedItem.instrumentId,
      itemId: props.selectedItem.itemId,
      startTime: dateRange.value?.[0] || '',
      endTime: dateRange.value?.[1] || '',
      batchIds: batchIds
    };
    const res = await getCompareInfoHeaders(params);
    if (res.code === 200 && res.data && res.data.length > 0) {
      // 直接使用接口返回的数据
      dynamicHeaders.value = res.data;
    } else {
      // 接口返回失败时使用模拟数据
      setMockCompareHeaders(selection);
    }
  } catch (error) {
    console.error('获取对比信息表头失败:', error);
    setMockCompareHeaders(selection);
  }
};

// 设置模拟对比信息表头数据
const setMockCompareHeaders = () => {
  dynamicHeaders.value = [
    {
      tableName: '质控物1-批号1-高浓度',
      resultId: 'batch1',
      instrumentId: 1,
      batchId: 'batch1',
      concentrationLevel: '高浓度',
      groupDetail: [
        { properties: 'emptyValue_1', label: '报告值' },
        { properties: 'targetValue_1', label: '靶值' },
        { properties: 'receiveTime_1', label: '接收时间' }
      ]
    },
    {
      tableName: '质控物2-批号2-中浓度',
      resultId: 'batch2',
      instrumentId: 1,
      batchId: 'batch2',
      concentrationLevel: '中浓度',
      groupDetail: [
        { properties: 'emptyValue_2', label: '报告值' },
        { properties: 'targetValue_2', label: '靶值' },
        { properties: 'receiveTime_2', label: '接收时间' }
      ]
    }
  ];
};

// 更新图表数据
const updateChartData = async () => {
  // 优先使用多选数据，其次使用单选
  const selectedRows = selectedLeftRows.value.length > 0 ? selectedLeftRows.value : (selectedLeftRow.value ? [selectedLeftRow.value] : []);

  if (selectedRows.length === 0) {
    ljChartDataList.value = [];
    showLjChart.value = false;
    zChartDataList.value = [];
    showZChart.value = false;
    return;
  }

  const batchIds = selectedRows.map((r) => r.batchId).filter((id) => id);
  if (!batchIds.length) {
    ljChartDataList.value = [];
    showLjChart.value = false;
    zChartDataList.value = [];
    showZChart.value = false;
    return;
  }

  const requestParams = {
    batchIds,
    startTime: dateRange.value?.[0] || "",
    endTime: dateRange.value?.[1] || "",
    instrumentId: props.selectedItem?.instrumentId,
    itemId: props.selectedItem?.itemId
  };

  // LJ 图
  const res = await getMonthlyLjGraphic(requestParams);
  if (res && res.code === 200 && Array.isArray(res.data) && res.data.length > 0) {
    ljChartDataList.value = (res.data || []).map((ljData) => ({
      qcName: ljData.qcName || selectedRows.map((r) => r.instrumentQcName).join(" + ") || "质控物",
      target: ljData.target,
      sd: ljData.sd,
      limitUp: ljData.limitUp,
      limitDown: ljData.limitDown,
      targetValueStartDate: ljData.targetValueStartDate,
      targetValueEndDate: ljData.targetValueEndDate,
      echartsConfig: {
        xAxisType: "date",
        showDate: false,
        showStatus: false,
        showResult: true,
        showOperator: false,
        showVerticalLine: false,
        showSplitLine: false,
        showLine: true,
        showPoints: true,
        padZero: false,
        hiddenTopLine: true,
        warningColor: "#FF9933",
        outOfControlColor: "#E53935",
        verticalLineColor: "#2E7D32"
      },
      yAxisData: ljData.yAxisData,
      markLines: ljData.markLines,
      colors: ljData.colors,
      qcData: ljData.qcData
    }));
    await nextTick();
    showLjChart.value = ljChartDataList.value.length > 0;
  } else {
    ljChartDataList.value = [];
    showLjChart.value = false;
  }

  // Z 图
  const zRes = await getMonthlyZScoreGraphic(requestParams);
  if (zRes && zRes.code === 200 && Array.isArray(zRes.data) && zRes.data.length > 0) {
    zChartDataList.value = (zRes.data || []).map((zData) => ({
      limitUp: zData.limitUp,
      limitDown: zData.limitDown,
      yAxisData: zData.yAxisData,
      markLines: zData.markLines,
      series: (zData.series || []).map((s) => ({
        ...s,
        data: (s.data || []).map((p) => ({
          ...p,
          name: p.operator,
          controlStatus: p.qcStatusName,
          remark: p.remark ?? p.remarks
        }))
      })),
      echartsConfig: {
        xAxisType: "date",
        showDate: false,
        showStatus: false,
        showResult: true,
        showOperator: false,
        showVerticalLine: false,
        showSplitLine: false,
        showLine: true,
        showPoints: true,
        padZero: false,
        hiddenTopLine: true,
        warningColor: "#FF9933",
        outOfControlColor: "#E53935",
        verticalLineColor: "#2E7D32",
        splitLineColor: "#2E7D32"
      }
    }));
    await nextTick();
    showZChart.value = zChartDataList.value.length > 0;
  } else {
    zChartDataList.value = [];
    showZChart.value = false;
  }
};

// 设置显示数据 - 打开配置弹框
const handleSetDisplayData = () => {
  if (activeChartTab.value === "LJ" && ljChartDataList.value && ljChartDataList.value.length > 0) {
    dialogLjConfigRef.value?.open(ljChartDataList.value[0].echartsConfig);
  } else if (activeChartTab.value === "Z" && zChartDataList.value && zChartDataList.value.length > 0) {
    dialogZConfigRef.value?.open(zChartDataList.value[0].echartsConfig);
  } else {
    ElMessage.warning("请先选择质控物");
  }
};

// 保存LJ图配置
const handleSaveConfig = (config) => {
  if (ljChartDataList.value && ljChartDataList.value.length > 0) {
    ljChartDataList.value = ljChartDataList.value.map((item) => ({
      ...item,
      echartsConfig: { ...config }
    }));
    ElMessage.success("LJ图配置已保存");
  }
};

// 保存Z图配置
const handleSaveZConfig = (config) => {
  if (zChartDataList.value && zChartDataList.value.length > 0) {
    zChartDataList.value = zChartDataList.value.map((item) => ({
      ...item,
      echartsConfig: { ...config }
    }));
    ElMessage.success("Z图配置已保存");
  }
};

// 刷新左侧表格
const refreshLeftTable = (reset = false) => {
  leftTableRef.value?.getList({}, reset);
};

// 默认选中左侧表格第一行
const selectFirstRow = async () => {
  await nextTick();
  const tableData = leftTableRef.value?.tableData;
  if (tableData && tableData.length > 0) {
    selectedLeftRow.value = tableData[0];
    // 设置表格高亮
    leftTableRef.value?.elTableRef?.setCurrentRow(tableData[0]);
    // 更新图表数据
    updateChartData();
  }
};

// 暴露方法给父组件
defineExpose({
  refreshLeftTable
});

// 监听selectedItem变化，重新查询左侧表格
watch(() => props.selectedItem, (newVal) => {
  if (newVal) {
    selectedLeftRow.value = null;
    selectedLeftRows.value = [];
    dynamicHeaders.value = [];
    ljChartDataList.value = [];
    showLjChart.value = false;
    zChartDataList.value = [];
    showZChart.value = false;
    refreshLeftTable(true);
    setTimeout(() => {
      selectFirstRow();
    }, 500);
  }
});

// 监听日期范围变化
watch(dateRange, async () => {
  if (props.selectedItem) {
    await refreshLeftTable(true);
    setTimeout(() => {
      selectFirstRow();
    }, 500);
  }
});

onMounted(async () => {
  await refreshLeftTable();
  // 等待数据加载完成后选中第一行
  setTimeout(() => {
    selectFirstRow();
  }, 500);
});

</script>

<style lang="scss" scoped>
.zkxx {
  .chart-tabs {
    .chart-tab {
      min-width: 80px;
      text-align: center;
      padding: 8px 24px;
      border-radius: 4px 4px 0 0;
      background: var(--Gray-Gray1, #F3F3F3);
      color: var(---2, #666);
      margin-right: 5px;
      &.active {
        background-color: #d7e0fb;
        border-color: #d7e0fb;
        color: #333;
        font-weight: 600;
      }
    }
  }
}
.left-area{
    border-right: 1px solid #e7e7e7;
}
</style>