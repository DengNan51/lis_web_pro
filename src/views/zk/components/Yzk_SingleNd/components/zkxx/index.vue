<template>
  <div class="zkxx zkxx_mb h-full flex overflow-hidden">
    <!-- 左侧区域 -->
    <div class="left-area flex flex-col overflow-hidden w-3/5">
      <div class="flex items-center px-3 mt-3 w-[500px]">
        <span class="mr-2 text-[14px] text-[#646464]">日期</span>
        <el-date-picker v-model="dateRange" type="daterange" range-separator="—" start-placeholder="开始日期" end-placeholder="结束日期" class="" format="YYYY-MM-DD" value-format="YYYY-MM-DD" clearable />
      </div>
      <!-- 上方表格 -->
      <div class="table-area flex-[3] flex flex-col overflow-hidden min-h-0 p-3">
        <ShowTable ref="leftTableRef" class="flex-1" :columns="leftColumns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getLeftListApi" @handleCurrentChange="onLeftRowClick" />
      </div>
      <!-- 下方tab切换统计图 -->
      <div v-if="selectedLeftRow?.qcType == '0'" class="chart-area flex flex-col overflow-hidden flex-[7] border-t border-[#e7e7e7]">
        <div class="flex items-center justify-between px-3 pt-2">
          <div class="chart-tabs flex">
            <div v-for="(tab, idx) in chartTabs" :key="idx" class="chart-tab px-4 py-1 cursor-pointer text-[14px] border border-[#e7e7e7]" :class="{ active: activeChartTab === tab.name }" @click="activeChartTab = tab.name">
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
          <div v-else class="w-full h-full">
            <template v-if="showZChart">
              <div class="w-full h-full overflow-auto">
                <div v-for="(zItem, idx) in zChartDataList" :key="idx" class="w-full" :style="{ height: zChartDataList.length > 1 ? '100%' : '100%' }">
                  <Z_echarts :ref="(el) => (zChartRefs[idx] = el)" :chart-data="zItem" />
                </div>
              </div>
            </template>
            <el-empty v-else description="暂无数据" />
          </div>
        </div>
      </div>
      <!-- 定性图 -->
      <div v-if="selectedLeftRow?.qcType == '1'" class="chart-area flex flex-col overflow-hidden flex-[7] border-t border-[#e7e7e7]">
        <div class="flex items-center justify-between px-3 pt-2">
          <div class="chart-tabs flex">
            <div class="chart-tab px-4 py-1 text-[14px] border border-[#e7e7e7] active">定性图</div>
          </div>
          <el-button type="primary" @click="handleSetDisplayData">设置显示数据</el-button>
        </div>
        <div class="flex-1 flex items-center justify-center p-3 overflow-hidden">
          <template v-if="showQualitativeChart">
            <div class="w-full h-full overflow-auto">
              <div v-for="(qItem, idx) in qualitativeChartDataList" :key="idx" class="w-full" :style="{ height: qualitativeChartDataList.length > 1 ? '100%' : '100%' }">
                <Z_qualitative_echarts :ref="(el) => (qualitativeChartRefs[idx] = el)" :chart-data="qItem" />
              </div>
            </div>
          </template>
          <el-empty v-else description="暂无数据" />
        </div>
      </div>
    </div>

    <!-- 右侧区域 -->
    <div class="right-area flex flex-col overflow-hidden w-2/5">
      <!-- 详细信息 -->
      <div class="text-[14px] pt-3 px-3 font-semibold mb-2">详细信息</div>
      <!-- 标题和按钮区域 -->
      <div class="flex items-center px-3 border-b border-[#e7e7e7]">
        <div class="flex items-center">
          <el-button type="primary" :disabled="isBusy" @click="refreshRightTable">刷新</el-button>
          <el-button type="danger" :disabled="isBusy" @click="handleDelete">删除</el-button>

          <template v-if="!(isEditing || isAdd)">
            <el-button type="primary" :disabled="!selectedRightRow?.id || isBusy" @click="handleAdd">新增</el-button>
            <el-button type="primary" :disabled="isBusy" @click="handleEdit">编辑</el-button>
          </template>

          <el-button v-else type="primary" :loading="isSaving" @click="handleSave">保存</el-button>
          <zy-button type="primary" :disabled="isEditing || isBusy" @click="handleReJudge">全部重新判定</zy-button>
          <el-button plain :disabled="isBusy" @click="handleOutOfControl">失控处理</el-button>
        </div>
      </div>
      <!-- 复选框区域 -->
      <div class="flex items-center px-3 py-2">
        <el-checkbox v-model="checkOptions.excludeCalc">失控数据不参与计算</el-checkbox>
        <el-checkbox v-model="checkOptions.showUnused">显示不使用质控数据</el-checkbox>
      </div>
      <!-- 详细信息表格 -->
      <div class="flex-1 min-h-0 px-3 pb-3">
        <ShowTable ref="rightTableRef" class="flex-1" :columns="rightColumns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getRightListApi" @handleCurrentChange="onRightRowClick">
          <!-- 接收时间可编辑 -->
          <template #receiveTime="{ row }">
            <el-time-picker v-if="row._isNew" v-model="row.receiveTime" value-format="HH:mm:ss" format="HH:mm:ss" size="small" placeholder="请选择" clearable class="!w-full" :disabled="row.auditStatus == '1'" />
            <span v-else>{{ row.receiveTime }}</span>
          </template>
          <!-- 报告值可编辑 -->
          <template #emptyValue="{ row }">
            <el-input v-if="isEditing || row._isNew" v-model="row.emptyValue" size="small" placeholder="请输入" clearable :disabled="row.auditStatus == '1'" />
            <span v-else :style="{ color: getStatusColor(row?.outOfControlFlag) }">{{ row?.emptyValue ?? "" }}</span>
          </template>
          <!-- 定性描述 -->
          <template #qualitativeDesc="{ row }">
            <span>{{ row.qualitativeDesc }}</span>
          </template>
          <!-- 备注可编辑 -->
          <template #remark="{ row }">
            <el-input v-if="isEditing || row._isNew" v-model="row.remark" size="small" placeholder="请输入" clearable :disabled="row.auditStatus == '1'" />
            <span v-else>{{ row.remark }}</span>
          </template>
          <!-- 是否使用可编辑 -->
          <template #status="{ row }">
            <el-select v-if="isEditing || row._isNew" v-model="row.status" size="small" placeholder="请选择" clearable :disabled="row.auditStatus == '1'" class="!w-full">
              <el-option label="否" :value="0" />
              <el-option label="是" :value="1" />
            </el-select>
            <span v-else>{{ row.statusName }}</span>
          </template>
          <!-- 质控状态 -->
          <template #outOfControlFlagName="{ row }">
            <span class="px-2 py-1 text-white text-[12px]" :style="{ backgroundColor: getStatusColor(row.outOfControlFlag) }">
              {{ row.outOfControlFlagName }}
            </span>
          </template>
        </ShowTable>
      </div>
    </div>

    <!-- LJ图配置弹框 -->
    <DialogEchartsConfig ref="dialogLjConfigRef" config-type="lj" @save="handleSaveConfig" />
    <!-- Z图配置弹框 -->
    <DialogEchartsConfig ref="dialogZConfigRef" config-type="z" title="Z值图配置" @save="handleSaveZConfig" />
    <!-- 定性图配置弹框 -->
    <DialogEchartsConfig ref="dialogQualitativeConfigRef" config-type="qualitative" title="定性图配置" @save="handleSaveZConfig" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick, watch, inject } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useSso } from "@/stores/sso.js";
import LOCAL_DICTS from "@/stores/localDicts.js";
import { QC_CHART_TYPES } from "@/views/zk/chartPrintConfig.js";
import ShowTable from "@/components/showTable/index.vue";
import LJ_echarts from "@/views/zk/echarts/LJ_echarts/LJ_echarts.vue";
import Z_echarts from "@/views/zk/echarts/Z_echarts/Z_echarts.vue";
import Z_qualitative_echarts from "@/views/zk/echarts/Z_echarts/Z_qualitative_echarts.vue";
import DialogEchartsConfig from "@/views/zk/echarts/DialogEchartsConfig/DialogEchartsConfig.vue";
import _ from "lodash";
import {
  getMaterialList, //质控信息列表
  getMaterialDetailList, //详细信息（质控信息右边的表格）
  getMaterialSave, //详细信息-编辑（质控信息右边的表格）
  getMaterialDelete, //详细信息-删除（质控信息右边的表格）
  getMaterialReProcess, //详细信息-重新判定（质控信息右边的表格）
  getMonthlyLjGraphic, //L-J图数据查询
  getMonthlyZScoreGraphic, //Z图数据查询
  getMonthlyQualitativeGraphic //定性图查询
} from "@/api/server/zk/yzk_dnd.js";
import {
  cjs_getTableList //查询参数设置（设置图的）
} from "@/api/server/zk/Zkjcsjwh";
const switchZkComp = inject("switchZkComp", null);
// 接收父组件传递的数据
const props = defineProps({
  selectedItem: {
    type: Object,
    default: null
  }
});

// 定义状态颜色映射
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
const showLjChart = ref(false);
const showZChart = ref(false);
const showQualitativeChart = ref(false);
const dateRange = ref(getMonthRange());
// 左侧表格引用
const leftTableRef = ref();
// 右侧表格引用
const rightTableRef = ref();
// 选中的左侧行
const selectedLeftRow = ref(null);
// 选中的右侧行
const selectedRightRow = ref(null);
// 是否编辑状态
const isEditing = ref(false);
// 是否新增状态
const isAdd = ref(false);
// 是否保存中
const isSaving = ref(false);
// 是否重新判定中
const isJudging = ref(false);
// 保存 / 重新判定进行中：禁止其他操作
const isBusy = computed(() => isSaving.value || isJudging.value);
// 右侧表格初始快照，用于保存时只提交变更项
const originalRightTableData = ref([]);

// ECharts 组件引用数组
const ljChartRefs = ref([]);
const zChartRefs = ref([]);
const qualitativeChartRefs = ref([]);

// 复选框选项
const checkOptions = reactive({
  excludeCalc: true,
  showUnused: true
});

// 统计图tab
const chartTabs = ref([
  { label: "L-J图", name: "LJ" },
  { label: "Z分图", name: "Z" }
]);
const activeChartTab = ref("LJ");

// LJ图配置弹框引用
const dialogLjConfigRef = ref(null);
// Z图配置弹框引用
const dialogZConfigRef = ref(null);
// 定性图配置弹框引用
const dialogQualitativeConfigRef = ref(null);

// LJ 图表数据
const ljChartDataList = ref([]);

// Z 图表数据
const zChartDataList = ref([]);

// 定性图表数据
const qualitativeChartDataList = ref([]);

/** 失控是否处理：0-未处理, 1-已处理, 2-已审核；无值显示空 */
const formatOutOfIsProcessed = (row) => {
  const v = row?.outOfIsProcessed;
  if (v === null || v === undefined || v === "") return "";
  const n = Number(v);
  const map = { 0: "未处理", 1: "已处理", 2: "已审核" };
  return map[n] ?? "";
};

// 左侧表格列配置
const leftColumns = ref([
  { prop: "qcName", label: "仪器质控物", minWidth: 100 },
  { prop: "concentrationLevel", label: "浓度", minWidth: 80 },
  { prop: "manufacturer", label: "厂家", minWidth: 80 },
  { prop: "batchName", label: "批号", minWidth: 100 },
  // { prop: "qcTypeName", label: "质控类型", minWidth: 80 },
  { prop: "validDate", label: "批号有效期", minWidth: 100 },
  { prop: "startUseDate", label: "批号开始使用日期", minWidth: 130 },
  { prop: "endUseDate", label: "批号截至日期", minWidth: 100 }
]);

// 右侧表格列配置
const rightColumns = ref([
  { prop: "receiveDate", label: "接收日期", minWidth: 100, slotName: "receiveDate" },
  { prop: "receiveTime", label: "接收时间", minWidth: 100, slotName: "receiveTime" },
  { prop: "emptyValue", label: "报告值", minWidth: 80, slotName: "emptyValue" },
  { prop: "originalInstrumentResult", label: "仪器原始结果", minWidth: 110 },
  { prop: "targetValue", label: "靶值", minWidth: 80 },
  { prop: "stdDev", label: "标准差", minWidth: 80 },
  { prop: "cvValue", label: "CV", minWidth: 60 },
  { prop: "allowCvValue", label: "允许CV", minWidth: 80 },
  { prop: "teaValue", label: "TEa", minWidth: 60 },
  { prop: "allowTeaValue", label: "允许TEa", minWidth: 80 },
  { prop: "calculatedTargetValue", label: "计算靶值", minWidth: 80 },
  { prop: "calculatedSd", label: "计算SD", minWidth: 80 },
  { prop: "calculatedCv", label: "计算CV", minWidth: 80 },
  { prop: "outOfControlFlagName", label: "质控状态", minWidth: 80, slotName: "outOfControlFlagName" },
  { prop: "ruleName", label: "失控规则", minWidth: 80 },
  { prop: "qualitativeDesc", label: "定性描述", minWidth: 100, slotName: "qualitativeDesc" },
  { prop: "status", label: "是否使用", minWidth: 80, slotName: "status" },
  { prop: "qcOperatorName", label: "操作者", minWidth: 80 },
  { prop: "outOfIsProcessed", label: "失控是否处理", minWidth: 100, format: formatOutOfIsProcessed },
  { prop: "outOfControlReason", label: "失控原因", minWidth: 120 },
  { prop: "outOfCorrectiveMeasure", label: "失控纠正措施", minWidth: 120 },
  { prop: "remark", label: "备注", minWidth: 100, slotName: "remark" }
]);

// 获取左侧列表数据API
const getLeftListApi = async (params) => {
  console.log(props.selectedItem, "props.selectedItem");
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
    } else {
      return {
        code: 200,
        data: {
          records: [],
          total: 0
        }
      };
    }
  } catch (error) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
};

// 获取右侧列表数据API
const buildRightListRequestParams = () => ({
  instrumentId: props.selectedItem?.instrumentId,
  itemId: props.selectedItem?.itemId,
  startTime: dateRange.value?.[0] || "",
  endTime: dateRange.value?.[1] || "",
  batchId: selectedLeftRow.value?.batchId,
  outOfControlDateFlag: checkOptions.excludeCalc ? 1 : 0,
  deleteDateFlag: checkOptions.showUnused ? 1 : 0
});

const getRightListApi = async (params) => {
  // 如果没有选中左侧行，返回空数据
  if (!selectedLeftRow.value || !props.selectedItem) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }

  try {
    const requestParams = buildRightListRequestParams();
    const res = await getMaterialDetailList(requestParams);

    isEditing.value = false;
    isAdd.value = false;

    if (res.code === 200 && res.data) {
      // 处理返回数据，添加质控状态名称
      const records = res.data || [];
      originalRightTableData.value = _.cloneDeep(records);
      return {
        code: 200,
        data: {
          records,
          total: records.length
        }
      };
    }
  } catch (error) {
    console.error("获取质控详情列表失败:", error);
  }
};

// 获取状态颜色
const getStatusColor = (status) => {
  if (status === null || status === undefined || status==='') {
    return;
  }
  const val = Number(status);

  const list = LOCAL_DICTS?.ZKZT_COLORS || [];
  const hit = list.find((x) => Number(x?.value) === val);
  return hit?.color || "#999";
};

// 左侧行点击事件
const onLeftRowClick = (row) => {
  selectedLeftRow.value = row;
  // 刷新右侧表格
  refreshRightTable();
  // 更新图表数据
  updateChartData(row);
};

// 更新图表数据
const updateChartData = _.debounce(async (row) => {
  if (!row) {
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
  if (row?.config) {
    deleteDateFlag = row?.config?.showPoints ? 1 : 0;
  } else {
    deleteDateFlag = xtcsData.value?.showPoints;
  }

  //  qcType = 1 定性图     qcType=0 定量图（lj图和z图）
  if (row.qcType == "1") {
    ljChartDataList.value = [];
    showLjChart.value = false;
    zChartDataList.value = [];
    showZChart.value = false;

    const requestParams = {
      batchIds: [row.batchId],
      startTime: dateRange.value?.[0] || "",
      endTime: dateRange.value?.[1] || "",
      instrumentId: props.selectedItem?.instrumentId,
      itemId: props.selectedItem?.itemId,
      deleteDateFlag: deleteDateFlag
    };

    const qRes = await getMonthlyQualitativeGraphic(requestParams);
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
          ...row?.config,
          useStatusColor: true // 单浓度页的 Z 图固定按质控状态着色
        }
      }));
      await nextTick();
      showQualitativeChart.value = qualitativeChartDataList.value.length > 0;
    } else {
      qualitativeChartDataList.value = [];
      showQualitativeChart.value = false;
    }
    return;
  }
  if (row.qcType == "0") {
    // 调用接口获取 LJ 图数据
    console.log("获取LJ图数据:", row);
    const requestParams = {
      batchIds: [row.batchId],
      startTime: dateRange.value?.[0] || "",
      endTime: dateRange.value?.[1] || "",
      instrumentId: props.selectedItem?.instrumentId,
      itemId: props.selectedItem?.itemId,
      deleteDateFlag: deleteDateFlag
    };
    const res = await getMonthlyLjGraphic(requestParams);
    if (res && res.code === 200 && Array.isArray(res.data) && res.data.length > 0) {
      console.log("获取LJ图数据成功:", res.data);
      ljChartDataList.value = (res.data || []).map((ljData) => ({
        ...ljData,
        qcName: ljData.qcName || row.qcName || "质控物",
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
          ...row?.config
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
      console.log("ljChartDataList.value-------------:", ljChartDataList.value);
      showLjChart.value = ljChartDataList.value.length > 0;
    } else {
      // 接口无数据时使用模拟数据
      // ljChartData.value = getMockLjData(row);
      ljChartDataList.value = [];
      showLjChart.value = false;
    }

    // 调用接口获取 Z 分图数据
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
          ...row?.config,
          useStatusColor: true // 单浓度页的 Z 图固定按质控状态着色
        }
      }));
      await nextTick();
      showZChart.value = zChartDataList.value.length > 0;
    } else {
      zChartDataList.value = [];
      showZChart.value = false;
    }
  }
}, 500);

// 右侧行点击事件
const onRightRowClick = (row) => {
  selectedRightRow.value = row;
};

// 删除
const handleDelete = async () => {
  if (!selectedRightRow.value) {
    ElMessage.warning("请先选择要删除的数据");
    return;
  }
  // 新增未保存行：直接本地删除，不调用接口
  if (selectedRightRow.value._isNew) {
    const tableData = rightTableRef.value?.tableData || [];
    const selectedIndex = tableData.findIndex((item) => item == selectedRightRow.value);
    if (selectedIndex < 0) {
      ElMessage.warning("当前数据无法删除");
      return;
    }
    tableData.splice(selectedIndex, 1);
    selectedRightRow.value = null;
    isAdd.value = false;
    ElMessage.success("删除成功");
    return;
  }
  // id 为空时禁止删除
  if (!selectedRightRow.value.id) {
    ElMessage.warning("当前数据id为空，无法删除");
    return;
  }
  try {
    await ElMessageBox.confirm("是否确实不再使用此条质控？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    const res = await getMaterialDelete({ ids: [selectedRightRow.value.id] });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      selectedRightRow.value = null;
      refreshRightTable();
      // 更新图表数据
      updateChartData(selectedLeftRow.value);
    } else {
      ElMessage.error(res.message || "删除失败");
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除失败:", error);
      ElMessage.error("删除失败");
    }
  }
};

// 新增
const handleAdd = () => {
  if (!selectedLeftRow.value || !props.selectedItem) {
    ElMessage.warning("请先选择左侧数据");
    return;
  }
  if (!selectedRightRow.value) {
    ElMessage.warning("请先选择右侧表格中的一行数据");
    return;
  }
  const tableData = rightTableRef.value?.tableData;
  if (!tableData) {
    ElMessage.warning("表格数据未加载");
    return;
  }

  // 将选中行数据带入，但排除以下字段：
  const newRow = {
    ...selectedRightRow.value,
    _isNew: true,
    id: "",
    receiveTime: "",
    emptyValue: "",
    remark: "",

    measuredValue: "",
    measuredValueNumber: "",
    originalInstrumentResult: "",

    outOfControlFlag: "",
    outOfControlFlagName: "",

    labInstrumentQcResultId: ""
  };

  console.log(newRow);

  // 插入到选中行的下方
  const selectedIndex = tableData.indexOf(selectedRightRow.value);
  if (selectedIndex !== -1) {
    tableData.splice(selectedIndex + 1, 0, newRow);
  } else {
    tableData.unshift(newRow);
  }

  selectedRightRow.value = newRow;
  rightTableRef.value?.elTableRef?.setCurrentRow(newRow);
  isAdd.value = true;
};

// 编辑
const handleEdit = () => {
  isEditing.value = true;
};

// 保存
const handleSave = async () => {
  const tableData = rightTableRef.value?.tableData;
  if (!tableData || tableData.length === 0) {
    ElMessage.warning("没有可保存的数据");
    return;
  }

  // 定量：报告指必须是数值
  for (let i = 0; i < tableData.length; i++) {
    const item = tableData[i];
    const index = i + 1;
    if (item.id && !item?.emptyValue) {
      ElMessage.error(`第${index}行报告值不能为空`);
      return;
    }
    // qcType 0 定量 1 定性
    if (item.qcType == 0 && isNaN(item.emptyValue)) {
      ElMessage.error(`第${index}行报告值必须为数值`);
      return;
    }
  }

  try {
    isSaving.value = true;
    // 只提交有变化的数据，报告值统一转成字符串型并去掉前后空格
    const normalizeRow = (item) => ({
      ...item,
      emptyValue: item.emptyValue?.toString().trim() || ""
    });
    const isSameRow = (current, original) => {
      if (!original) return false;

      const currentRow = normalizeRow(current);
      const originalRow = normalizeRow(original);
      const keysToCompare = Object.keys(currentRow).filter((key) => key !== "_isNew");

      return keysToCompare.every((key) => _.isEqual(currentRow[key], originalRow[key]));
    };

    const saveData = tableData
      .filter((item) => {
        if (item._isNew) return true;
        if (!item?.id && !item?.emptyValue) return false;
        const original = originalRightTableData.value.find((row) => row.id === item.id);
        return !isSameRow(item, original);
      })
      .map(normalizeRow);

    if (saveData.length === 0) {
      // 没有数据变化
      ElMessage.info("没有数据变更，无需保存");
      return;
    }

    const res = await getMaterialSave(saveData);
    if (res.code === 200) {
      // 保存成功后，隐式触发“全部重新判定”，等待判定结束后统一刷新列表并只提示一次
      let judgeAttempted = false;
      let judgeOk = false;
      let judgeMessage = "";

      try {
        // 单独调用详情接口，只获取保存后的最新 id，不触发列表刷新
        const detailRes = await getMaterialDetailList(buildRightListRequestParams());
        const ids = (detailRes?.data || []).map((item) => item?.id).filter(Boolean);
        if (ids.length > 0) {
          judgeAttempted = true;
          isJudging.value = true;
          const judgeRes = await getMaterialReProcess({ ids });
          judgeOk = judgeRes?.code === 200;
          judgeMessage = judgeOk ? "" : judgeRes?.message || "重新判定失败";
        } else {
          // 无可判定数据，视为未判定（不算失败）
          judgeAttempted = false;
        }
      } catch (error) {
        judgeAttempted = true;
        judgeOk = false;
        judgeMessage = "重新判定失败";
        console.error("重新判定失败:", error);
      } finally {
        isJudging.value = false;
        // 判定结束后，不管成功失败都刷新列表
        await refreshRightTableAsync();
      }

      const judgeText = judgeAttempted ? (judgeOk ? "重新判定成功" : `重新判定失败${judgeMessage ? `：${judgeMessage}` : ""}`) : "未触发重新判定";
      const finalText = `保存成功，${judgeText}`;
      if (judgeAttempted && !judgeOk) ElMessage.warning(finalText);
      else ElMessage.success(finalText);
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败");
  } finally {
    isEditing.value = false;
    isAdd.value = false;
    isSaving.value = false;
  }
};

// 全部重新判定
const handleReJudge = async () => {
  const tableData = rightTableRef.value?.tableData;
  if (!tableData || tableData.length === 0) {
    ElMessage.warning("没有可重新判定的数据");
    return;
  }
  try {
    await ElMessageBox.confirm("确认对所有数据进行重新判定？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    // 取所有数据的id
    const ids = tableData.map((item) => item.id);
    isJudging.value = true;
    const res = await getMaterialReProcess({ ids });
    if (res.code === 200) {
      ElMessage.success("重新判定成功");
      refreshRightTable();
      // 更新图表数据
      updateChartData(selectedLeftRow.value);
    } else {
      ElMessage.error(res.message || "重新判定失败");
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("重新判定失败:", error);
      ElMessage.error("重新判定失败");
    }
  } finally {
    isJudging.value = false;
  }
};

// 失控处理
const handleOutOfControl = () => {
  const tableData = rightTableRef.value?.tableData || [];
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

// 设置显示数据 - 打开配置弹框
const handleSetDisplayData = () => {
  if (activeChartTab.value === "LJ" && ljChartDataList.value && ljChartDataList.value.length > 0) {
    // 打开 LJ 图配置弹框
    dialogLjConfigRef.value?.open(ljChartDataList.value[0].echartsConfig, "LJ图配置");
  } else if (activeChartTab.value === "Z" && zChartDataList.value && zChartDataList.value.length > 0) {
    // 打开 Z 图配置弹框
    dialogZConfigRef.value?.open(zChartDataList.value[0].echartsConfig, "Z值图配置");
  } else if (selectedLeftRow.value?.qcType == "1" && qualitativeChartDataList.value && qualitativeChartDataList.value.length > 0) {
    dialogQualitativeConfigRef.value?.open(qualitativeChartDataList.value[0].echartsConfig, "定性图配置");
  } else {
    ElMessage.warning("请先选择质控物");
  }
};

// 保存LJ图配置
const handleSaveConfig = async (config) => {
  // 当前配置需要刷新图表数据
  await updateChartData({
    ...selectedLeftRow.value,
    config
  });
  // if (ljChartDataList.value && ljChartDataList.value.length > 0) {
  //   ljChartDataList.value = ljChartDataList.value.map((item) => ({
  //     ...item,
  //     echartsConfig: { ...config }
  //   }));
  //   ElMessage.success("LJ图配置已保存");
  // }
};

// 保存Z图配置
const handleSaveZConfig = async (config) => {
  await updateChartData({
    ...selectedLeftRow.value,
    config
  });
  // if (zChartDataList.value && zChartDataList.value.length > 0) {
  //   zChartDataList.value = zChartDataList.value.map((item) => ({
  //     ...item,
  //     echartsConfig: { ...config }
  //   }));
  //   ElMessage.success("Z图配置已保存");
  // }
  //
  // if (qualitativeChartDataList.value && qualitativeChartDataList.value.length > 0) {
  //   qualitativeChartDataList.value = qualitativeChartDataList.value.map((item) => ({
  //     ...item,
  //     echartsConfig: { ...config }
  //   }));
  //   ElMessage.success("定性图配置已保存");
  // }
};

// 刷新左侧表格
const refreshLeftTable = (reset = false) => {
  leftTableRef.value?.getList({}, reset);
};

// 刷新右侧表格
const refreshRightTable = (reset = false) => {
  isEditing.value = false;
  isAdd.value = false;
  isSaving.value = false;

  rightTableRef.value?.getList({}, reset);
  // 更新图表数据
  updateChartData(selectedLeftRow.value);
};

// 刷新右侧表格（可等待）
const refreshRightTableAsync = async (reset = false) => {
  isEditing.value = false;
  isAdd.value = false;
  isSaving.value = false;

  await rightTableRef.value?.getList({}, reset);
  // 更新图表数据
  await updateChartData(selectedLeftRow.value);
};

// 清空所有数据（供父组件调用）
const clearData = () => {
  selectedLeftRow.value = null;
  selectedRightRow.value = null;
  ljChartDataList.value = [];
  showLjChart.value = false;
  zChartDataList.value = [];
  showZChart.value = false;
  qualitativeChartDataList.value = [];
  showQualitativeChart.value = false;
  // 清空表格数据
  if (leftTableRef.value?.tableData) {
    leftTableRef.value.tableData.length = 0;
  }
  if (rightTableRef.value?.tableData) {
    rightTableRef.value.tableData.length = 0;
  }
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
            batchId: selectedLeftRow.value?.batchId,
            chartType
          });
        }
      }
    });
  };

  // 根据当前激活的 tab 获取对应的图表
  if (selectedLeftRow.value?.qcType == "0") {
    // 定量图表
    if (activeChartTab.value === "LJ" && ljChartRefs.value?.length) {
      appendChartItems(ljChartRefs.value, ljChartDataList.value, QC_CHART_TYPES.LJ);
    } else if (activeChartTab.value === "Z" && zChartRefs.value?.length) {
      appendChartItems(zChartRefs.value, zChartDataList.value, QC_CHART_TYPES.Z);
    }
  } else if (selectedLeftRow.value?.qcType == "1") {
    // 定性图
    if (qualitativeChartRefs.value?.length) {
      appendChartItems(qualitativeChartRefs.value, qualitativeChartDataList.value, QC_CHART_TYPES.QUALITATIVE);
    }
  }

  return chartItems;
};

// 默认选中左侧表格第一行
const selectFirstRow = async () => {
  await nextTick();

  const tableData = leftTableRef.value?.tableData;
  console.log(tableData, "tableData");

  if (tableData && tableData.length > 0) {
    selectedLeftRow.value = tableData[0];
    // 设置表格高亮
    leftTableRef.value?.elTableRef?.setCurrentRow(tableData[0]);
    // 刷新右侧表格
    refreshRightTable();
    // 更新图表数据
    updateChartData(tableData[0]);
  }
};

// 暴露方法和数据给父组件
defineExpose({
  refreshLeftTable,
  refreshRightTable,
  clearData,
  getCurrentChartImages,
  selectedLeftRow,
  dateRange
});

// 监听父组件传递的selectedItem变化
watch(
  () => props.selectedItem,
  async (newVal) => {
    if (newVal) {
      // 清空选中状态
      selectedLeftRow.value = null;
      selectedRightRow.value = null;
      ljChartDataList.value = [];
      showLjChart.value = false;
      zChartDataList.value = [];
      showZChart.value = false;
      qualitativeChartDataList.value = [];
      showQualitativeChart.value = false;
      // 刷新左侧表格
      await refreshLeftTable();
      // 等待数据加载完成后选中第一行
      setTimeout(() => {
        selectFirstRow();
      }, 1000);
    }
  },
  { immediate: true }
);

// 监听日期范围变化
watch(dateRange, async (newVal) => {
  if (props.selectedItem) {
    await refreshLeftTable();
    setTimeout(() => {
      selectFirstRow();
    }, 1000);
  }
});

// 监听复选框变化，刷新右侧表格
watch(
  () => checkOptions.excludeCalc,
  () => {
    if (selectedLeftRow.value) {
      refreshRightTable();
    }
  }
);

watch(
  () => checkOptions.showUnused,
  () => {
    if (selectedLeftRow.value) {
      refreshRightTable();
    }
  }
);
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
  // 如果有选中项目，刷新表格
  if (props.selectedItem) {
    await refreshLeftTable();
    setTimeout(() => {
      selectFirstRow();
    }, 1000);
  }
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
