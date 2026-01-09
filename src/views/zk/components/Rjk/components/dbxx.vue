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
      >
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import {
  getCompareInfoGroupDetails , //相关信息-对比信息表格明细
} from "@/api/server/zk/rjk.js";
// 接收父组件传递的仪器信息、动态表头和日期
const props = defineProps({
  instrumentInfo: {
    type: Object,
    default: null
  },
  dynamicHeaders: {
    type: Array,
    default: () => []
  },
  date: {
    type: String,
    default: ''
  }
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 固定列配置（质控项目）
const fixedColumns = [
  { prop: "rowNo", label: "序号", width: 60 },
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 100 },
  { prop: "shortCode", label: "项目简称", minWidth: 100 }
];

// 动态生成列配置（包含二级表头）- 直接使用接口字段
const columns = computed(() => {
  // 固定列（质控项目）
  const cols = [
    {
      label: "质控项目",
      prop: "zkxm",
      align: "center",
      children: fixedColumns
    }
  ];
  
  // 优先使用接口返回的dynamicHeaders
  const headers = props.dynamicHeaders?.length > 0 ? props.dynamicHeaders : [];
  
  // 动态批号列（二级表头）
  headers.forEach((item, index) => {
    const batchIndex = index + 1;
    
    // 使用接口返回的groupDetail生成子列
    let children = [];
    if (item.groupDetail && item.groupDetail.length > 0) {
      children = item.groupDetail.map(detail => ({
        prop: detail.prop || detail.props,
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

// 生成模拟数据
const getMockData = () => {
  const headers = props.dynamicHeaders || [];
  const mockRecords = [
    { receiveDate: '2025-11-11', itemName: '白细胞', shortCode: 'WBC' },
    { receiveDate: '2025-11-11', itemName: '红细胞', shortCode: 'HXB' },
    { receiveDate: '2025-11-12', itemName: '血红蛋白', shortCode: 'HGB' }
  ];
  
  // 根据动态表头生成动态字段
  mockRecords.forEach((record, recordIndex) => {
    headers.forEach((item) => {
      if (item.groupDetail && item.groupDetail.length > 0) {
        item.groupDetail.forEach((detail) => {
          const prop = detail.prop || detail.props;
          if (prop.includes('Value') || prop.includes('value')) {
            record[prop] = (30 + recordIndex * 5).toString();
          } else if (prop.includes('target') || prop.includes('Target')) {
            record[prop] = (29.5 + recordIndex * 5).toFixed(3);
          } else if (prop.includes('Time') || prop.includes('time')) {
            record[prop] = `${10 + recordIndex}:00:00`;
          }
        });
      }
    });
  });
  
  return mockRecords.map((item, index) => ({
    ...item,
    rowNo: index + 1
  }));
};

// 获取列表数据API
const getListApi = async (params) => {
  try {
    const requestParams = {
      instrumentId: props.instrumentInfo?.id || 0,
      date: props.date || ''
    };
    const res = await getCompareInfoGroupDetails(requestParams);
    if (res.code === 200 && res.data && res.data.length > 0) {
      // 接口返回的data是数组，添加序号
      const records = res.data.map((item, index) => ({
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
    }else{
   // 接口无数据时使用模拟数据
    const mockRecords = getMockData();
    return {
      code: 200,
      data: {
        records: mockRecords,
        total: mockRecords.length
      }
    };
    }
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

// 监听dynamicHeaders变化，刷新表格
watch(
  () => props.dynamicHeaders,
  () => {
    refreshTable(true);
  },
  { deep: true }
);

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
    
    // 批号4 - 蓝色背景
    th.batch-header-batch4 {
      background-color: #e3f2fd !important;
    }
    
    // 批号5 - 粉色背景
    th.batch-header-batch5 {
      background-color: #fce4ec !important;
    }
  }
}
</style>