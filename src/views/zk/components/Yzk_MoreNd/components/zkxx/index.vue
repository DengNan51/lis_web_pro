<template>
  <div class="zkxx zkxx_mb h-full flex overflow-hidden">
    <!-- 左侧区域 -->
    <div class="left-area flex flex-col overflow-hidden w-3/5">
      <div class="flex items-center px-3 mt-3 w-[500px]">
        <span class="mr-2 text-[14px] text-[#646464]">日期</span>
        <el-date-picker v-model="dateRange" type="daterange" range-separator="—" start-placeholder="开始日期" end-placeholder="结束日期" class="" format="YYYY-MM-DD" value-format="YYYY-MM-DD" :clearable="false" />
      </div>
      <!-- 上方表格 -->
      <div class="table-area flex-[3] flex flex-col overflow-hidden min-h-0 p-3">
        <ShowTable ref="leftTableRef" class="flex-1" :columns="leftColumns" :highlight-current-row="false" :pagination-is-show="false" :is-show-selection="true" :get-list-api="getLeftListApi" @handleSelectionChange="handleSelectionChange" />
      </div>
      <!-- 下方tab切换统计图 -->
      <div class="chart-area flex flex-col overflow-hidden flex-[7] border-t border-[#e7e7e7]">
        <!-- 统计图（左右结构：左定量 LJ/Z，右定性图） -->
        <div class="flex-1 flex overflow-hidden min-w-0">
          <!-- 左：定量 LJ/Z -->
          <div v-if="ljChartDataList?.length || zChartDataList?.length" class="flex-1 min-w-0 flex flex-col overflow-hidden border-r border-[#e7e7e7]">
            <div class="flex items-center justify-between px-3 pt-2">
              <div class="chart-tabs flex">
                <div v-for="(tab, idx) in chartTabs" :key="idx" class="chart-tab px-4 py-1 cursor-pointer text-[14px] border border-[#e7e7e7]" :class="{ active: activeChartTab === tab.name }" @click="activeChartTab = tab.name">
                  {{ tab.label }}
                </div>
              </div>
              <el-button type="primary" @click="handleSetDisplayData">设置显示数据</el-button>
            </div>

            <div class="flex-1 min-w-0 flex items-center justify-center p-3 overflow-hidden">
              <!-- LJ 图 -->
              <div v-if="activeChartTab === 'LJ'" class="w-full h-full min-w-0">
                <template v-if="showLjChart">
                  <div class="w-full h-full min-w-0 overflow-auto">
                    <div v-for="(ljItem, idx) in ljChartDataList" :key="idx" class="w-full" :style="{ height: ljChartDataList.length > 1 ? '100%' : '100%' }">
                      <LJ_echarts
                        :ref="(el) => (ljChartRefs[idx] = el)"
                        :qc-name="ljItem.qcName"
                        :target="ljItem.target"
                        :limitUp="ljItem.limitUp"
                        :limitDown="ljItem.limitDown"
                        :sd="ljItem.sd"
                        :qc-data="ljItem.qcData"
                        :x-axis-data="ljItem.xAxisData"
                        :batch-x-axis-data="ljItem.batchXAxisData"
                        :y-axis-data="ljItem.yAxisData"
                        :y-axis-data-right="ljItem.yAxisDataRight"
                        :mark-lines="ljItem.markLines"
                        :colors="ljItem.colors"
                        :echarts-config="ljItem.echartsConfig"
                      />
                    </div>
                  </div>
                </template>
                <el-empty v-else description="暂无数据" />
              </div>

              <!-- Z 分图 -->
              <div v-else class="w-full h-full min-w-0">
                <template v-if="showZChart">
                  <div class="w-full h-full min-w-0 overflow-auto">
                    <div v-for="(zItem, idx) in zChartDataList" :key="idx" class="w-full" :style="{ height: zChartDataList.length > 1 ? '100%' : '100%' }">
                      <Z_echarts :ref="(el) => (zChartRefs[idx] = el)" :chart-data="zItem" />
                    </div>
                  </div>
                </template>
                <el-empty v-else description="暂无数据" />
              </div>
            </div>
          </div>

          <!-- 右：定性图 -->
          <div v-if="qualitativeChartDataList.length" class="flex-1 min-w-0 flex flex-col overflow-hidden">
            <div class="flex items-center justify-between px-3 pt-2">
              <div class="chart-tabs flex">
                <div class="chart-tab px-4 py-1 text-[14px] border border-[#e7e7e7] active">定性图</div>
              </div>
              <el-button type="primary" @click="handleSetDisplayData">设置显示数据</el-button>
            </div>

            <div class="flex-1 min-w-0 flex items-center justify-center p-3 overflow-hidden">
              <template v-if="showQualitativeChart">
                <div class="w-full h-full min-w-0 overflow-auto">
                  <div v-for="(qItem, idx) in qualitativeChartDataList" :key="idx" class="w-full" :style="{ height: qualitativeChartDataList.length > 1 ? '100%' : '100%' }">
                    <Z_qualitative_echarts :ref="(el) => (qualitativeChartRefs[idx] = el)" :chart-data="qItem" />
                  </div>
                </div>
              </template>
              <el-empty v-else description="暂无数据" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧区域 -->
    <div class="right-area flex flex-col overflow-hidden w-2/5">
      <!-- tab切换区域 -->
      <div class="flex items-center border-b border-[#e7e7e7]">
        <el-tabs v-model="activeRightTab" class="flex-1 right-tabs overflow-hidden">
          <el-tab-pane v-for="(t, idx) in rightTabs" :key="idx" :label="t.label" :name="t.name" />
        </el-tabs>
      </div>
      <!-- tab内容区域 -->
      <div class="flex-1 min-h-0 overflow-hidden">
        <!-- 对比信息 -->
        <Dbxx v-if="activeRightTab === 'Dbxx'" ref="dbxxRef" :dynamic-headers="dynamicHeaders" :selected-item="props.selectedItem" :date-range="dateRange" :selected-rows="selectedLeftRows" />
        <!-- 动态批号tabs -->
        <Ph v-else :key="activeRightTab" ref="phRef" :batch-info="currentBatchInfo" :selected-item="props.selectedItem" :date-range="dateRange" @saved="handlePhSaved" />
      </div>
    </div>
  </div>
  <!-- LJ图配置弹框 -->
  <DialogEchartsConfig ref="dialogLjConfigRef" config-type="lj" @save="handleSaveConfig" />
  <!-- Z图配置弹框 -->
  <DialogEchartsConfig ref="dialogZConfigRef" config-type="z" title="Z值图配置" @save="handleSaveZConfig" />
  <!-- 定性图配置弹框 -->
  <DialogEchartsConfig ref="dialogQualitativeConfigRef" config-type="qualitative" title="定性图配置" @save="handleSaveZConfig" />
</template>

<script setup>
import { ref, computed, onMounted, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import LJ_echarts from "@/views/zk/echarts/LJ_echarts/LJ_echarts.vue";
import Z_echarts from "@/views/zk/echarts/Z_echarts/Z_echarts.vue";
import Z_qualitative_echarts from "@/views/zk/echarts/Z_echarts/Z_qualitative_echarts.vue";
import DialogEchartsConfig from "@/views/zk/echarts/DialogEchartsConfig/DialogEchartsConfig.vue";
import Dbxx from "./components/dbxx.vue";
import Ph from "./components/ph.vue";
import _ from "lodash";
import {
  getMaterialList,
  getCompareInfoHeaders,
  getMonthlyLjGraphic, //L-J图数据查询
  getMonthlyZScoreGraphic, //Z图数据查询
  getMonthlyQualitativeGraphic //定性图查询
} from "@/api/server/zk/yzk_dnd.js";
import {
  cjs_getTableList //查询参数设置（设置图的）
} from "@/api/server/zk/Zkjcsjwh";
import { useSso } from "@/stores/sso.js";
import { QC_CHART_TYPES } from "@/views/zk/chartPrintConfig.js";
// 接收父组件传递的数据
const props = defineProps({
  selectedItem: {
    type: Object,
    default: null
  }
});

const ssoStore = useSso();
const orgId = ssoStore.ssoData?.data?.orgId;
// 获取当月第一天和最后一天
const getMonthRange = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  const formatDate = (d) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  return [formatDate(firstDay), formatDate(lastDay)];
};

const dateRange = ref(getMonthRange());

// 左侧表格引用
const leftTableRef = ref();
const dbxxRef = ref();
const phRef = ref();
// LJ图配置弹框引用
const dialogLjConfigRef = ref(null);
// Z图配置弹框引用
const dialogZConfigRef = ref(null);
// 定性图配置弹框引用
const dialogQualitativeConfigRef = ref(null);

// ECharts 组件引用数组
const ljChartRefs = ref([]);
const zChartRefs = ref([]);
const qualitativeChartRefs = ref([]);

// 左侧表格复选框选中行
const selectedLeftRows = ref([]);

// LJ 图表数据
const showLjChart = ref(false);
const ljChartDataList = ref([]);

// Z 图表数据
const showZChart = ref(false);
const zChartDataList = ref([]);

// 定性图表数据
const showQualitativeChart = ref(false);
const qualitativeChartDataList = ref([]);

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
  return dynamicHeaders.value.find((item) => item.resultId === activeRightTab.value) || null;
});

// 左侧表格列配置
const leftColumns = ref([
  { prop: "qcName", label: "仪器质控物", minWidth: 100 },
  { prop: "concentrationLevel", label: "浓度", minWidth: 60 },
  { prop: "manufacturer", label: "厂家", minWidth: 80 },
  { prop: "batchName", label: "批号", minWidth: 100 },
  { prop: "validDate", label: "批号有效期", minWidth: 100 },
  { prop: "startUseDate", label: "批号开始使用日期", minWidth: 130 },
  { prop: "endUseDate", label: "批号截至日期", minWidth: 100 }
]);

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
      startTime: dateRange.value?.[0] || "",
      endTime: dateRange.value?.[1] || ""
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
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  } catch (error) {
    console.error("获取质控信息列表失败:", error);
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
};

// 获取状态颜色
const getStatusColor = (status) => {
  const colorMap = {
    在控: "#52c41a",
    警告: "#faad14",
    失控: "#f5222d"
  };
  return colorMap[status] || "#999";
};

// 左侧表格复选框选中事件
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

const handlePhSaved = async () => {
  await updateChartData();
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
    const batchIds = selection.map((row) => row.batchId).filter((id) => id);

    const params = {
      instrumentId: props.selectedItem.instrumentId,
      itemId: props.selectedItem.itemId,
      startTime: dateRange.value?.[0] || "",
      endTime: dateRange.value?.[1] || "",
      batchIds: batchIds
    };
    const res = await getCompareInfoHeaders(params);
    if (res.code === 200 && res.data && res.data.length > 0) {
      // 直接使用接口返回的数据
      dynamicHeaders.value = res.data;
    } else {
      dynamicHeaders.value = [];
    }
  } catch (error) {
    dynamicHeaders.value = [];
  }
};

// 更新图表数据
const updateChartData = _.debounce(async (config) => {
  const selectedRows = selectedLeftRows.value;

  if (selectedRows.length === 0) {
    ljChartDataList.value = [];
    showLjChart.value = false;
    zChartDataList.value = [];
    showZChart.value = false;
    qualitativeChartDataList.value = [];
    showQualitativeChart.value = false;
    return;
  }

  let deleteDateFlag = 0;
  // config不为空，当前由配置确定后刷新
  if (config) {
    deleteDateFlag = config?.showPoints ? 1 : 0;
  } else {
    deleteDateFlag = xtcsData.value?.showPoints;
  }

  // qcType: 1=定性，0=定量（LJ/Z）
  const quantitativeBatchIds = selectedRows
    .filter((r) => r.qcType == 0 && r.qcType != null)
    .map((r) => r.batchId)
    .filter((id) => id);
  const qualitativeBatchIds = selectedRows
    .filter((r) => r.qcType == 1 && r.qcType != null)
    .map((r) => r.batchId)
    .filter((id) => id);

  const baseParams = {
    startTime: dateRange.value?.[0] || "",
    endTime: dateRange.value?.[1] || "",
    instrumentId: props.selectedItem?.instrumentId,
    itemId: props.selectedItem?.itemId,
    deleteDateFlag: deleteDateFlag
  };

  // 定量：LJ 图
  if (quantitativeBatchIds.length > 0) {
    const requestParams = {
      ...baseParams,
      batchIds: quantitativeBatchIds
    };

    const res = await getMonthlyLjGraphic(requestParams);
    if (res && res.code === 200 && Array.isArray(res.data) && res.data.length > 0) {
      ljChartDataList.value = (res.data || []).map((ljData) => ({
        ...ljData,
        qcName: ljData.qcName || selectedRows.map((r) => r.qcName).join(" + ") || "质控物",
        target: ljData.target,
        sd: ljData.sd,
        limitUp: ljData.limitUp,
        limitDown: ljData.limitDown,
        targetValueStartDate: ljData.targetValueStartDate,
        targetValueEndDate: ljData.targetValueEndDate,
        echartsConfig: {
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
        },
        xAxisData: ljData.xAxisData,
        batchXAxisData: ljData.batchXAxisData,
        yAxisData: ljData.yAxisData,
        yAxisDataRight: ljData.yAxisDataRight,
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
    // 定量：Z 图
    const zRes = await getMonthlyZScoreGraphic(requestParams);
    if (zRes && zRes.code === 200 && Array.isArray(zRes.data) && zRes.data.length > 0) {
      zChartDataList.value = (zRes.data || []).map((zData) => ({
        ...zData,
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
          splitLineColor: "#2E7D32",
          ...config
        }
      }));
      await nextTick();
      showZChart.value = zChartDataList.value.length > 0;
    } else {
      zChartDataList.value = [];
      showZChart.value = false;
    }
  } else {
    ljChartDataList.value = [];
    showLjChart.value = false;
    zChartDataList.value = [];
    showZChart.value = false;
  }

  // 定性图
  if (qualitativeBatchIds.length > 0) {
    const qParams = {
      ...baseParams,
      batchIds: qualitativeBatchIds
    };

    const qRes = await getMonthlyQualitativeGraphic(qParams);
    if (qRes && qRes.code === 200 && Array.isArray(qRes.data) && qRes.data.length > 0) {
      qualitativeChartDataList.value = (qRes.data || []).map((qData) => ({
        ...qData,
        yAxisData: qData.yAxisData,
        markLines: qData.markLines,
        series: (qData.series || []).map((s) => ({
          ...s,
          data: (s.data || []).map((p) => ({
            ...p,
            name: p.operator,
            controlStatus: p.qcStatusName,
            remark: p.remark ?? p.remarks
          }))
        })),
        echartsConfig: {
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
          splitLineColor: "#2E7D32",
          ...config
        }
      }));
      await nextTick();
      showQualitativeChart.value = qualitativeChartDataList.value.length > 0;
    } else {
      qualitativeChartDataList.value = [];
      showQualitativeChart.value = false;
    }
  } else {
    qualitativeChartDataList.value = [];
    showQualitativeChart.value = false;
  }
}, 500);

// 设置显示数据 - 打开配置弹框
const handleSetDisplayData = () => {
  if (activeChartTab.value === "LJ" && ljChartDataList.value && ljChartDataList.value.length > 0) {
    dialogLjConfigRef.value?.open(ljChartDataList.value[0].echartsConfig, "LJ图配置");
  } else if (activeChartTab.value === "Z" && zChartDataList.value && zChartDataList.value.length > 0) {
    dialogZConfigRef.value?.open(zChartDataList.value[0].echartsConfig, "Z值图配置");
  } else if (qualitativeChartDataList.value && qualitativeChartDataList.value.length > 0) {
    dialogQualitativeConfigRef.value?.open(qualitativeChartDataList.value[0].echartsConfig, "定性图配置");
  } else {
    ElMessage.warning("请先选择质控物");
  }
};

// 保存LJ图配置
const handleSaveConfig = (config) => {
  updateChartData(config);

  // if (ljChartDataList.value && ljChartDataList.value.length > 0) {
  //   ljChartDataList.value = ljChartDataList.value.map((item) => ({
  //     ...item,
  //     echartsConfig: { ...config }
  //   }));
  //   ElMessage.success("LJ图配置已保存");
  // }
};

// 保存Z图配置
const handleSaveZConfig = (config) => {
  updateChartData(config);

  // if (zChartDataList.value && zChartDataList.value.length > 0) {
  //   zChartDataList.value = zChartDataList.value.map((item) => ({
  //     ...item,
  //     echartsConfig: { ...config }
  //   }));
  //   console.log(config,'config');
  //
  //   console.log(zChartDataList.value,'zChartDataList.value');
  //
  //   ElMessage.success("Z图配置已保存");
  // }
  //
  // if (qualitativeChartDataList.value && qualitativeChartDataList.value.length > 0) {
  //   qualitativeChartDataList.value = qualitativeChartDataList.value.map((item) => ({
  //     ...item,
  //     echartsConfig: { ...config }
  //   }));
  //   ElMessage.success("Z图配置已保存");
  // }
};

// 刷新左侧表格
const refreshLeftTable = async (reset = false) => {
  const res = leftTableRef.value?.getList?.({}, reset);
  await Promise.resolve(res);
};

/**
 * 获取当前显示的图表图片
 * @param {Object} options - 导出配置
 * @param {String} options.type - 图片类型：'png' | 'jpeg'，默认 'png'
 * @param {Number} options.pixelRatio - 图片分辨率倍数，默认 2
 * @param {String} options.backgroundColor - 背景色，默认 '#fff'
 * @returns {Array<{chartImage: String, batchId: String|Number, chartType: String}>} 返回当前显示图表的打印数据
 */
const getCurrentChartImages = (options = {}) => {
  const chartItems = [];
  const defaultOptions = {
    type: "png",
    pixelRatio: 2,
    backgroundColor: "#fff",
    ...options
  };

  const appendChartItems = (chartRefs, chartDataList, chartType) => {
    chartDataList.forEach((chartData, index) => {
      const chartRef = chartRefs[index];
      if (chartRef && typeof chartRef.getChartImage === "function") {
        const chartImage = chartRef.getChartImage(defaultOptions);
        if (chartImage) {
          chartItems.push({
            chartImage,
            batchId: chartData.batchId,
            chartType
          });
        }
      }
    });
  };

  // 根据当前激活的 tab 获取对应的图表
  if (activeChartTab.value === "LJ" && ljChartRefs.value?.length) {
    appendChartItems(ljChartRefs.value, ljChartDataList.value, QC_CHART_TYPES.LJ);
  } else if (activeChartTab.value === "Z" && zChartRefs.value?.length) {
    appendChartItems(zChartRefs.value, zChartDataList.value, QC_CHART_TYPES.Z);
  }

  // 定性图（如果有）
  if (qualitativeChartRefs.value?.length) {
    appendChartItems(qualitativeChartRefs.value, qualitativeChartDataList.value, QC_CHART_TYPES.QUALITATIVE);
  }

  return chartItems;
};

/**
 * 如果表格有数据，自动全选所有行
 */
const selectFirstRowIfNeeded = async () => {
  await nextTick();
  // 延迟确保表格渲染完成
  setTimeout(() => {
    const tableData = leftTableRef.value?.tableData || [];
    if (tableData.length === 0) return;

    selectAllRows(tableData);
  }, 200);
};

const selectAllRows = (tableData) => {
  const elTable = leftTableRef.value?.elTableRef;

  if (!Array.isArray(tableData) || tableData.length === 0 || !elTable) return;

  // 先清空，再全选所有行，触发 selection-change
  elTable?.clearSelection();
  elTable?.toggleAllSelection();
};

// 暴露方法和数据给父组件
defineExpose({
  refreshLeftTable,
  getCurrentChartImages,
  selectedLeftRows,
  dateRange
});

// 监听selectedItem变化，重新查询左侧表格
watch(
  () => props.selectedItem,
  async (newVal) => {
    if (newVal) {
      selectedLeftRows.value = [];
      dynamicHeaders.value = [];
      ljChartDataList.value = [];
      showLjChart.value = false;
      zChartDataList.value = [];
      showZChart.value = false;
      qualitativeChartDataList.value = [];
      showQualitativeChart.value = false;
      await refreshLeftTable(true);
      await selectFirstRowIfNeeded();
    }
  }
);

// 监听日期范围变化
watch(dateRange, async () => {
  if (props.selectedItem) {
    await refreshLeftTable(true);
    selectedLeftRows.value = [];
    dynamicHeaders.value = [];
    updateChartData();
    await selectFirstRowIfNeeded();
  }
});
/**
 * 获取参数设置列表
 */
const xtcsData = ref([]);
const getTableListApi = async () => {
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
onMounted(async () => {
  await getTableListApi();
  await refreshLeftTable();
  await selectFirstRowIfNeeded();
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
      background: var(--Gray-Gray1, #f3f3f3);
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
.left-area {
  border-right: 1px solid #e7e7e7;
}
</style>
