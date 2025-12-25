<template>
  <div class="ph-container h-full flex flex-col overflow-hidden">
    <!-- 按钮区域 -->
    <div class="flex items-center mb-3">
      <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
      <el-button plain @click="handleOutOfControl">失控处理</el-button>
      <el-button type="danger" plain @click="handleDelete">删除</el-button>
    </div>
    <ShowTable
      class="pb-3"
      ref="tableRef"
      :columns="columns"
      :highlight-current-row="true"
      :pagination-is-show="false"
      :get-list-api="getListApi"
      @handleCurrentChange="onRowClick"
    >
      <!-- 报告值 - 可编辑 -->
      <template #reportValue="{ row }">
        <el-input v-model="row.reportValue" size="small" placeholder="请输入" clearable />
      </template>
      <!-- 定性描述 - 可编辑 -->
      <template #qualitativeDesc="{ row }">
        <el-input v-model="row.qualitativeDesc" size="small" placeholder="请输入" clearable />
      </template>
      <!-- 备注 - 可编辑 -->
      <template #remark="{ row }">
        <el-input v-model="row.remark" size="small" placeholder="请输入" clearable />
      </template>
      <!-- 质控状态 -->
      <template #qcStatus="{ row }">
        <el-tag v-if="row.qcStatus === 1" type="success" size="small">在控</el-tag>
        <el-tag v-else-if="row.qcStatus === 2" type="warning" size="small">警告</el-tag>
        <el-tag v-else-if="row.qcStatus === 3" type="danger" size="small">失控</el-tag>
        <el-tag v-else-if="row.qcStatus === 4" size="small">失控+</el-tag>
        <span v-else>-</span>
      </template>
      <!-- 失控规则 -->
      <template #outOfControlRule="{ row }">
        <span v-if="row.outOfControlRule" class="text-[#F5222D]">{{ row.outOfControlRule }}</span>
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

// 接收父组件传递的批号信息和仪器信息
const props = defineProps({
  batchInfo: {
    type: Object,
    default: null
  },
  instrumentInfo: {
    type: Object,
    default: null
  }
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 所有可用的列配置（根据图2的全量字段）
const allColumns = {
  rowNo: { prop: "rowNo", label: "行号", width: 60 },
  receiveDate: { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  receiveTime: { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  detectStatus: { prop: "detectStatus", label: "检测情况", minWidth: 100 },
  itemName: { prop: "itemName", label: "项目名称", minWidth: 100 },
  itemShortName: { prop: "itemShortName", label: "项目简称", minWidth: 100 },
  reportValue: { prop: "reportValue", label: "报告值", minWidth: 80, slot: "reportValue" },
  instrumentResult: { prop: "instrumentResult", label: "仪器结果", minWidth: 100 },
  targetValue: { prop: "targetValue", label: "靶值", minWidth: 80 },
  standardDeviation: { prop: "standardDeviation", label: "标准差", minWidth: 80 },
  cv: { prop: "cv", label: "CV", minWidth: 60 },
  allowCv: { prop: "allowCv", label: "允许CV", minWidth: 80 },
  tea: { prop: "tea", label: "TEa", minWidth: 60 },
  allowTe: { prop: "allowTe", label: "允许TEa", minWidth: 80 },
  qcStatus: { prop: "qcStatus", label: "质控状态", minWidth: 80, slot: "qcStatus" },
  outOfControlRule: { prop: "outOfControlRule", label: "失控规则", minWidth: 100, slot: "outOfControlRule" },
  qualitativeDesc: { prop: "qualitativeDesc", label: "定性描述", minWidth: 120, slot: "qualitativeDesc" },
  operator: { prop: "operator", label: "操作者", minWidth: 80 },
  auditStatus: { prop: "auditStatus", label: "审核状态", minWidth: 80 },
  handler: { prop: "handler", label: "处理人", minWidth: 80 },
  auditor: { prop: "auditor", label: "审核", minWidth: 80 },
  remark: { prop: "remark", label: "备注", minWidth: 100, slot: "remark" }
};

// 不同批号类型对应的列配置
const columnConfigByType = {
  // 高浓度类型：显示更多统计列
  high: ["rowNo", "receiveDate", "receiveTime", "detectStatus", "itemName", "itemShortName", "reportValue", "instrumentResult", "targetValue", "standardDeviation", "cv", "allowCv", "tea", "allowTe", "qcStatus", "outOfControlRule", "qualitativeDesc", "operator", "auditStatus", "handler", "auditor", "remark"],
  // 中浓度类型
  medium: ["rowNo", "receiveDate", "receiveTime", "detectStatus", "itemName", "itemShortName", "reportValue", "targetValue", "cv", "allowCv", "tea", "allowTe", "qcStatus", "outOfControlRule", "qualitativeDesc", "operator", "auditStatus", "handler", "auditor", "remark"],
  // 低浓度类型：显示简化列
  low: ["rowNo", "receiveDate", "receiveTime", "detectStatus", "itemName", "itemShortName", "reportValue", "qcStatus", "outOfControlRule", "qualitativeDesc", "operator", "auditStatus", "handler", "auditor", "remark"],
  // 默认：显示全部列
  default: ["rowNo", "receiveDate", "receiveTime", "detectStatus", "itemName", "itemShortName", "reportValue", "instrumentResult", "targetValue", "standardDeviation", "cv", "allowCv", "tea", "allowTe", "qcStatus", "outOfControlRule", "qualitativeDesc", "operator", "auditStatus", "handler", "auditor", "remark"]
};

// 根据批号类型动态计算列配置
const columns = computed(() => {
  const batchType = props.batchInfo?.batchType || "default";
  const columnKeys = columnConfigByType[batchType] || columnConfigByType.default;
  return columnKeys.map(key => allColumns[key]).filter(Boolean);
});

// 模拟数据（根据不同批号返回不同数据）
const mockDataByBatch = {
  yq1_batch1: [
    { id: 1, rowNo: 1, receiveDate: "2025-01-01", receiveTime: "07:00:32", detectStatus: "正常检测", itemName: "白细胞", itemShortName: "WHB", reportValue: "23.2", instrumentResult: "", targetValue: "", standardDeviation: "", cv: "", allowCv: "", tea: "", allowTe: "", qcStatus: 1, outOfControlRule: "", qualitativeDesc: "", operator: "", auditStatus: "", handler: "", auditor: "", remark: "" },
    { id: 2, rowNo: 2, receiveDate: "2025-01-01", receiveTime: "07:01:32", detectStatus: "警告未处理", itemName: "红细胞", itemShortName: "HXB", reportValue: "", instrumentResult: "", targetValue: "", standardDeviation: "", cv: "", allowCv: "", tea: "", allowTe: "", qcStatus: 2, outOfControlRule: "1-2S/1-3S", qualitativeDesc: "", operator: "", auditStatus: "", handler: "", auditor: "", remark: "" },
    { id: 3, rowNo: 3, receiveDate: "2025-01-01", receiveTime: "07:00:32", detectStatus: "失控未处理", itemName: "", itemShortName: "", reportValue: "", instrumentResult: "", targetValue: "", standardDeviation: "", cv: "", allowCv: "", tea: "", allowTe: "", qcStatus: 3, outOfControlRule: "1-2S", qualitativeDesc: "", operator: "", auditStatus: "", handler: "", auditor: "", remark: "" },
    { id: 4, rowNo: 4, receiveDate: "2025-01-01", receiveTime: "07:00:32", detectStatus: "未按时检测", itemName: "", itemShortName: "", reportValue: "", instrumentResult: "", targetValue: "", standardDeviation: "", cv: "", allowCv: "", tea: "", allowTe: "", qcStatus: null, outOfControlRule: "", qualitativeDesc: "", operator: "", auditStatus: "", handler: "", auditor: "", remark: "" },
    { id: 5, rowNo: 5, receiveDate: "2025-01-01", receiveTime: "07:00:32", detectStatus: "失控未处理", itemName: "", itemShortName: "", reportValue: "", instrumentResult: "", targetValue: "", standardDeviation: "", cv: "", allowCv: "", tea: "", allowTe: "", qcStatus: 4, outOfControlRule: "靶值:+失控:+|警告:+-", qualitativeDesc: "", operator: "", auditStatus: "", handler: "", auditor: "", remark: "" }
  ],
  yq1_batch2: [
    { id: 1, rowNo: 1, receiveDate: "2025-01-02", receiveTime: "08:00:00", detectStatus: "正常检测", itemName: "葡萄糖", itemShortName: "GLU", reportValue: "5.6", instrumentResult: "5.5", targetValue: "5.5", standardDeviation: "0.15", cv: "2.7%", allowCv: "5%", tea: "10%", allowTe: "15%", qcStatus: 1, outOfControlRule: "", qualitativeDesc: "正常", operator: "张三", auditStatus: "已审核", handler: "李四", auditor: "王五", remark: "" }
  ],
  yq2_1_batch1: [
    { id: 1, rowNo: 1, receiveDate: "2025-01-03", receiveTime: "09:00:00", detectStatus: "正常检测", itemName: "尿素", itemShortName: "BUN", reportValue: "7.2", instrumentResult: "", targetValue: "", standardDeviation: "", cv: "", allowCv: "", tea: "", allowTe: "", qcStatus: 1, outOfControlRule: "", qualitativeDesc: "正常", operator: "李四", auditStatus: "已审核", handler: "王五", auditor: "赵六", remark: "" }
  ],
  yq2_2_batch1: [
    { id: 1, rowNo: 1, receiveDate: "2025-01-04", receiveTime: "10:00:00", detectStatus: "失控未处理", itemName: "肌酐", itemShortName: "CREA", reportValue: "88", instrumentResult: "87.5", targetValue: "85", standardDeviation: "2.5", cv: "2.9%", allowCv: "5%", tea: "10%", allowTe: "15%", qcStatus: 3, outOfControlRule: "1-3S", qualitativeDesc: "失控:偏高", operator: "王五", auditStatus: "待审核", handler: "", auditor: "", remark: "" }
  ],
  yq2_2_batch2: [
    { id: 1, rowNo: 1, receiveDate: "2025-01-05", receiveTime: "11:00:00", detectStatus: "警告未处理", itemName: "总蛋白", itemShortName: "TP", reportValue: "72", instrumentResult: "71.8", targetValue: "70", standardDeviation: "1.5", cv: "2.1%", allowCv: "4%", tea: "8%", allowTe: "12%", qcStatus: 2, outOfControlRule: "1-2S", qualitativeDesc: "警告:偏高", operator: "赵六", auditStatus: "待审核", handler: "", auditor: "", remark: "" }
  ],
  yq2_2_batch3: [
    { id: 1, rowNo: 1, receiveDate: "2025-01-06", receiveTime: "12:00:00", detectStatus: "正常检测", itemName: "白蛋白", itemShortName: "ALB", reportValue: "45", instrumentResult: "", targetValue: "", standardDeviation: "", cv: "", allowCv: "", tea: "", allowTe: "", qcStatus: 1, outOfControlRule: "", qualitativeDesc: "正常", operator: "张三", auditStatus: "已审核", handler: "李四", auditor: "王五", remark: "" }
  ],
  yq3_batch1: [
    { id: 1, rowNo: 1, receiveDate: "2025-01-07", receiveTime: "13:00:00", detectStatus: "正常检测", itemName: "谷丙转氨酶", itemShortName: "ALT", reportValue: "32", instrumentResult: "31.8", targetValue: "30", standardDeviation: "1.2", cv: "4%", allowCv: "6%", tea: "12%", allowTe: "18%", qcStatus: 1, outOfControlRule: "", qualitativeDesc: "正常", operator: "李四", auditStatus: "已审核", handler: "王五", auditor: "赵六", remark: "" }
  ]
};

// 获取列表数据API
const getListApi = async (params) => {
  // TODO: 替换为实际的API调用
  // const res = await xxx_getPhList({
  //   batchId: props.batchInfo?.batchId,
  //   instrumentId: props.instrumentInfo?.id,
  //   ...params
  // });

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

// 新增
const handleAdd = () => {
  console.log("新增");
};

// 保存
const handleSave = () => {
  console.log("保存");
};

// 失控处理
const handleOutOfControl = () => {
  console.log("失控处理");
};

// 删除
const handleDelete = () => {
  if (!selectedRow.value) {
    ElMessage.warning("请先选择一条记录");
    return;
  }
  console.log("删除", selectedRow.value);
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