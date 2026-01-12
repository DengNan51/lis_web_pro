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
      <template #emptyValue="{ row }">
        <el-input v-if="isEditing" v-model="row.emptyValue" size="small" placeholder="请输入" clearable :disabled="row.auditStatus === 1"/>
        <span v-else>{{ row.emptyValue }}</span>
      </template>
      <!-- 备注 - 可编辑 -->
      <template #remark="{ row }">
        <el-input v-if="isEditing" v-model="row.remark" size="small" placeholder="请输入" clearable :disabled="row.auditStatus === 1"/>
        <span v-else>{{ row.remark }}</span>
      </template>
      <!-- 质控状态 -->
      <template #outOfControlFlag="{ row }">
        <el-tag v-if="row.outOfControlFlag === 0" type="success" size="small">在控</el-tag>
        <el-tag v-else-if="row.outOfControlFlag === 2" type="warning" size="small">警告</el-tag>
        <el-tag v-else-if="row.outOfControlFlag === 1" type="danger" size="small">失控</el-tag>
        <span v-else>{{ row.outOfControlFlagName || '-' }}</span>
      </template>
    </ShowTable>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  getCompareInfxoGroupDetail, //相关信息-动态tab的表格明细
} from "@/api/server/zk/rjk.js";
import {
  getUpdateProjectDisplayDelete, //动态tabs下的删除
  getUpdateQcInfo, //动态tabs下的编辑
} from "@/api/server/zk/rzk.js";
// 接收父组件传递的数据
const props = defineProps({
  batchInfo: {
    type: Object,
    default: null
  },
  queryForm: {
    type: Object,
    default: () => ({})
  }
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 是否编辑状态
const isEditing = ref(false);

// 表格列配置（使用接口返回字段）
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 100 },
  { prop: "shortCode", label: "项目简称", minWidth: 100 },
  { prop: "checkSituation", label: "检测情况", minWidth: 100 },
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "emptyValue", label: "报告值", minWidth: 100, slot: "emptyValue" },
  { prop: "measuredValue", label: "仪器原始结果", minWidth: 100 },
  { prop: "targetValue", label: "靶值", minWidth: 80 },
  { prop: "stdDev", label: "标准差", minWidth: 80 },
  { prop: "cvValue", label: "CV", minWidth: 80 },
  { prop: "allowCvValue", label: "允许CV", minWidth: 80 },
  { prop: "teaValue", label: "TEa", minWidth: 80 },
  { prop: "allowTeaValue", label: "允许TE", minWidth: 80 },
  { prop: "outOfControlFlag", label: "质控状态", minWidth: 80, slot: "outOfControlFlag" },
  { prop: "ruleName", label: "失控规则", minWidth: 100 },
  { prop: "qualitativeDesc", label: "定性描述", minWidth: 120 },
  { prop: "isUseName", label: "是否使用", minWidth: 80 },
  { prop: "outOfIsProcessedName", label: "失控是否处理", minWidth: 100 },
  { prop: "qcOperatorName", label: "质控操作人", minWidth: 100 },
  { prop: "auditStatusName", label: "审核状态", minWidth: 80 },
  { prop: "outOfHandlerUserName", label: "失控处理人", minWidth: 100 },
  { prop: "auditUserName", label: "审核人", minWidth: 80 },
  { prop: "remark", label: "备注", minWidth: 120, slot: "remark" }
];

// 生成模拟数据
const getMockData = () => {
  return [
    {
      resultId:1,
      rowNo: 1,
      itemName: "葡萄糖",
      shortCode: "GLU",
      checkSituation: "正常检测",
      receiveDate: "2025-12-20",
      receiveTime: "08:30",
      emptyValue: 5.6,
      measuredValue: 5.5,
      targetValue: "5.5",
      stdDev: 0.15,
      cvValue: 2.7,
      allowCvValue: 5,
      teaValue: 10,
      allowTeaValue: 15,
      outOfControlFlag: 0,
      outOfControlFlagName: "在控",
      ruleName: "2313",
      qualitativeDesc: "hahah",
      qcOperatorName: "张三",
      auditStatus: 1,
      auditUserName: "王五",
      outOfHandlerUserName: "12313",
      remark: "12313"
    }
  ];
};

// 获取列表数据API
const getListApi = async (params) => {
  try {
    const requestParams = {
      batchId: props.batchInfo?.batchId || '',
      concentrationLevel: props.batchInfo?.concentrationLevel || '',
      qcMaterialId: props.batchInfo?.qcMaterialId || null,
      date: props.queryForm?.date || ''
    };
    const res = await getCompareInfxoGroupDetail(requestParams);
    if (res.code === 200 && res.data && res.data.length > 0) {
      const records = res.data.map((item, idx) => ({
        ...item,
        rowNo: idx + 1
      }));
      return {
        code: 200,
        data: {
          records: records,
          total: records.length
        }
      };
    }
    // 接口无数据时使用模拟数据
    const mockRecords = getMockData();
    return {
      code: 200,
      data: {
        records: mockRecords,
        total: mockRecords.length
      }
    };
  } catch (error) {
    console.error('获取动态tab表格数据失败:', error);
    const mockRecords = getMockData();
    return {
      code: 200,
      data: {
        records: mockRecords,
        total: mockRecords.length
      }
    };
  }
};

// 行点击事件
const onRowClick = (row) => {
  selectedRow.value = row;
};

// 删除
const handleDelete = async () => {
  if (!selectedRow.value) {
    ElMessage.warning('请先选择要删除的行');
    return;
  }
  const resultId = selectedRow.value.resultId;
  if (!resultId) {
    ElMessage.warning('该行数据无法删除');
    return;
  }
  try {
    const res = await getUpdateProjectDisplayDelete({ resultId });
    if (res.code === 200) {
      ElMessage.success('删除成功');
      selectedRow.value = null;
      refreshTable();
    } else {
      ElMessage.error(res.message || '删除失败');
    }
  } catch (error) {
    console.error('删除失败:', error);
    ElMessage.error('删除失败');
  }
};

// 编辑
const handleEdit = () => {
  isEditing.value = true;
};

// 保存
const handleSave = async () => {
  const tableData = tableRef.value?.tableData || [];
  if (tableData.length === 0) {
    ElMessage.warning('没有可保存的数据');
    return;
  }
  // 筛选需要传的字段
  const saveData = tableData.map(item => ({
    resultId: item.resultId || 0,
    emptyValue: item.emptyValue || 0,
    remark: item.remark || ''
  }));
  try {
    const res = await getUpdateQcInfo(saveData);
    if (res.code === 200) {
      ElMessage.success('保存成功');
      isEditing.value = false;
      refreshTable();
    } else {
      ElMessage.error(res.message || '保存失败');
    }
  } catch (error) {
    console.error('保存失败:', error);
    ElMessage.error('保存失败');
  }
};

// 失控处理
const handleOutOfControl = () => {
  const tableData = tableRef.value?.tableData || [];
  if (tableData.length === 0) {
    ElMessage.warning('没有需要处理的数据');
    return;
  }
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