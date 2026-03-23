<template>
  <div class="dbxx-container h-full flex flex-col overflow-hidden">
    <!-- 按钮区域 -->
    <div class="flex items-center mb-2 mt-3 px-3">
      <!-- <el-button type="danger" @click="handleDelete">删除</el-button>
      <el-button v-if="!isEditing" type="primary" @click="handleEdit">编辑</el-button>
      <el-button v-else type="primary" @click="handleSave">保存</el-button> -->
      <!-- <el-button plain @click="handleOutOfControl">失控处理</el-button> -->
    </div>
    <!-- 复选框区域 -->
    <!-- <div class="flex items-center px-3">
      <el-checkbox v-model="checkOptions.excludeCalc">失控数据不参与计算</el-checkbox>
      <el-checkbox v-model="checkOptions.showUnused">显示不使用质控数据</el-checkbox>
    </div> -->
    <!-- 表格 -->
    <div class="flex-1 min-h-0 px-3 pb-3">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :highlight-current-row="true"
        :pagination-is-show="false"
        :index-type="false"
        :get-list-api="getListApi"
        @handleCurrentChange="onRowClick"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, reactive, watch,inject } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { getCompareInfoList } from "@/api/server/zk/yzk_dnd.js";
const switchZkComp = inject("switchZkComp", null);

// 接收父组件传递的数据
const props = defineProps({
  dynamicHeaders: {
    type: Array,
    default: () => []
  },
  selectedItem: {
    type: Object,
    default: null
  },
  dateRange: {
    type: Array,
    default: () => []
  },
  selectedRows: {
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

// 固定列配置（序号和接收日期是固定的）
const fixedColumns = [
  { prop: "rowNo", label: "序号", width: 60, align: "center" },
  { prop: "receiveDate", label: "接收日期", minWidth: 100, align: "center" }
];

// 动态生成列配置（包含二级表头）
const columns = computed(() => {
  // 固定列
  const cols = [...fixedColumns];
  
  // 根据接口返回的dynamicHeaders动态生成批号列（二级表头）
  const headers = props.dynamicHeaders?.length > 0 ? props.dynamicHeaders : [];
  headers.forEach((item, index) => {
    const batchIndex = index + 1;
    let children = [];
    // 根据groupDetail生成子列
    if (item.groupDetail && item.groupDetail.length > 0) {
      children = item.groupDetail.map(detail => ({
        prop: detail.properties,
        label: detail.label,
        minWidth: 80,
        align: "center",
        headerClassName: `batch-header-batch${batchIndex}`
      }));
    }
    cols.push({
      label: item.tableName,
      prop: item.resultId,
      align: "center",
      headerClassName: `batch-header-batch${batchIndex}`,
      children: children
    });
  });
  
  return cols;
});

// mock数据
const getMockData = () => {
  return {
    code: 200,
    data: {
      records: [
        { 
          id: 1, 
          rowNo: 1, 
          receiveDate: "2025-11-11",
          emptyValue_1: "36",
          targetValue_1: "35.002",
          receiveTime_1: "11:00:00",
          emptyValue_2: "36",
          targetValue_2: "35.002",
          receiveTime_2: "12:00:00"
        },
        { 
          id: 2, 
          rowNo: 2, 
          receiveDate: "2025-11-11",
          emptyValue_1: "17",
          targetValue_1: "",
          receiveTime_1: "",
          emptyValue_2: "",
          targetValue_2: "",
          receiveTime_2: ""
        }
      ],
      total: 2
    }
  };
};

// 获取列表数据API
const getListApi = async (params) => {
  // 如果没有选中项目或没有选中行，返回空数据
  if (!props.selectedItem || !props.selectedRows || props.selectedRows.length === 0) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
  
  try {
    // 收集选中行的batchId
    const batchIds = props.selectedRows.map(row => row.batchId).filter(id => id);
    
    const requestParams = {
      instrumentId: props.selectedItem.instrumentId,
      itemId: props.selectedItem.itemId,
      startTime: props.dateRange?.[0] || '',
      endTime: props.dateRange?.[1] || '',
      batchIds: batchIds,
      outOfControlDateFlag: checkOptions.excludeCalc ? 1 : 0,
      deleteDateFlag: checkOptions.showUnused ? 1 : 0
    };
    
    const res = await getCompareInfoList(requestParams);
    if (res.code === 200 && res.data) {
      // 为数据添加序号
      const records = (res.data || []).map((item, index) => ({
        ...item,
        rowNo: index + 1
      }));
      return {
        code: 200,
        data: {
          records: records,
          total: records.length
        }
      };
    }
    // 接口无数据时使用mock数据
    return getMockData();
  } catch (error) {
    console.error('获取对比信息列表失败:', error);
    // 接口失败时使用mock数据
    return getMockData();
  }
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

// 监听dynamicHeaders变化，刷新表格
watch(() => props.dynamicHeaders, () => {
  refreshTable();
}, { deep: true });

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
.dbxx-container {
  // 动态质控物列表头背景色
  :deep(.el-table) {
    // 批号1 - 绿色背景
    th.batch-header-batch1 {
      background-color: #e8f5e9 !important;
    }
    
    // 批号2 - 橙色背景
    th.batch-header-batch2 {
      background-color: #fff3e0 !important;
    }
    
    // 批号3 - 红色背景
    th.batch-header-batch3 {
      background-color: #ffebee !important;
    }
  }
}
</style>