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
        <!-- 详细信息 -->
        <div class="text-[14px] pt-3 px-3 font-semibold mb-2">详细信息</div>
      <!-- 标题和按钮区域 -->
      <div class="flex items-center px-3 border-b border-[#e7e7e7]">
        <div class="flex items-center">
      <el-button type="danger" @click="handleDelete">删除</el-button>
          <el-button v-if="!isEditing" type="primary" @click="handleEdit">编辑</el-button>
          <el-button v-else type="primary" @click="handleSave">保存</el-button>
          <el-button type="primary" @click="handleReJudge">全部重新判定</el-button>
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
          <!-- 报值可编辑 -->
          <template #reportValue="{ row }">
            <el-input
              v-if="isEditing"
              v-model="row.reportValue"
              size="small"
              placeholder="请输入"
              clearable
            />
            <span v-else>{{ row.reportValue }}</span>
          </template>
          <!-- 定性描述可编辑 -->
          <template #qualitativeDesc="{ row }">
            <el-input
              v-if="isEditing"
              v-model="row.qualitativeDesc"
              size="small"
              placeholder="请输入"
              clearable
            />
            <span v-else>{{ row.qualitativeDesc }}</span>
          </template>
          <!-- 备注可编辑 -->
          <template #remark="{ row }">
            <el-input
              v-if="isEditing"
              v-model="row.remark"
              size="small"
              placeholder="请输入"
              clearable
            />
            <span v-else>{{ row.remark }}</span>
          </template>
          <!-- 质控状态 -->
          <template #qcStatus="{ row }">
            <span
              class="px-2 py-1 text-white text-[12px]"
              :style="{ backgroundColor: getStatusColor(row.qcStatus) }"
            >
              {{ row.qcStatus }}
            </span>
          </template>
        </ShowTable>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";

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
  { prop: "isUsed", label: "是否使用", minWidth: 80 },
  { prop: "operator", label: "操作者", minWidth: 80 },
  { prop: "remark", label: "备注", minWidth: 100 }
]);

// 获取左侧列表数据API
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
          batchEndDate: "2025/10/30"
        },
        {
          id: 2,
          instrumentQcName: "质控物2",
          concentration: "H",
          manufacturer: "",
          batchNo: "20250801",
          batchExpireDate: "",
          batchStartDate: "",
          batchEndDate: ""
        },
        {
          id: 3,
          instrumentQcName: "质控物3",
          concentration: "M",
          manufacturer: "",
          batchNo: "20250801",
          batchExpireDate: "",
          batchStartDate: "",
          batchEndDate: ""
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
  // 刷新右侧表格
  refreshRightTable();
};

// 右侧行点击事件
const onRightRowClick = (row) => {
  selectedRightRow.value = row;
};
// 删除
const handleDelete = () => {
  // TODO: 实现删除逻辑
  console.log("删除");
};

// 编辑
const handleEdit = () => {
  isEditing.value = true;
};

// 保存
const handleSave = () => {
  isEditing.value = false;
  console.log("保存数据", rightTableRef.value?.tableData);
  ElMessage.success("保存成功");
};

// 全部重新判定
const handleReJudge = () => {
  console.log("全部重新判定");
  ElMessage.info("全部重新判定");
};

// 失控处理
const handleOutOfControl = () => {
  console.log("失控处理");
  ElMessage.info("失控处理");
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

// 刷新右侧表格
const refreshRightTable = (reset = false) => {
  rightTableRef.value?.getList({}, reset);
};

// 默认选中左侧表格第一行
const selectFirstRow = async () => {
  await nextTick();
  const tableData = leftTableRef.value?.tableData;
  if (tableData && tableData.length > 0) {
    selectedLeftRow.value = tableData[0];
    // 设置表格高亮
    leftTableRef.value?.elTableRef?.setCurrentRow(tableData[0]);
    // 刷新右侧表格
    refreshRightTable();
  }
};

// 暴露方法给父组件
defineExpose({
  refreshLeftTable,
  refreshRightTable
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