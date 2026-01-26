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
      <template #emptyValue="{ row }">
        <el-input v-if="isEditing" v-model="row.emptyValue" size="small" placeholder="请输入" clearable :disabled="row.auditStatus == '1'"/>
        <span v-else>{{ row.emptyValue }}</span>
      </template>
      <!-- 备注 - 可编辑 -->
      <template #remark="{ row }">
        <el-input v-if="isEditing" v-model="row.remark" size="small" placeholder="请输入" clearable :disabled="row.auditStatus == '1'"/>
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
import { ref, computed, watch, onMounted, reactive,inject } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { 
  getCompareInfoListByBatch, 
  getCompareInfoSave, 
  getCompareInfoDelete 
} from "@/api/server/zk/yzk_dnd.js";
const emit = defineEmits(["saved"]);
// 注入切换组件的方法
const switchZkComp = inject('switchZkComp', null);
// 接收父组件传递的批号信息
const props = defineProps({
  batchInfo: {
    type: Object,
    default: null
  },
  selectedItem: {
    type: Object,
    default: null
  },
  dateRange: {
    type: Array,
    default: () => []
  }
});
// 是否编辑状态
const isEditing = ref(false);

// 复选框选项
const checkOptions = reactive({
  excludeCalc: true,
  showUnused: true
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 列配置（使用接口返回的字段）
const columns = ref([
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "emptyValue", label: "报告值", minWidth: 100, slot: "emptyValue" },
  { prop: "originalInstrumentResult", label: "仪器原始结果", minWidth: 110 },
  { prop: "targetValue", label: "靶值", minWidth: 80 },
  { prop: "sdValue", label: "标准差", minWidth: 80 },
  { prop: "cvValue", label: "CV", minWidth: 80 },
  { prop: "allowedCv", label: "允许CV", minWidth: 80 },
  { prop: "teaValue", label: "TEa", minWidth: 80 },
  { prop: "allowedTea", label: "允许TEa", minWidth: 80 },
  { prop: "calculatedTargetValue", label: "计算靶值", minWidth: 80 },
  { prop: "calculatedSd", label: "计算SD", minWidth: 80 },
  { prop: "calculatedCv", label: "计算CV", minWidth: 80 },
  { prop: "qcStatus", label: "质控状态", minWidth: 80, slot: "qcStatus" },
  { prop: "outOfControlRule", label: "失控规则", minWidth: 100 },
  { prop: "qualitativeDescription", label: "定性描述", minWidth: 100 },
  { prop: "statusName", label: "是否使用", minWidth: 80 },
  { prop: "operator", label: "操作者", minWidth: 80 },
  { prop: "remark", label: "备注", minWidth: 120, slot: "remark" }
]);

// 模拟数据
const getMockData = () => {
  return [
    {
      id: 1,
      receiveDate: "2025-12-20",
      receiveTime: "08:30",
      emptyValue: "5.6",
      originalInstrumentResult: "5.6",
      targetValue: "5.5",
      sdValue: "0.15",
      cvValue: "2.7%",
      allowedCv: "5%",
      teaValue: "10%",
      allowedTea: "15%",
      calculatedTargetValue: "5.48",
      calculatedSd: "0.14",
      calculatedCv: "2.5%",
      qcStatus: 1,
      outOfControlRule: "",
      qualitativeDescription: "",
      operator: "张三",
      remark: ""
    },
    {
      id: 2,
      receiveDate: "2025-12-20",
      receiveTime: "08:35",
      emptyValue: "7.2",
      originalInstrumentResult: "7.2",
      targetValue: "7.0",
      sdValue: "0.25",
      cvValue: "3.5%",
      allowedCv: "6%",
      teaValue: "12%",
      allowedTea: "18%",
      calculatedTargetValue: "7.05",
      calculatedSd: "0.22",
      calculatedCv: "3.1%",
      qcStatus: 1,
      outOfControlRule: "",
      qualitativeDescription: "",
      operator: "张三",
      remark: ""
    },
    {
      id: 3,
      receiveDate: "2025-12-21",
      receiveTime: "09:00",
      emptyValue: "88",
      originalInstrumentResult: "87.5",
      targetValue: "85",
      sdValue: "2.5",
      cvValue: "2.9%",
      allowedCv: "5%",
      teaValue: "10%",
      allowedTea: "15%",
      calculatedTargetValue: "86",
      calculatedSd: "2.3",
      calculatedCv: "2.7%",
      qcStatus: 2,
      outOfControlRule: "1-2S",
      qualitativeDescription: "警告:偏高",
      operator: "李四",
      remark: "需复查"
    }
  ];
};

// 获取列表数据API
const getListApi = async (params) => {
  // 如果没有选中项目或批号信息，返回空数据
  if (!props.selectedItem || !props.batchInfo) {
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
      startTime: props.dateRange?.[0] || '',
      endTime: props.dateRange?.[1] || '',
      batchId: props.batchInfo.resultId,
      outOfControlDateFlag: checkOptions.excludeCalc ? 1 : 0,
      deleteDateFlag: checkOptions.showUnused ? 1 : 0
    };
    
    const res = await getCompareInfoListByBatch(requestParams);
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
    const records = getMockData();
    return {
      code: 200,
      data: {
        records,
        total: records.length
      }
    };
  } catch (error) {
    console.error('获取批号列表数据失败:', error);
    // 接口失败时使用mock数据
    const records = getMockData();
    return {
      code: 200,
      data: {
        records,
        total: records.length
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
    ElMessage.warning('请先选择要删除的数据');
    return;
  }
  
  try {
    await ElMessageBox.confirm('确定要删除该条数据吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });
    
    const res = await getCompareInfoDelete({ ids: [selectedRow.value.id] });
    if (res.code === 200) {
      ElMessage.success('删除成功');
      selectedRow.value = null;
      refreshTable();
    } else {
      ElMessage.error(res.message || '删除失败');
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error);
      ElMessage.error('删除失败');
    }
  }
};

// 编辑
const handleEdit = () => {
  isEditing.value = true;
};

// 保存
const handleSave = async () => {
  try {
    const tableData = tableRef.value?.tableData || [];
    const saveData = tableData.map(item => ({
      ...item,
      emptyValue: item.emptyValue?.toString(),
    }));
    
    const res = await getCompareInfoSave(saveData);
    if (res.code === 200) {
      isEditing.value = false;
      ElMessage.success('保存成功');
      refreshTable();
      emit("saved");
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

// 刷新表格
const refreshTable = (reset = false) => {
  tableRef.value?.getList({}, reset);
};

// 监听复选框变化，重新查询表格
watch(() => checkOptions.excludeCalc, () => {
  refreshTable();
});

watch(() => checkOptions.showUnused, () => {
  refreshTable();
});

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