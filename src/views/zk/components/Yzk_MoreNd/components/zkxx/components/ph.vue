<template>
  <div class="ph-container h-full flex flex-col overflow-hidden">
    <!-- 按钮区域 -->
    <div class="flex items-center mb-2 mt-3">
      <el-button type="danger" @click="handleDelete">删除</el-button>
      <el-button v-if="!isEditing" type="primary" @click="handleEdit">编辑</el-button>
      <el-button v-else type="primary" @click="handleSave">保存</el-button>
      <el-button plain @click="handleOutOfControl">失控处理</el-button>
    </div>
        <!-- 复选框区域 -->
      <div class="flex items-center">
        <el-checkbox v-model="checkOptions.excludeCalc">失控数据不参与计算</el-checkbox>
        <el-checkbox v-model="checkOptions.showUnused">显示不使用质控数据</el-checkbox>
      </div>
    <ShowTable class="pb-3" ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
      <!-- 报告值 - 可编辑 -->
      <template #qcData="{ row }">
        <el-input v-if="isEditing" v-model="row.qcData" size="small" placeholder="请输入" clearable />
        <span v-else>{{ row.qcData }}</span>
      </template>
      <!-- 报告值 - 可编辑 -->
      <template #reportValue="{ row }">
        <el-input v-if="isEditing" v-model="row.reportValue" size="small" placeholder="请输入" clearable />
        <span v-else>{{ row.reportValue }}</span>
      </template>
      <!-- 定性描述 - 可编辑 -->
      <template #qualitativeDesc="{ row }">
        <el-input v-model="row.qualitativeDesc" size="small" placeholder="请输入" clearable />
      </template>
      <!-- 备注 - 可编辑 -->
      <template #remark="{ row }">
        <el-input v-if="isEditing" v-model="row.remark" size="small" placeholder="请输入" clearable />
        <span v-else>{{ row.remark }}</span>
      </template>
      <!-- 质控状态 -->
      <template #qcStatus="{ row }">
        <span v-if="row.qcStatus === 1" class="status-tag status-in-control">在控</span>
        <span v-else-if="row.qcStatus === 2" class="status-tag status-warning">警告</span>
        <span v-else-if="row.qcStatus === 3" class="status-tag status-out-control">失控</span>
        <span v-else>-</span>
      </template>
    </ShowTable>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted,reactive } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";

// 接收父组件传递的批号信息
const props = defineProps({
  batchInfo: {
    type: Object,
    default: null
  }
});
// 是否编辑状态
const isEditing = ref(false);

// 复选框选项
const checkOptions = reactive({
  excludeCalc: false,
  showUnused: false
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 列配置（根据图2和图3的字段并集）
const columns = ref([
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "qcData", label: "报告值", minWidth: 100, slot: "qcData" },
  { prop: "targetValue", label: "靶值", minWidth: 80 },
  { prop: "standardDeviation", label: "标准差", minWidth: 80 },
  { prop: "cv", label: "CV", minWidth: 80 },
  { prop: "allowCv", label: "允许CV", minWidth: 80 },
  { prop: "tea", label: "TEa", minWidth: 80 },
  { prop: "allowTea", label: "允许TEa", minWidth: 80 },
  { prop: "calcTargetValue", label: "计算靶值", minWidth: 80 },
  { prop: "calcSd", label: "计算SD", minWidth: 80 },
  { prop: "calcCv", label: "计算CV", minWidth: 80 },
  { prop: "qcStatus", label: "质控状态", minWidth: 80, slot: "qcStatus" },
  { prop: "outOfControlRule", label: "失控规则", minWidth: 100 },
  { prop: "isUsed", label: "是否使用", minWidth: 80 },
  { prop: "operator", label: "操作者", minWidth: 80 },
  { prop: "remark", label: "备注", minWidth: 120, slot: "remark" }
]);

// 模拟数据（根据不同批号返回不同数据）
const mockDataByBatch = {
  batch_1h_1: [
    {
      id: 1,
      rowNo: 1,
      itemName: "葡萄糖",
      itemShortName: "GLU",
      receiveDate: "2025-12-20",
      receiveTime: "08:30",
      reportValue: "5.6",
      targetValue: "5.5",
      standardDeviation: "0.15",
      cv: "2.7%",
      allowCv: "5%",
      tea: "10%",
      allowTe: "15%",
      qcStatus: 1,
      outOfControlRule: "",
      operator: "张三",
      auditStatus: "已审核",
      handler: "李四",
      auditor: "王五",
      remark: ""
    },
    {
      id: 2,
      rowNo: 2,
      itemName: "尿素",
      itemShortName: "BUN",
      receiveDate: "2025-12-20",
      receiveTime: "08:35",
      reportValue: "7.2",
      targetValue: "7.0",
      standardDeviation: "0.25",
      cv: "3.5%",
      allowCv: "6%",
      tea: "12%",
      allowTe: "18%",
      qcStatus: 1,
      outOfControlRule: "",
      operator: "张三",
      auditStatus: "已审核",
      handler: "李四",
      auditor: "王五",
      remark: ""
    }
  ],
  batch_1h_2: [
    {
      id: 1,
      rowNo: 1,
      itemName: "肌酐",
      itemShortName: "CREA",
      detectStatus: "正常检测",
      receiveDate: "2025-12-20",
      receiveTime: "09:00",
      reportValue: "88",
      originalValue: "87.5",
      operator: "张三",
      qcStatus: 2,
      outOfControlRule: "1-2S",
      qualitativeDesc: "警告:偏高",
      auditStatus: "待审核",
      handler: "",
      auditor: "",
      remark: "需复查"
    }
  ],
  batch_2m_1: [
    {
      id: 1,
      rowNo: 1,
      itemName: "总蛋白",
      itemShortName: "TP",
      detectStatus: "正常检测",
      receiveDate: "2025-12-21",
      receiveTime: "10:00",
      reportValue: "72",
      originalValue: "71.8",
      qcStatus: 1,
      outOfControlRule: "",
      operator: "李四",
      qualitativeDesc: "正常",
      auditStatus: "已审核",
      handler: "王五",
      auditor: "赵六",
      remark: ""
    },
    {
      id: 2,
      rowNo: 2,
      itemName: "白蛋白",
      itemShortName: "ALB",
      detectStatus: "正常检测",
      receiveDate: "2025-12-21",
      receiveTime: "10:05",
      reportValue: "45",
      originalValue: "44.8",
      qcStatus: 1,
      outOfControlRule: "",
      operator: "李四",
      qualitativeDesc: "正常",
      auditStatus: "已审核",
      handler: "王五",
      auditor: "赵六",
      remark: ""
    },
    {
      id: 3,
      rowNo: 3,
      itemName: "球蛋白",
      itemShortName: "GLB",
      detectStatus: "警告未处理",
      receiveDate: "2025-12-21",
      receiveTime: "10:10",
      reportValue: "28",
      originalValue: "27.5",
      qcStatus: 2,
      outOfControlRule: "1-2S",
      operator: "李四",
      qualitativeDesc: "警告:偏高",
      auditStatus: "待审核",
      handler: "",
      auditor: "",
      remark: ""
    }
  ],
  batch_2m_2: [
    {
      id: 1,
      rowNo: 1,
      itemName: "谷丙转氨酶",
      itemShortName: "ALT",
      detectStatus: "失控未处理",
      receiveDate: "2025-12-22",
      receiveTime: "11:00",
      reportValue: "85",
      originalValue: "84.2",
      qcStatus: 3,
      outOfControlRule: "1-3S",
      operator: "王五",
      qualitativeDesc: "失控:严重偏高",
      auditStatus: "待审核",
      handler: "",
      auditor: "",
      remark: "需重新检测"
    }
  ],
  batch_2m_3: [
    {
      id: 1,
      rowNo: 1,
      itemName: "谷草转氨酶",
      itemShortName: "AST",
      detectStatus: "正常检测",
      receiveDate: "2025-12-22",
      receiveTime: "14:00",
      reportValue: "32",
      originalValue: "31.8",
      qcStatus: 1,
      outOfControlRule: "",
      operator: "赵六",
      qualitativeDesc: "正常",
      auditStatus: "已审核",
      handler: "张三",
      auditor: "李四",
      remark: ""
    }
  ],
  batch_3l_1: [
    {
      id: 1,
      rowNo: 1,
      itemName: "尿酸",
      itemShortName: "UA",
      detectStatus: "正常检测",
      receiveDate: "2025-12-23",
      receiveTime: "08:00",
      reportValue: "320",
      originalValue: "318",
      operator: "张三",
      qcStatus: 1,
      outOfControlRule: "",
      qualitativeDesc: "正常",
      auditStatus: "已审核",
      handler: "李四",
      auditor: "王五",
      remark: ""
    },
    {
      id: 2,
      rowNo: 2,
      itemName: "胆固醇",
      itemShortName: "CHOL",
      detectStatus: "未按时检测",
      receiveDate: "2025-12-23",
      receiveTime: "08:30",
      reportValue: "",
      originalValue: "",
      operator: "",
      qcStatus: null,
      outOfControlRule: "",
      qualitativeDesc: "",
      auditStatus: "未检测",
      handler: "",
      auditor: "",
      remark: "设备故障"
    }
  ]
};

// 获取列表数据API
const getListApi = async (params) => {
  // TODO: 替换为实际的API调用
  // const res = await xxx_getTableList({
  //     pageNum: params?.pageNum || params?.currentPage || 1,
  //     pageSize: params?.pageSize || 20,
  //     batchId: props.batchInfo?.batchId
  // });
  // return res;

  // 根据批号返回对应的模拟数据
  const batchId = props.batchInfo?.batchId;
  const records = mockDataByBatch[batchId] || [];

  return {
    code: 200,
    data: {
      records,
      total: records.length
    }
  };
};

// 行点击事件
const onRowClick = (row) => {
  selectedRow.value = row;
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
  // TODO: 实现保存逻辑
  console.log("保存", tableRef.value?.tableData);
  isEditing.value = false;
  ElMessage.success("保存成功");
};

// 失控处理
const handleOutOfControl = () => {
  // TODO: 实现失控处理逻辑
  console.log("失控处理");
};

// 刷新表格
const refreshTable = (reset = false) => {
  tableRef.value?.getList({}, reset);
};

// 暴露方法给父组件
defineExpose({
  refreshTable
});

onMounted(() => {
  refreshTable();
});
</script>

<style lang="scss" scoped>
.ph-container {
  padding: 0px 12px;
  
  .status-tag {
    display: inline-block;
    padding: 2px 8px;
    font-size: 12px;
    border-radius: 2px;
    color: #fff;
  }
  
  .status-in-control {
    background-color: #52c41a;
  }
  
  .status-warning {
    background-color: #faad14;
  }
  
  .status-out-control {
    background-color: #f5222d;
  }
}
</style>