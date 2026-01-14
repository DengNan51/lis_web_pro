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
          :get-list-api="getLeftListApi"
          @handleCurrentChange="onLeftRowClick"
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
            <LJ_echarts 
              v-if="ljChartData"
              :qc-name="ljChartData.qcName"
              :target="ljChartData.target"
              :limitUp="ljChartData.limitUp"
              :limitDown="ljChartData.limitDown"
              :sd="ljChartData.sd"
              :qc-data="ljChartData.qcData"
              :y-axis-data="ljChartData.yaxisData"
              :mark-lines="ljChartData.markLines"
              :colors="ljChartData.colors"
              :echarts-config="ljChartData.echartsConfig"
            />
            <el-empty v-else description="请选择质控物" />
          </div>
          <!-- Z 分图 -->
          <div v-else class="w-full h-full">
            <Z_echarts 
              v-if="zChartData"
              :chart-data="zChartData"
            />
            <el-empty v-else description="请选择质控物" />
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧区域 -->
    <div class="right-area flex flex-col overflow-hidden w-1/2">
      <!-- 详细信息 -->
      <div class="text-[14px] pt-3 px-3 font-semibold mb-2">详细信息</div>
      <!-- 标题和按钮区域 -->
      <div class="flex items-center px-3 border-b border-[#e7e7e7]">
        <div class="flex items-center">
          <el-button type="primary" @click="refreshRightTable">刷新</el-button>
          <el-button type="danger" @click="handleDelete">删除</el-button>
          <el-button v-if="!isEditing" type="primary" @click="handleEdit">编辑</el-button>
          <el-button v-else type="primary" @click="handleSave">保存</el-button>
          <zy-button type="primary" :disabled="isEditing" @click="handleReJudge">全部重新判定</zy-button>
          <el-button type="danger" plain @click="handleOutOfControl">失控处理</el-button>
        </div>
      </div>
      <!-- 复选框区域 -->
      <div class="flex items-center px-3 py-2">
        <el-checkbox v-model="checkOptions.excludeCalc">失控数据不参与计算</el-checkbox>
        <el-checkbox v-model="checkOptions.showUnused">显示不使用质控数据</el-checkbox>
      </div>
      <!-- 详细信息表格 -->
      <div class="flex-1 min-h-0 px-3 pb-3">
        <ShowTable
          ref="rightTableRef"
          class="flex-1"
          :columns="rightColumns"
          :highlight-current-row="true"
          :pagination-is-show="false"
          :get-list-api="getRightListApi"
          @handleCurrentChange="onRightRowClick"
        >
          <!-- 报告值可编辑 -->
          <template #emptyValue="{ row }">
            <el-input
              v-if="isEditing"
              v-model="row.emptyValue"
              size="small"
              placeholder="请输入"
              clearable
              :disabled="row.auditStatus == '1'"
            />
            <span v-else>{{ row.emptyValue }}</span>
          </template>
          <!-- 定性描述 -->
          <template #qualitativeDesc="{ row }">
            <span>{{ row.qualitativeDesc }}</span>
          </template>
          <!-- 备注可编辑 -->
          <template #remark="{ row }">
            <el-input
              v-if="isEditing"
              v-model="row.remark"
              size="small"
              placeholder="请输入"
              clearable
              :disabled="row.auditStatus == '1'"
            />
            <span v-else>{{ row.remark }}</span>
          </template>
          <!-- 质控状态 -->
          <template #outOfControlFlagName="{ row }">
            <span
              class="px-2 py-1 text-white text-[12px]"
              :style="{ backgroundColor: getStatusColor(row.outOfControlFlagName) }"
            >
              {{ row.outOfControlFlagName }}
            </span>
          </template>
        </ShowTable>
      </div>
    </div>
    
    <!-- LJ图配置弹框 -->
    <DialogEchartsConfig ref="dialogLjConfigRef" config-type="lj" @save="handleSaveConfig"/>
    <!-- Z图配置弹框 -->
    <DialogEchartsConfig ref="dialogZConfigRef" config-type="line" title="Z值图配置" @save="handleSaveZConfig"/>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick, watch,inject } from "vue";
import { ElMessage,ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import LJ_echarts from "@/views/zk/echarts/LJ_echarts/LJ_echarts.vue";
import Z_echarts from "@/views/zk/echarts/Z_echarts/Z_echarts.vue";
import DialogEchartsConfig from "@/views/zk/echarts/DialogEchartsConfig/DialogEchartsConfig.vue";
import { 
  getMaterialList, //质控信息列表
  getMaterialDetailList, //详细信息（质控信息右边的表格）
  getMaterialSave, //详细信息-编辑（质控信息右边的表格）
  getMaterialDelete, //详细信息-删除（质控信息右边的表格）
  getMaterialReProcess,//详细信息-重新判定（质控信息右边的表格）
  getMonthlyLjGraphic, //L-J图数据查询
 } from "@/api/server/zk/yzk_dnd.js";
// 注入切换组件的方法
const switchZkComp = inject('switchZkComp', null);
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
// 右侧表格引用
const rightTableRef = ref();
// 选中的左侧行
const selectedLeftRow = ref(null);
// 选中的右侧行
const selectedRightRow = ref(null);
// 是否编辑状态
const isEditing = ref(false);

// 复选框选项
const checkOptions = reactive({
  excludeCalc: false,
  showUnused: false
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

// LJ 图表数据
const ljChartData = ref(null);

// Z 图表数据
const zChartData = ref(null);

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
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "emptyValue", label: "报告值", minWidth: 80, slotName: "emptyValue" },
  { prop: "measuredValue", label: "仪器原始结果", minWidth: 110 },
  { prop: "targetValue", label: "靶值", minWidth: 80 },
  { prop: "stdDev", label: "标准差", minWidth: 80 },
  { prop: "cvValue", label: "CV", minWidth: 60 },
  { prop: "allowCvValue", label: "允许CV", minWidth: 80 },
  { prop: "teaValue", label: "TEa", minWidth: 60 },
  { prop: "allowTeaValue", label: "允许TEa", minWidth: 80 },
  { prop: "calculatedTargetValue", label: "计算靶值", minWidth: 80 },
  { prop: "calculatedStandardDeviation", label: "计算SD", minWidth: 80 },
  { prop: "calculatedCv", label: "计算CV", minWidth: 80 },
  { prop: "outOfControlFlagName", label: "质控状态", minWidth: 80, slotName: "outOfControlFlagName" },
  { prop: "ruleName", label: "失控规则", minWidth: 80 },
  { prop: "qualitativeDesc", label: "定性描述", minWidth: 100, slotName: "qualitativeDesc" },
  { prop: "statusName", label: "是否使用", minWidth: 80 },
  { prop: "qcOperatorName", label: "操作者", minWidth: 80 },
  { prop: "remark", label: "备注", minWidth: 100, slotName: "remark" }
]);

// 获取左侧列表数据API
const getLeftListApi = async (params) => {
  console.log(props.selectedItem,'props.selectedItem');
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
    }else{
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
    const requestParams = {
      instrumentId: props.selectedItem.instrumentId,
      itemId: props.selectedItem.itemId,
      startTime: dateRange.value?.[0] || '',
      endTime: dateRange.value?.[1] || '',
      batchId: selectedLeftRow.value.batchId,
      outOfControlDateFlag: checkOptions.excludeCalc ? 1 : 0,
      deleteDateFlag: checkOptions.showUnused ? 1 : 0
    };
    const res = await getMaterialDetailList(requestParams);
    if (res.code === 200 && res.data) {
      // 处理返回数据，添加质控状态名称
      const records = (res.data || []).map(item => ({
        ...item,
        outOfControlFlagName: getOutOfControlFlagName(item.outOfControlFlag)
      }));
      return {
        code: 200,
        data: {
          records,
          total: records.length
        }
      };
    }
    // 接口无数据时使用mock数据
    return getMockRightData();
  } catch (error) {
    console.error('获取质控详情列表失败:', error);
    // 接口失败时使用mock数据
    return getMockRightData();
  }
};

// 获取质控状态名称
const getOutOfControlFlagName = (flag) => {
  const flagMap = {
    0: '在控',
    1: '失控',
    2: '警告'
  };
  return flagMap[flag] || '未知';
};

// mock数据 - 右侧表格
const getMockRightData = () => {
  return {
    code: 200,
    data: {
      records: [
        {
          id: 1,
          receiveDate: "2025-08-26",
          receiveTime: "15:25:00",
          emptyValue: 5.654,
          measuredValue: 5.654,
          targetValue: "5.12",
          stdDev: 0.256,
          cvValue: 5.0,
          allowCvValue: 6.0,
          teaValue: 8,
          allowTeaValue: 10,
          calculatedTargetValue: 5.12,
          calculatedStandardDeviation: 0.256,
          calculatedCv: 5.0,
          outOfControlFlag: 0,
          outOfControlFlagName: "在控",
          ruleName: "",
          qualitativeDesc: "",
          qcOperatorName: "张三",
          remark: ""
        },
        {
          id: 2,
          receiveDate: "2025-08-25",
          receiveTime: "14:30:00",
          emptyValue: 5.183,
          measuredValue: 5.183,
          targetValue: "5.12",
          stdDev: 0.256,
          cvValue: 5.0,
          allowCvValue: 6.0,
          teaValue: 8,
          allowTeaValue: 10,
          calculatedTargetValue: 5.12,
          calculatedStandardDeviation: 0.256,
          calculatedCv: 5.0,
          outOfControlFlag: 2,
          outOfControlFlagName: "警告",
          ruleName: "1-2S/1-3S",
          qualitativeDesc: "",
          qcOperatorName: "李四",
          remark: ""
        },
        {
          id: 3,
          receiveDate: "2025-08-24",
          receiveTime: "10:15:00",
          emptyValue: 5.101,
          measuredValue: 5.101,
          targetValue: "5.12",
          stdDev: 0.256,
          cvValue: 5.0,
          allowCvValue: 6.0,
          teaValue: 8,
          allowTeaValue: 10,
          calculatedTargetValue: 5.12,
          calculatedStandardDeviation: 0.256,
          calculatedCv: 5.0,
          outOfControlFlag: 1,
          outOfControlFlagName: "失控",
          ruleName: "1-2S",
          qualitativeDesc: "",
          qcOperatorName: "王五",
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
  // 刷新右侧表格
  refreshRightTable();
  // 更新图表数据
  updateChartData(row);
};

// 更新图表数据
const updateChartData = async (row) => {
  if (!row) {
    ljChartData.value = null;
    zChartData.value = null;
    return;
  }

  // 调用接口获取 LJ 图数据
  try {
    const requestParams = {
      batchIds: [row.batchId],
      startTime: dateRange.value?.[0] || '',
      endTime: dateRange.value?.[1] || '',
      instrumentId: props.selectedItem?.instrumentId,
      itemId: props.selectedItem?.itemId
    };
    const res = await getMonthlyLjGraphic(requestParams);
    if (res.code === 200 && res.data && res.data.length > 0) {
      console.log('获取LJ图数据成功:', res.data);
      const ljData = res.data[0];
      // 映射接口返回数据到 LJ 图组件所需格式
      ljChartData.value = {
        qcName: ljData.qcName || row.qcName || '质控物',
        target: ljData.target || 5,
        sd: ljData.sd || 1,
        limitUp: ljData.limitUp || 9, // 极限最高值 - 超出此值的点会被截断显示在线上
        limitDown: ljData.limitDown || 1, // 极限最低值 - 低于此值的点会被截断显示在线上
        targetValueStartDate: ljData.targetValueStartDate,
        targetValueEndDate: ljData.targetValueEndDate,
        // 图表配置（使用默认配置，后续可从接口获取）
        echartsConfig: {
          xAxisType: 'date',
          showDate: false,
          showStatus: false,
          showResult: true,
          showOperator: false,
          showVerticalLine: false,
          showSplitLine: true,
          showLine: true,
          showPoints: true,
          padZero: false,
          warningColor: '#FF9933',
          outOfControlColor: '#E53935',
          verticalLineColor: '#2E7D32'
        },
        // Y轴数据
        yaxisData: ljData.yaxisData || [],
        // 水平参考线
        markLines: ljData.markLines || [],
        // 颜色配置
        colors: ljData.colors || {
          outOfControl: "#E53935",
          warning: "#FF9933",
          normal: "#6CB542",
          target: "#6CB542",
          attention: "#666666"
        },
        // 质控数据
        qcData: ljData.qcData || [],
        // 多系列数据（如果有）
        series: ljData.series || []
      };
    } else {
      // 接口无数据时使用模拟数据
      // ljChartData.value = getMockLjData(row);
    }
  } catch (error) {
    console.error('获取LJ图数据失败:', error);
    // 接口失败时使用模拟数据
    // ljChartData.value = getMockLjData(row);
  }

  // 模拟 Z 图数据（后续可替换为接口调用）
  zChartData.value = {
    // Y轴数据（1-7范围）
    yaxisData: [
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
    series: [
      {
        name: row.qcName || '质控物',
        data: generateZMockData(),
        color: '#333333'
      }
    ],
    // echartsConfig: 从后端获取的配置信息（刷新页面后会重新获取）
    echartsConfig: {
      xAxisType: 'date',
      showSplitLine: false,
      showLine: true,
      showSymbol: true,
      connectNulls: false,
      showVerticalLine: false,
      verticalLineColor: '#2E7D32'
    }
  };
};

// 获取模拟LJ图数据
const getMockLjData = (row) => {
  return {
    qcName: row.qcName || '质控物',
    target: 4,
    sd: 1,
    echartsConfig: {
      xAxisType: 'date',
      showDate: false,
      showStatus: false,
      showResult: true,
      showOperator: false,
      showVerticalLine: false,
      showSplitLine: true,
      showLine: true,
      showPoints: true,
      padZero: false,
      warningColor: '#FF9933',
      outOfControlColor: '#E53935',
      verticalLineColor: '#2E7D32'
    },
    yaxisData: [
      { label: "-3SD", value: 1, color: "#ff0000" },
      { label: "-2SD", value: 2, color: "#ff9900" },
      { label: "-1SD", value: 3, color: "#666666" },
      { label: "靶值", value: 4, color: "#00cc00" },
      { label: "+1SD", value: 5, color: "#666666" },
      { label: "+2SD", value: 6, color: "#ff9900" },
      { label: "+3SD", value: 7, color: "#ff0000" }
    ],
    markLines: [
      { label: "+3SD", value: 7, color: "#ff0000" },
      { label: "+2SD", value: 6, color: "#ff9900" },
      { label: "+1SD", value: 5, color: "#999999" },
      { label: "靶值", value: 4, color: "#00cc00" },
      { label: "-1SD", value: 3, color: "#999999" },
      { label: "-2SD", value: 2, color: "#ff9900" },
      { label: "-3SD", value: 1, color: "#ff0000" }
    ],
    colors: {
      outOfControl: "#E53935",
      warning: "#FF9933",
      normal: "#6CB542",
      target: "#6CB542",
      attention: "#666666"
    },
    qcData: generateMockQcData(row)
  };
};

// 生成模拟LJ质控数据（Y轴值使用1-7范围）
const generateMockQcData = (row) => {
  const baseDate = new Date('2021-12-01');
  const data = [];
  
  // 生成 8 个数据点
  for (let i = 0; i < 8; i++) {
    const currentDate = new Date(baseDate);
    currentDate.setDate(currentDate.getDate() + i);
    currentDate.setHours(8 + Math.floor(Math.random() * 8));
    currentDate.setMinutes(Math.floor(Math.random() * 60));
    
    let value, controlStatus, status;
    const rand = Math.random();
    
    // 生成1-7范围的值
    if (rand < 0.7) {
      // 在控：3-5（靶值附近）
      value = 3.5 + Math.random() * 1.5;
      status = 1;
      controlStatus = '在控';
    } else if (rand < 0.9) {
      // 警告：2-3 或 5-6
      value = Math.random() < 0.5 ? (2 + Math.random()) : (5 + Math.random());
      status = 1;
      controlStatus = '警告';
    } else {
      // 失控：1-2 或 6-7
      value = Math.random() < 0.5 ? (1 + Math.random()) : (6 + Math.random());
      status = 1;
      controlStatus = '失控';
    }
    
    data.push({
      dataId: `qc_${currentDate.toISOString().substring(0, 10).replace(/-/g, '')}_${String(i + 1).padStart(3, '0')}`,
      date: currentDate.toISOString().replace('T', ' ').substring(0, 19),
      value: parseFloat(value.toFixed(1)),
      result: parseFloat((value * 5 + 10).toFixed(2)),
      batch: `${i + 1}-${i + 1}`,
      status: status,
      controlStatus: controlStatus,
      violatedRules: controlStatus === '警告' ? '1-2s' : (controlStatus === '失控' ? '1-3s' : ''),
      originalResult: '',
      operator: ['张三', '李四', '王五', '赵六'][Math.floor(Math.random() * 4)],
      remark: controlStatus === '失控' ? '需重新检测' : ''
    });
  }
  
  // 添加 1-2 个不正常点（status=0，X标记）
  if (data.length >= 3) {
    const excludedDate = new Date(baseDate);
    excludedDate.setDate(excludedDate.getDate() + 2);
    excludedDate.setHours(14);
    excludedDate.setMinutes(30);
    data.push({
      dataId: `qc_excluded_001`,
      date: excludedDate.toISOString().replace('T', ' ').substring(0, 19),
      value: 6.2,
      result: 42.5,
      batch: '3-3',
      status: 0, // 不正常点（X标记）
      controlStatus: '警告',
      violatedRules: '1-2s',
      originalResult: '',
      operator: '王五',
      remark: '数据异常，不参与统计'
    });
  }
  
  return data;
};

// 生成Z图模拟数据（Y轴值使用1-7范围，包含date和batch）
const generateZMockData = () => {
  const baseDate = new Date('2025-01-01');
  return Array.from({ length: 10 }, (_, i) => {
    const currentDate = new Date(baseDate);
    currentDate.setDate(currentDate.getDate() + i);
    
    const rand = Math.random();
    let value;
    let status;
    
    // 生成1-7范围的值
    if (rand < 0.7) {
      // 在控：3-5
      value = 3.5 + Math.random() * 1.5;
      status = '在控';
    } else if (rand < 0.9) {
      // 警告：2-3 或 5-6
      value = Math.random() < 0.5 ? (2 + Math.random()) : (5 + Math.random());
      status = '警告';
    } else {
      // 失控：1-2 或 6-7
      value = Math.random() < 0.5 ? (1 + Math.random()) : (6 + Math.random());
      status = '失控';
    }
    
    return {
      value: parseFloat(value.toFixed(1)),
      date: currentDate.toISOString().substring(0, 10),
      batch: i + 1,
      name: ['张三', '李四', '王五', '赵六'][Math.floor(Math.random() * 4)],
      status: status
    };
  });
};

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
  try {
    await ElMessageBox.confirm("确认删除该条数据？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    const res = await getMaterialDelete({ ids: [selectedRightRow.value.id] });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      selectedRightRow.value = null;
      refreshRightTable();
    } else {
      ElMessage.error(res.message || "删除失败");
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error("删除失败:", error);
      ElMessage.error("删除失败");
    }
  }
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
  try {
    // 构造保存参数：传整个table列表，报告值传字符串型
    const saveData = tableData.map(item => ({
      ...item,
      emptyValue: item.emptyValue?.toString(),
    }));
    const res = await getMaterialSave(saveData);
    if (res.code === 200) {
      isEditing.value = false;
      ElMessage.success("保存成功");
      refreshRightTable();
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败");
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
    const ids = tableData.map(item => item.id);
    const res = await getMaterialReProcess({ ids });
    if (res.code === 200) {
      ElMessage.success("重新判定成功");
      refreshRightTable();
    } else {
      ElMessage.error(res.message || "重新判定失败");
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error("重新判定失败:", error);
      ElMessage.error("重新判定失败");
    }
  }
};

// 失控处理
const handleOutOfControl = () => {
  const tableData = rightTableRef.value?.tableData || [];
   if (tableData.length === 0) {
    ElMessage.warning('没有需要处理的数据');
    return;
  }
  // 提取表格数据中的 resultId 数组
  const insQcPeriodResultIds = tableData
    .filter(item => item.id)
    .map(item => item.id);
      // 跳转到失控处理页面，携带 resultId 数组
  if (switchZkComp) {
    switchZkComp('/skcl', { insQcPeriodResultIds });
  } else {
    ElMessage.warning('无法跳转到失控处理页面');
  }
  console.log("失控处理");
};

// 设置显示数据 - 打开配置弹框
const handleSetDisplayData = () => {
  if (activeChartTab.value === 'LJ' && ljChartData.value) {
    // 打开 LJ 图配置弹框
    dialogLjConfigRef.value?.open(ljChartData.value.echartsConfig);
  } else if (activeChartTab.value === 'Z' && zChartData.value) {
    // 打开 Z 图配置弹框
    dialogZConfigRef.value?.open(zChartData.value.echartsConfig);
  } else {
    ElMessage.warning("请先选择质控物");
  }
};

// 保存LJ图配置
const handleSaveConfig = (config) => {
  if (ljChartData.value) {
    ljChartData.value.echartsConfig = { ...config };
    ElMessage.success("LJ图配置已保存");
  }
};

// 保存Z图配置
const handleSaveZConfig = (config) => {
  if (zChartData.value) {
    zChartData.value.echartsConfig = { ...config };
    ElMessage.success("Z图配置已保存");
  }
};

// 刷新左侧表格
const refreshLeftTable = (reset = false) => {
  leftTableRef.value?.getList({}, reset);
};

// 刷新右侧表格
const refreshRightTable = (reset = false) => {
  rightTableRef.value?.getList({}, reset);
};

// 清空所有数据（供父组件调用）
const clearData = () => {
  selectedLeftRow.value = null;
  selectedRightRow.value = null;
  ljChartData.value = null;
  zChartData.value = null;
  // 清空表格数据
  if (leftTableRef.value?.tableData) {
    leftTableRef.value.tableData.length = 0;
  }
  if (rightTableRef.value?.tableData) {
    rightTableRef.value.tableData.length = 0;
  }
};

// 默认选中左侧表格第一行
const selectFirstRow = async () => {
  await nextTick();
  
  const tableData = leftTableRef.value?.tableData;
  console.log(tableData,'tableData');
  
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

// 暴露方法给父组件
defineExpose({
  refreshLeftTable,
  refreshRightTable,
  clearData
});

// 监听父组件传递的selectedItem变化
watch(() => props.selectedItem, async (newVal) => {
  if (newVal) {
    // 清空选中状态
    selectedLeftRow.value = null;
    selectedRightRow.value = null;
    ljChartData.value = null;
    zChartData.value = null;
    // 刷新左侧表格
    await refreshLeftTable();
    // 等待数据加载完成后选中第一行
    setTimeout(() => {
      selectFirstRow();
    }, 1000);
  }
}, { immediate: true });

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
watch(() => checkOptions.excludeCalc, () => {
  if (selectedLeftRow.value) {
    refreshRightTable();
  }
});

watch(() => checkOptions.showUnused, () => {
  if (selectedLeftRow.value) {
    refreshRightTable();
  }
});

onMounted(async () => {
  // 如果有选中项目，刷新表格
  console.log(props.selectedItem,'props.selectedItem');
  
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