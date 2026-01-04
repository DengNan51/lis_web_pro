<template>
  <div class="dbxx-container h-full flex flex-col overflow-hidden">
    <!-- 按钮区域 -->
    <div class="flex items-center mb-2 mt-3 px-3">
      <el-button type="danger" @click="handleDelete">删除</el-button>
      <el-button v-if="!isEditing" type="primary" @click="handleEdit">编辑</el-button>
      <el-button v-else type="primary" @click="handleSave">保存</el-button>
      <el-button plain @click="handleOutOfControl">失控处理</el-button>
    </div>
        <!-- 复选框区域 -->
      <div class="flex items-center px-3">
        <el-checkbox v-model="checkOptions.excludeCalc">失控数据不参与计算</el-checkbox>
        <el-checkbox v-model="checkOptions.showUnused">显示不使用质控数据</el-checkbox>
      </div>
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
      >
        <!-- 报告值可编辑 -->
        <template v-for="qc in qcMaterialList" :key="`reportValue_${qc.qcId}`" #[`reportValue_${qc.qcId}`]="{ row }">
          <el-input 
            v-if="isEditing"
            v-model="row[`reportValue_${qc.qcId}`]" 
            size="small" 
            placeholder="请输入" 
            clearable 
          />
          <span v-else>{{ row[`reportValue_${qc.qcId}`] }}</span>
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted,reactive } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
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

// 模拟质控物列表（动态二级表头数据源）- 根据图1结构
const qcMaterialList = ref([
  { qcId: "qc1", qcName: "质控物1-批号1-H", headerBgColor: "#fff9c4" },
  { qcId: "qc2", qcName: "质控物1-批号1-L", headerBgColor: "#e3f2fd" },
  { qcId: "qc3", qcName: "质控物1-批号1-M", headerBgColor: "#f3e5f5" }
]);

// 固定列配置（序号和接收日期是固定的）
const fixedColumns = [
  { prop: "rowNo", label: "序号", width: 60, align: "center" },
  { prop: "receiveDate", label: "接收日期", minWidth: 100 }
];

// 动态生成列配置（包含二级表头）
const columns = computed(() => {
  // 固定列
  const cols = [...fixedColumns];
  
  // 动态质控物列（二级表头）- 根据图1：报告值、靶值、接收时间
  qcMaterialList.value.forEach((qc) => {
    cols.push({
      label: qc.qcName,
      prop: qc.qcId,
      align: "center",
      headerClassName: `qc-header-${qc.qcId}`,
      children: [
        { 
          prop: `reportValue_${qc.qcId}`, 
          label: "报告值", 
          minWidth: 80,
          align: "center",
          headerClassName: `qc-header-${qc.qcId}`,
          slot: `reportValue_${qc.qcId}`
        },
        { 
          prop: `targetValue_${qc.qcId}`, 
          label: "靶值", 
          minWidth: 70,
          align: "center",
          headerClassName: `qc-header-${qc.qcId}`
        }, 
        { 
          prop: `receiveTime_${qc.qcId}`, 
          label: "接收时间", 
          minWidth: 80,
          align: "center",
          headerClassName: `qc-header-${qc.qcId}`
        }
      ]
    });
  });
  
  return cols;
});

// 获取列表数据API
const getListApi = async (params) => {
  // TODO: 替换为实际的API调用
  // 模拟数据 - 每行包含固定列和动态质控物列的数据（根据图1结构）
  return {
    code: 200,
    data: {
      records: [
        { 
          id: 1, 
          rowNo: 1, 
          receiveDate: "2025-11-11",
          // 质控物1数据
          reportValue_qc1: "36",
          targetValue_qc1: "35.002",
          receiveTime_qc1: "11:00:00",
          // 质控物2数据
          reportValue_qc2: "36",
          targetValue_qc2: "35.002",
          receiveTime_qc2: "12:00:00",
          // 质控物3数据
          reportValue_qc3: "36",
          targetValue_qc3: "35.002",
          receiveTime_qc3: "13:00:00"
        },
        { 
          id: 2, 
          rowNo: 2, 
          receiveDate: "2025-11-11",
          reportValue_qc1: "17",
          targetValue_qc1: "",
          receiveTime_qc1: "",
          reportValue_qc2: "",
          targetValue_qc2: "",
          receiveTime_qc2: "",
          reportValue_qc3: "",
          targetValue_qc3: "",
          receiveTime_qc3: ""
        },
        { 
          id: 3, 
          rowNo: 3, 
          receiveDate: "2025-11-11",
          reportValue_qc1: "",
          targetValue_qc1: "",
          receiveTime_qc1: "",
          reportValue_qc2: "",
          targetValue_qc2: "",
          receiveTime_qc2: "",
          reportValue_qc3: "",
          targetValue_qc3: "",
          receiveTime_qc3: ""
        }
      ],
      total: 3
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
  qcMaterialList
});

onMounted(() => {
  refreshTable();
});
</script>

<style lang="scss" scoped>
.dbxx-container {
  // 动态质控物列表头背景色
  :deep(.el-table) {
    // 质控物1 - 黄色背景
    th.qc-header-qc1 {
      background-color: #fff9c4 !important;
    }
    
    // 质控物2 - 蓝色背景
    th.qc-header-qc2 {
      background-color: #e3f2fd !important;
    }
    
    // 质控物3 - 紫色背景
    th.qc-header-qc3 {
      background-color: #f3e5f5 !important;
    }
  }
}
</style>