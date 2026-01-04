<template>
  <div class="ph-container h-full flex flex-col overflow-hidden">
    <!-- 按钮区域 -->
    <div class="flex items-center mb-3">
      <el-button type="danger" @click="handleDelete">删除</el-button>
      <el-button v-if="!isEditing" type="primary" @click="handleEdit">编辑</el-button>
      <el-button v-else type="primary" @click="handleSave">保存</el-button>
      <el-button plain @click="handleOutOfControl">失控处理</el-button>
    </div>
    <ShowTable class="pb-3" ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
      <!-- 报告值 - 可编辑 -->
      <template #reportValue="{ row }">
        <el-input v-if="isEditing" v-model="row.reportValue" size="small" placeholder="请输入" clearable />
        <span v-else>{{ row.reportValue }}</span>
      </template>
      <!-- 定性描述 - 可编辑 -->
      <template #qualitativeDesc="{ row }">
        <el-input v-if="isEditing" v-model="row.qualitativeDesc" size="small" placeholder="请输入" clearable />
        <span v-else>{{ row.qualitativeDesc }}</span>
      </template>
      <!-- 备注 - 可编辑 -->
      <template #remark="{ row }">
        <el-input v-if="isEditing" v-model="row.remark" size="small" placeholder="请输入" clearable />
        <span v-else>{{ row.remark }}</span>
      </template>
      <!-- 质控状态 -->
      <template #qcStatus="{ row }">
        <el-tag v-if="row.qcStatus === 1" type="success" size="small">在控</el-tag>
        <el-tag v-else-if="row.qcStatus === 2" type="warning" size="small">警告</el-tag>
        <el-tag v-else-if="row.qcStatus === 3" type="danger" size="small">失控</el-tag>
        <span v-else>-</span>
      </template>
    </ShowTable>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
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

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 是否编辑状态
const isEditing = ref(false);

// 所有可用的列配置
const allColumns = {
  rowNo: { prop: "rowNo", label: "行号", width: 60 },
    receiveDate: { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  receiveTime: { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  detectStatus: { prop: "detectStatus", label: "检测情况", minWidth: 100 },
  itemName: { prop: "itemName", label: "项目名称", minWidth: 100 },
  itemShortName: { prop: "itemShortName", label: "项目简称", minWidth: 100 },
  reportValue: { prop: "reportValue", label: "报告值", minWidth: 100, slot: "reportValue" },
  originalValue: { prop: "originalValue", label: "仪器原始结果", minWidth: 100 },
  targetValue: { prop: "targetValue", label: "靶值", minWidth: 80 },
  standardDeviation: { prop: "standardDeviation", label: "标准差", minWidth: 80 },
  cv: { prop: "cv", label: "CV", minWidth: 80 },
  allowCv: { prop: "allowCv", label: "允许CV", minWidth: 80 },
  tea: { prop: "tea", label: "TEa", minWidth: 80 },
  allowTe: { prop: "allowTe", label: "允许TE", minWidth: 80 },
  qcStatus: { prop: "qcStatus", label: "质控状态", minWidth: 80, slot: "qcStatus" },
  outOfControlRule: { prop: "outOfControlRule", label: "失控规则", minWidth: 100 },
  qualitativeDesc: { prop: "qualitativeDesc", label: "定性描述", minWidth: 120, slot: "qualitativeDesc" },
  isUsed: { prop: "isUsed", label: "是否使用", minWidth: 80 },
  operator: { prop: "operator", label: "操作者", minWidth: 80 },
  auditStatus: { prop: "auditStatus", label: "审核状态", minWidth: 80 },
  handler: { prop: "handler", label: "处理人", minWidth: 80 },
  auditor: { prop: "auditor", label: "审核人", minWidth: 80 },
  remark: { prop: "remark", label: "备注", minWidth: 120, slot: "remark" }
};

// 不同批号类型对应的列配置
const columnConfigByType = {
  // 高浓度类型：显示更多统计列
  high: ["rowNo", "itemName", "itemShortName", "receiveDate", "receiveTime", "reportValue", "targetValue", "standardDeviation", "cv", "allowCv", "tea", "allowTe", "qcStatus", "outOfControlRule", "qualitativeDesc", "isUsed", "operator", "auditStatus", "handler", "auditor", "remark"],
  // 中浓度类型：显示基础列
  medium: ["rowNo", "itemName", "itemShortName", "detectStatus", "receiveDate", "receiveTime", "reportValue", "originalValue", "qcStatus", "outOfControlRule", "qualitativeDesc", "isUsed", "operator", "auditStatus", "handler", "auditor", "remark"],
  // 低浓度类型：显示简化列
  low: ["rowNo", "itemName", "itemShortName", "detectStatus", "receiveDate", "receiveTime", "reportValue", "originalValue", "qcStatus", "outOfControlRule", "qualitativeDesc", "isUsed", "operator", "auditStatus", "handler", "auditor", "remark"],
  // 默认：显示全部列
  default: [
    "rowNo",
    "itemName",
    "itemShortName",
    "detectStatus",
    "receiveDate",
    "receiveTime",
    "reportValue",
    "originalValue",
    "targetValue",
    "standardDeviation",
    "cv",
    "allowCv",
    "tea",
    "allowTe",
    "qcStatus",
    "outOfControlRule",
    "operator",
    "qualitativeDesc",
    "isUsed",
    "auditStatus",
    "handler",
    "auditor",
    "remark"
  ]
};

// 根据批号类型动态计算列配置
const columns = computed(() => {
  const batchType = props.batchInfo?.batchType || "default";
  const columnKeys = columnConfigByType[batchType] || columnConfigByType.default;
  return columnKeys.map((key) => allColumns[key]).filter(Boolean);
});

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
}
</style>