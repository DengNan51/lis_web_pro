<template>
  <div class="dbxx-container h-full flex flex-col overflow-hidden">
    <!-- 表格 -->
    <div class="flex-1 min-h-0 px-3 pb-3">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :highlight-current-row="true"
        :pagination-is-show="false"
        :indexType="false"
        :get-list-api="getListApi"
        @handleCurrentChange="onRowClick"
      />
      
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import {
  getCompareInfoDetails, //对比信息表格明细
} from "@/api/server/zk/rzk.js";
// 接收父组件传递的数据
const props = defineProps({
  dynamicHeaders: {
    type: Array,
    default: () => []
  },
  queryForm: {
    type: Object,
    default: () => ({})
  },
  selectedRows: {
    type: Array,
    default: () => []
  }
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 是否编辑状态
const isEditing = ref(false);

// 固定列配置（质控项目下的子列，使用接口返回字段）
const fixedColumns = [
  { prop: "rowNo", label: "序号", width: 60, align: "center" },
  { prop: "receiveDate", label: "接收日期", minWidth: 100, align: "center" },
  { prop: "itemName", label: "项目名称", minWidth: 100, align: "center" },
  { prop: "shortCode", label: "项目简称", minWidth: 100, align: "center" }
];

// 动态生成列配置（包含二级表头）
const columns = computed(() => {
  // 固定列（质控项目一级表头）
  const cols = [
    {
      label: "质控项目",
      prop: "zkxm",
      align: "center",
      children: fixedColumns
    }
  ];
  
  // 根据接口返回的dynamicHeaders动态生成批号列（二级表头）
  const headers = props.dynamicHeaders?.length > 0 ? props.dynamicHeaders : [];
  headers.forEach((item, index) => {
    const batchIndex = index + 1;
    let children = [];
    // 根据groupDetail生成子列
    if (item.groupDetail && item.groupDetail.length > 0) {
      children = item.groupDetail.map(detail => ({
        prop: detail.props,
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

// 监听dynamicHeaders变化，刷新表格
watch(() => props.dynamicHeaders, () => {
  refreshTable();
}, { deep: true });

// 生成模拟数据
const getMockData = () => {
  return [
    { 
      id: 1, 
      rowNo: 1, 
      receiveDate: "2025-08-26", 
      itemName: "白细胞", 
      shortCode: "WBC",
      emptyValue_1: "36",
      targetValue_1: "35.002",
      receiveTime_1: "12:30:00",
      emptyValue_2: "36",
      targetValue_2: "35.002",
      receiveTime_2: "23:30:00"
    },
    { 
      id: 2, 
      rowNo: 2, 
      receiveDate: "2025-08-26", 
      itemName: "红细胞", 
      shortCode: "RBC",
      emptyValue_1: "26",
      targetValue_1: "30.12",
      receiveTime_1: "11:01:00"
    }
  ];
};

// 获取列表数据API
const getListApi = async (params) => {
  try {
    // 构建compareItems数组
    const compareItems = props.selectedRows?.map(row => ({
      qcMaterialId: row.qcMaterialId || null,
      batchId: row.batchId || '',
      concentrationLevel: row.concentrationLevel || ''
    })) || [];
    
    // 如果没有选中行，返回空数据
    if (compareItems.length === 0) {
      return {
        code: 200,
        data: {
          records: [],
          total: 0
        }
      };
    }
    
    const requestParams = {
      date: props.queryForm?.date || '',
      compareItems: compareItems
    };
    
    const res = await getCompareInfoDetails(requestParams);
    if (res.code === 200 && res.data && res.data.length > 0) {
      // 处理返回数据，添加序号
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
    console.error('获取对比信息表格数据失败:', error);
    // 接口报错时使用模拟数据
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
.dbxx-container {
  // 动态批号列表头背景色（只有表头有颜色）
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