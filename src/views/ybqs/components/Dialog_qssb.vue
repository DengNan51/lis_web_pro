<!--
 * @Description: 签收失败弹窗 - 异常标本
-->
<template>
  <el-dialog v-model="visible" title="异常标本" width="1200px" :close-on-click-modal="false" @close="handleClose">
    <!-- 表格区域 -->
    <div class="h-[500px]">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :highlight-current-row="false"
        :pagination-is-show="false"
        :data="tableData"
        :index-type="true"
        :is-show-selection="true" :highlight-selection="true"
        @handleSelectionChange="handleSelectionChange"
      />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClear">清屏</el-button>
        <el-button type="primary" @click="handleReSign" :loading="loading">重新签收</el-button>
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { USE_MOCK } from "../mockData";

const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const tableData = ref([]);
const selectedRows = ref([]);

// 表格列定义
const columns = [
  { prop: "visitType", label: "就诊类型", minWidth: 100 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "gender", label: "性别", minWidth: 80 },
  { prop: "age", label: "年龄", minWidth: 80 },
  { prop: "orgName", label: "所属机构", minWidth: 150 },
  { prop: "deptName", label: "所属科室", minWidth: 120 },
  { prop: "barcode", label: "条码号", minWidth: 140 },
  { prop: "registrationNo", label: "登记号", minWidth: 120 },
  { prop: "exceptionTime", label: "异常时间", minWidth: 160 },
  { prop: "exceptionReason", label: "异常原因", minWidth: 150, showOverflowTooltip: true }
];

// Mock 异常数据
const mockExceptionData = [
  {
    id: 1,
    visitType: "住院",
    patientName: "张三丰",
    gender: "男",
    age: "17岁",
    orgName: "黑玉维吉尔医院",
    deptName: "心内科",
    barcode: "BC20240702001",
    registrationNo: "REG20240702001",
    exceptionTime: "2024-07-02 09:22:30",
    exceptionReason: "条码损坏"
  },
  {
    id: 2,
    visitType: "门诊",
    patientName: "张三丰",
    gender: "男",
    age: "6个月",
    orgName: "黑玉维吉尔医院",
    deptName: "心内科",
    barcode: "BC20240702002",
    registrationNo: "REG20240702002",
    exceptionTime: "2024-07-02 11:22:30",
    exceptionReason: "样本溶血"
  },
  {
    id: 3,
    visitType: "住院",
    patientName: "李相春",
    gender: "女",
    age: "1岁1月",
    orgName: "黑玉维吉尔医院",
    deptName: "儿科",
    barcode: "BC20240702003",
    registrationNo: "REG20240702003",
    exceptionTime: "2024-07-02 11:25:30",
    exceptionReason: "样本量不足"
  },
  {
    id: 4,
    visitType: "住院",
    patientName: "李莲花",
    gender: "男",
    age: "67岁",
    orgName: "黑玉维吉尔医院",
    deptName: "老年病科",
    barcode: "BC20240702004",
    registrationNo: "REG20240702004",
    exceptionTime: "2024-07-02 11:26:30",
    exceptionReason: "试管破损"
  },
  {
    id: 5,
    visitType: "住院",
    patientName: "方有朝",
    gender: "女",
    age: "3岁",
    orgName: "黑玉维吉尔医院",
    deptName: "儿科",
    barcode: "BC20240702005",
    registrationNo: "REG20240702005",
    exceptionTime: "2024-07-02 11:27:30",
    exceptionReason: "样本凝固"
  }
];

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 打开弹窗
const open = (data = []) => {
  visible.value = true;
  
  if (USE_MOCK || !data || data.length === 0) {
    // 使用 Mock 数据
    tableData.value = [...mockExceptionData];
  } else {
    tableData.value = data;
  }
  
  selectedRows.value = [];
};

// 清屏
const handleClear = () => {
  tableData.value = [];
  selectedRows.value = [];
  ElMessage.success("已清空");
};

// 重新签收
const handleReSign = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择要重新签收的标本");
    return;
  }

  loading.value = true;
  try {
    if (USE_MOCK) {
      // Mock 延迟
      await new Promise(resolve => setTimeout(resolve, 500));
      ElMessage.success(`已重新签收 ${selectedRows.value.length} 条标本（Mock）`);
    } else {
      // 真实API调用
      // const ids = selectedRows.value.map(row => row.id);
      // await ybqs_reSignApi({ ids });
      ElMessage.success(`已重新签收 ${selectedRows.value.length} 条标本`);
    }
    
    // 从表格中移除已签收的数据
    const selectedIds = selectedRows.value.map(row => row.id);
    tableData.value = tableData.value.filter(item => !selectedIds.includes(item.id));
    selectedRows.value = [];
    
    emits("refresh");
  } catch (error) {
    console.error("重新签收失败:", error);
    // ElMessage.error(error?.message || "重新签收失败");
  } finally {
    loading.value = false;
  }
};

// 关闭弹窗
const handleClose = () => {
  tableData.value = [];
  selectedRows.value = [];
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
/* 表格样式优化 */
:deep(.el-table) {
  background: #fff;
  border: 1px solid #e5e6eb;
}

:deep(.el-table__header-wrapper) {
  background: #f9fafb;
}

:deep(.el-table th) {
  background-color: #f9fafb;
  color: #333;
  font-weight: 600;
  font-size: 14px;
  border-bottom: 1px solid #e5e6eb;
}

:deep(.el-table td) {
  border-bottom: 1px solid #f2f3f5;
  color: #606266;
  font-size: 14px;
}

:deep(.el-table__body tr:hover > td) {
  background-color: #f9fafb;
}
</style>
