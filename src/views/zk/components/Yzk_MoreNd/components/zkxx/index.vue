<template>
  <div class="zkxx zkxx_mb h-full flex overflow-hidden">
    <!-- 左侧区域 -->
    <div class="left-area flex flex-col overflow-hidden w-1/2">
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
      <div class="chart-area flex flex-col overflow-hidden min-h-[280px] border-t border-[#e7e7e7]">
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
        <!-- 统计图占位 -->
        <div class="flex-1 flex items-center justify-center p-3">
          <div v-if="activeChartTab === 'LJ'" class="chart-placeholder w-full h-full border border-dashed border-[#ccc] flex items-center justify-center text-[#999]">
            L-J图占位区域
          </div>
          <div v-else class="chart-placeholder w-full h-full border border-dashed border-[#ccc] flex items-center justify-center text-[#999]">
            Z分图占位区域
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
        <Dbxx v-if="activeRightTab === 'Dbxx'" ref="dbxxRef" />
        <!-- 动态批号tabs -->
        <Ph v-else :key="activeRightTab" ref="phRef" :batch-info="currentBatchInfo" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Dbxx from "./components/dbxx.vue";
import Ph from "./components/ph.vue";

// 左侧表格引用
const leftTableRef = ref();
const dbxxRef = ref();
const phRef = ref();

// 选中的左侧行
const selectedLeftRow = ref(null);

// 统计图tab
const chartTabs = ref([
  { label: "L-J图", name: "LJ" },
  { label: "Z分图", name: "Z" }
]);
const activeChartTab = ref("LJ");

// 右侧tab
const activeRightTab = ref("Dbxx");

// 动态生成右侧tabs：对比信息（固定） + 批号列表（动态）
const rightTabs = computed(() => {
  const baseTabs = [{ label: "对比信息", name: "Dbxx" }];
  // 根据选中行的batchList动态生成批号tabs
  if (selectedLeftRow.value?.batchList?.length) {
    selectedLeftRow.value.batchList.forEach((batch) => {
      baseTabs.push({
        label: batch.batchName,
        name: batch.batchId
      });
    });
  }
  return baseTabs;
});

// 当前选中的批号信息（传递给Ph组件）
const currentBatchInfo = computed(() => {
  if (activeRightTab.value === "Dbxx" || !selectedLeftRow.value?.batchList) {
    return null;
  }
  return selectedLeftRow.value.batchList.find(b => b.batchId === activeRightTab.value) || null;
});

// 左侧表格列配置
const leftColumns = ref([
  { prop: "instrumentQcName", label: "仪器质控物", minWidth: 100 },
  { prop: "concentration", label: "浓度", minWidth: 60 },
  { prop: "manufacturer", label: "厂家", minWidth: 80 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "batchExpireDate", label: "批号有效期", minWidth: 100 },
  { prop: "batchStartDate", label: "批号开始使用日期", minWidth: 130 },
  { prop: "batchEndDate", label: "批号截至日期", minWidth: 100 }
]);

// 右侧表格列配置（根据图2和图3去重后的字段）
const rightColumns = ref([
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "reportValue", label: "报告值", minWidth: 80 },
  { prop: "instrumentResult", label: "仪器原始结果", minWidth: 110 },
  { prop: "targetValue", label: "靶值", minWidth: 80 },
  { prop: "sd", label: "标准差", minWidth: 80 },
  { prop: "cv", label: "CV", minWidth: 60 },
  { prop: "allowCv", label: "允许CV", minWidth: 80 },
  { prop: "tea", label: "TEa", minWidth: 60 },
  { prop: "allowTea", label: "允许TEa", minWidth: 80 },
  { prop: "calcTargetValue", label: "计算靶值", minWidth: 80 },
  { prop: "calcSd", label: "计算SD", minWidth: 80 },
  { prop: "calcCv", label: "计算CV", minWidth: 80 },
  { prop: "qcStatus", label: "质控状态", minWidth: 80 },
  { prop: "outOfControlRule", label: "失控规则", minWidth: 80 },
  { prop: "qualitativeDesc", label: "定性描述", minWidth: 100 },
  { prop: "operator", label: "操作者", minWidth: 80 },
  { prop: "remark", label: "备注", minWidth: 100 }
]);

// 获取左侧列表数据API（包含动态批号列表）
const getLeftListApi = async (params) => {
  return {
    code: 200,
    data: {
      records: [
        {
          id: 1,
          instrumentQcName: "质控物1",
          concentration: "L",
          manufacturer: "",
          batchNo: "20250801",
          batchExpireDate: "2025/10/30",
          batchStartDate: "2025/08/30",
          batchEndDate: "2025/10/30",
          // 动态批号列表
          batchList: [
            { batchId: "batch_L", batchName: "批号-L", batchType: "low" },
            { batchId: "batch_M", batchName: "批号-M", batchType: "medium" },
            { batchId: "batch_H", batchName: "批号-H", batchType: "high" }
          ]
        },
        {
          id: 2,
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
          id: 3,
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
};

// 左侧表格复选框选中事件
const selectedLeftRows = ref([]);
const handleSelectionChange = (selection) => {
  selectedLeftRows.value = selection;
  console.log("选中的行:", selection);
};

// 设置显示数据
const handleSetDisplayData = () => {
  console.log("设置显示数据");
  ElMessage.info("设置显示数据");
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
  }
};

// 暴露方法给父组件
defineExpose({
  refreshLeftTable
});

onMounted(async () => {
  await refreshLeftTable();
  // 等待数据加载完成后选中第一行
  setTimeout(() => {
    selectFirstRow();
  }, 300);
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