<template>
  <div class="dbxx-container h-full flex flex-col overflow-hidden">
    <!-- 按钮区域 -->
    <div class="flex items-center gap-2 mb-3 px-3">
      <el-button type="primary" :icon="Plus" @click="handleAdd">新增</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
      <el-button plain @click="handleOutOfControl">失控处理</el-button>
      <el-button type="danger" plain @click="handleDelete">删除</el-button>
    </div>
    <!-- 表格 -->
    <div class="flex-1 min-h-0 px-3 pb-3">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :highlight-current-row="true"
        :pagination-is-show="false"
        :get-list-api="getListApi"
        @handleCurrentChange="onRowClick"
      >
        <!-- 报告值可编辑 -->
        <template v-for="batch in batchList" :key="`reportValue_${batch.batchId}`" #[`reportValue_${batch.batchId}`]="{ row }">
          <el-input 
            v-model="row[`reportValue_${batch.batchId}`]" 
            size="small" 
            placeholder="请输入" 
            clearable 
          />
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";

// 接收父组件传递的仪器信息
const props = defineProps({
  instrumentInfo: {
    type: Object,
    default: null
  }
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 模拟批号列表（动态二级表头数据源）- 根据仪器动态生成
const batchList = computed(() => {
  if (!props.instrumentInfo?.batchList) {
    // 默认批号列表
    return [
      { batchId: "batch1", batchName: "仪器1-批号1-浓度", bgColor: "#e8f5e9" },
      { batchId: "batch2", batchName: "仪器1-批号2-浓度", bgColor: "#fff3e0" },
      { batchId: "batch3", batchName: "仪器3-批号3", bgColor: "#ffebee" }
    ];
  }
  // 根据仪器的批号列表生成
  const colors = ["#e8f5e9", "#fff3e0", "#ffebee", "#e3f2fd", "#fce4ec"];
  return props.instrumentInfo.batchList.map((batch, index) => ({
    ...batch,
    bgColor: colors[index % colors.length]
  }));
});

// 固定列配置（质控项目）
const fixedColumns = [
  { prop: "rowNo", label: "序号", width: 60 },
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 100 },
  { prop: "itemShortName", label: "项目简称", minWidth: 100 }
];

// 动态生成列配置（包含二级表头）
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
  
  // 动态批号列（二级表头）
  batchList.value.forEach((batch, index) => {
    const batchIndex = index + 1;
    cols.push({
      label: batch.batchName,
      prop: batch.batchId,
      align: "center",
      headerClassName: `batch-header-batch${batchIndex}`,
      children: [
        { 
          prop: `reportValue_${batch.batchId}`, 
          label: "报告值", 
          minWidth: 80,
          align: "center",
          headerClassName: `batch-header-batch${batchIndex}`,
          slot: `reportValue_${batch.batchId}`
        },
        { 
          prop: `targetValue_${batch.batchId}`, 
          label: "靶值", 
          minWidth: 80,
          align: "center",
          headerClassName: `batch-header-batch${batchIndex}`
        }, 
        { 
          prop: `time_${batch.batchId}`, 
          label: "接收时间", 
          minWidth: 80,
          align: "center",
          headerClassName: `batch-header-batch${batchIndex}`
        },
      ]
    });
  });
  
  return cols;
});

// 获取列表数据API
const getListApi = async (params) => {
  // TODO: 替换为实际的API调用，传入仪器ID
  // const res = await xxx_getDbxxList({
  //   instrumentId: props.instrumentInfo?.id,
  //   ...params
  // });
  
  // 模拟数据
  const batches = batchList.value;
  const mockRecords = [
    { 
      id: 1, 
      rowNo: 1, 
      receiveDate: "2025-11-11", 
      itemName: "白细胞", 
      itemShortName: "WBC"
    },
    { 
      id: 2, 
      rowNo: 2, 
      receiveDate: "2025-11-11", 
      itemName: "红细胞", 
      itemShortName: "HXB"
    },
    { 
      id: 3, 
      rowNo: 3, 
      receiveDate: "", 
      itemName: "", 
      itemShortName: ""
    }
  ];
  
  // 为每条记录添加动态批号数据
  mockRecords.forEach((record, recordIndex) => {
    batches.forEach((batch) => {
      if (recordIndex === 0) {
        record[`reportValue_${batch.batchId}`] = "36";
        record[`targetValue_${batch.batchId}`] = "35.002";
        record[`time_${batch.batchId}`] = "11:00:00";
      } else if (recordIndex === 1) {
        record[`reportValue_${batch.batchId}`] = "18";
        record[`targetValue_${batch.batchId}`] = "17";
        record[`time_${batch.batchId}`] = "12:00:00";
      } else {
        record[`reportValue_${batch.batchId}`] = "";
        record[`targetValue_${batch.batchId}`] = "";
        record[`time_${batch.batchId}`] = "";
      }
    });
  });
  
  return {
    code: 200,
    data: {
      records: mockRecords,
      total: mockRecords.length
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
  console.log("保存", tableRef.value?.tableData);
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

// 监听仪器变化，刷新表格
watch(
  () => props.instrumentInfo,
  () => {
    refreshTable(true);
  },
  { deep: true }
);

// 暴露方法给父组件
defineExpose({
  refreshTable,
  batchList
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