<template>
  <div class="dbxx-container h-full flex flex-col overflow-hidden">
    <!-- 按钮区域 -->
    <div class="flex items-center mb-3 px-3">
      <el-button type="danger" @click="handleDelete">删除</el-button>
      <el-button v-if="!isEditing" type="primary" @click="handleEdit">编辑</el-button>
      <el-button v-else type="primary" @click="handleSave">保存</el-button>
      <el-button plain @click="handleOutOfControl">失控处理</el-button>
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
            v-if="isEditing"
            v-model="row[`reportValue_${batch.batchId}`]" 
            size="small" 
            placeholder="请输入" 
            clearable 
          />
          <span v-else>{{ row[`reportValue_${batch.batchId}`] }}</span>
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 是否编辑状态
const isEditing = ref(false);

// 模拟批号列表（动态二级表头数据源）
const batchList = ref([
  { batchId: "batch1", batchName: "批号1-H", bgColor: "#e8f5e9" },
  { batchId: "batch2", batchName: "批号2-M", bgColor: "#fff3e0" },
  { batchId: "batch3", batchName: "批号3-H", bgColor: "#ffebee" }
]);

// 固定列配置
const fixedColumns = [
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "itemName", label: "项目名称", minWidth: 100 },
  { prop: "itemShortName", label: "项目简称", minWidth: 100 }
];

// 动态生成列配置（包含二级表头）
const columns = computed(() => {
  // 固定列
  const cols = [...fixedColumns];
  
  // 动态批号列（二级表头）
  batchList.value.forEach((batch) => {
    cols.push({
      label: batch.batchName,
      prop: batch.batchId, // 用于父级表头的slot命名
      align: "center", // 表头居中
      headerClassName: `batch-header-${batch.batchId}`, // 用于样式
      children: [
        { 
          prop: `reportValue_${batch.batchId}`, 
          label: "报告值", 
          minWidth: 100,
          align: "center",
          headerClassName: `batch-header-${batch.batchId}`,
          slot: `reportValue_${batch.batchId}`
        },
        { 
          prop: `targetValue_${batch.batchId}`, 
          label: "靶值", 
          minWidth: 80,
          align: "center",
          headerClassName: `batch-header-${batch.batchId}`
        }, 
        { 
          prop: `time_${batch.batchId}`, 
          label: "接收时间", 
          minWidth: 80,
          align: "center",
          headerClassName: `batch-header-${batch.batchId}`
        },
      ]
    });
  });
  
  return cols;
});

// 获取列表数据API
const getListApi = async (params) => {
  // TODO: 替换为实际的API调用
  // 模拟数据 - 每行包含固定列和动态批号列的数据
  return {
    code: 200,
    data: {
      records: [
        { 
          id: 1, 
          rowNo: 1, 
          receiveDate: "2025-08-26", 
          receiveTime: "15:25:00",
          itemName: "白细胞", 
          itemShortName: "WBC",
          // 批号1数据
          reportValue_batch1: "36",
          targetValue_batch1: "35.002",
          time_batch1: "12:30:00",
          // 批号2数据
          reportValue_batch2: "36",
          targetValue_batch2: "35.002",
          time_batch2: "23:30:00",

          // 批号3数据
          reportValue_batch3: "36",
          targetValue_batch3: "35.002",
          time_batch3: "16:30:00",

        },
        { 
          id: 2, 
          rowNo: 1, 
          receiveDate: "", 
          receiveTime: "",
          itemName: "", 
          itemShortName: "RBC",
          reportValue_batch1: "",
          targetValue_batch1: "",
          reportValue_batch2: "",
          targetValue_batch2: "",
          reportValue_batch3: "",
          targetValue_batch3: ""
        },
        { 
          id: 3, 
          rowNo: 1, 
          receiveDate: "", 
          receiveTime: "",
          itemName: "", 
          itemShortName: "",
          reportValue_batch1: "",
          targetValue_batch1: "",
          reportValue_batch2: "",
          targetValue_batch2: "",
          reportValue_batch3: "",
          targetValue_batch3: ""
        },
        { 
          id: 4, 
          rowNo: 1, 
          receiveDate: "", 
          receiveTime: "",
          itemName: "", 
          itemShortName: "",
          reportValue_batch1: "45",
          targetValue_batch1: "23",
          reportValue_batch2: "",
          targetValue_batch2: "",
          reportValue_batch3: "",
          targetValue_batch3: ""
        },
        { 
          id: 5, 
          rowNo: 1, 
          receiveDate: "", 
          receiveTime: "",
          itemName: "", 
          itemShortName: "",
          reportValue_batch1: "",
          targetValue_batch1: "",
          reportValue_batch2: "",
          targetValue_batch2: "",
          reportValue_batch3: "",
          targetValue_batch3: ""
        },
        { 
          id: 6, 
          rowNo: 1, 
          receiveDate: "", 
          receiveTime: "",
          itemName: "", 
          itemShortName: "",
          reportValue_batch1: "18",
          targetValue_batch1: "12",
          reportValue_batch2: "",
          targetValue_batch2: "",
          reportValue_batch3: "",
          targetValue_batch3: ""
        }
      ],
      total: 6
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
  }
}
</style>