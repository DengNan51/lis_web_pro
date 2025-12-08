<!--
 * @Description: 打包弹框
-->
<template>
  <el-dialog v-model="dialogVisible" title="打包" width="80%" :close-on-click-modal="false" @close="handleClose">
    <!-- 顶部查询区域 -->
    <div class="flex items-center gap-3 mb-4">
      <el-input v-model="searchKeyword" placeholder="请输入条码" clearable class="w-[240px]" @keyup.enter="handleAddSample" />
      <el-button type="primary" @click="handleAddSample">查询</el-button>
    </div>

    <!-- 表格区域 -->
    <div class="h-[400px]">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :highlight-current-row="false"
        :pagination-is-show="false"
        :get-list-api="getListApi"
        :index-type="true"
      >
        <template #operate="{ row }">
          <el-button link type="primary" size="small" @click="handleRemove(row)">移除</el-button>
        </template>
      </ShowTable>
    </div>

    <!-- 底部操作区域 -->
    <template #footer>
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <el-checkbox v-model="printAfterPack" label="默认打包后打印包裹条码" />
        </div>
        <div class="flex items-center gap-2">
          <el-button @click="handleClear">清屏</el-button>
          <el-button @click="handleCancel">取消打包</el-button>
          <el-button type="primary" @click="handlePackAndDelivery">打包并填写运送单</el-button>
          <el-button type="primary" @click="handleConfirmPack">确认打包</el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";

const emits = defineEmits(["openDeliveryDialog", "refresh"]);

const dialogVisible = ref(false);
const tableRef = ref();
const searchKeyword = ref("");
const printAfterPack = ref(true);
const selectedIds = ref([]);

// 表格列定义
const columns = [
  { prop: "sampleType", label: "样本类型", minWidth: 100 },
  { prop: "testItem", label: "检验项目", minWidth: 120 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "gender", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 80 },
  { prop: "orgName", label: "所属机构", minWidth: 140 },
  { prop: "externalOrg", label: "外送机构", minWidth: 140 },
  { prop: "packageNo", label: "包裹号", minWidth: 120 },
  { prop: "barcode", label: "条码号", minWidth: 140 },
  { prop: "operate", label: "操作", width: 80, fixed: "right" }
];

// 表格数据 - 用于存储已添加的样本
const tableData = ref([]);

// Mock数据示例
const mockSampleData = [
  { id: 1, sampleType: "血浆", testItem: "血常规", patientName: "张三丰", gender: "男", age: "17岁", orgName: "黑玉维吉尔医院", externalOrg: "", packageNo: "2323213", barcode: "" },
  { id: 2, sampleType: "", testItem: "", patientName: "张三丰", gender: "男", age: "6个月", orgName: "黑玉维吉尔医院", externalOrg: "", packageNo: "123213123", barcode: "" },
  { id: 3, sampleType: "", testItem: "", patientName: "李相奚", gender: "女", age: "1岁1月", orgName: "黑玉维吉尔医院", externalOrg: "", packageNo: "1231233", barcode: "" },
  { id: 4, sampleType: "", testItem: "", patientName: "李莲花", gender: "男", age: "67岁", orgName: "黑玉维吉尔医院", externalOrg: "", packageNo: "12312312", barcode: "" },
  { id: 5, sampleType: "", testItem: "", patientName: "方有病", gender: "女", age: "3岁", orgName: "黑玉维吉尔医院", externalOrg: "", packageNo: "12312312", barcode: "" }
];

// 获取列表数据
const getListApi = async () => {
  return {
    code: 200,
    data: {
      list: tableData.value,
      total: tableData.value.length
    }
  };
};

// 打开弹框
const open = (ids = []) => {
  dialogVisible.value = true;
  selectedIds.value = ids;
  
  // 如果有传入的ID，加载对应数据
  if (ids && ids.length > 0) {
    tableData.value = mockSampleData.slice(0, ids.length);
  } else {
    tableData.value = [];
  }
  
  // 刷新表格
  setTimeout(() => {
    tableRef.value?.getList?.();
  }, 100);
};

// 查询并添加样本
const handleAddSample = () => {
  if (!searchKeyword.value) {
    ElMessage.warning("请输入条码");
    return;
  }
  
  // 模拟添加样本到列表
  const newSample = {
    id: Date.now(),
    sampleType: "血浆",
    testItem: "血常规",
    patientName: "新患者",
    gender: "男",
    age: "30岁",
    orgName: "黑玉维吉尔医院",
    externalOrg: "",
    packageNo: searchKeyword.value,
    barcode: searchKeyword.value
  };
  
  tableData.value.push(newSample);
  tableRef.value?.getList?.();
  searchKeyword.value = "";
  ElMessage.success("添加成功");
};

// 移除样本
const handleRemove = (row) => {
  const index = tableData.value.findIndex((item) => item.id === row.id);
  if (index > -1) {
    tableData.value.splice(index, 1);
    tableRef.value?.getList?.();
    ElMessage.success("移除成功");
  }
};

// 清屏
const handleClear = () => {
  tableData.value = [];
  tableRef.value?.getList?.();
  searchKeyword.value = "";
  ElMessage.success("已清空");
};

// 取消打包
const handleCancel = () => {
  dialogVisible.value = false;
};

// 打包并填写运送单
const handlePackAndDelivery = async () => {
  if (tableData.value.length === 0) {
    ElMessage.warning("请添加样本");
    return;
  }
  
  try {
    // 这里调用打包接口
    // await packApi({ samples: tableData.value, printAfterPack: printAfterPack.value });
    
    ElMessage.success("打包成功");
    dialogVisible.value = false;
    
    // 打开运送单弹框
    emits("openDeliveryDialog");
    emits("refresh");
  } catch (error) {
    console.error("打包失败:", error);
    ElMessage.error(error?.message || "打包失败");
  }
};

// 确认打包
const handleConfirmPack = async () => {
  if (tableData.value.length === 0) {
    ElMessage.warning("请添加样本");
    return;
  }
  
  try {
    // 这里调用打包接口
    // await packApi({ samples: tableData.value, printAfterPack: printAfterPack.value });
    
    ElMessage.success("打包成功");
    dialogVisible.value = false;
    emits("refresh");
  } catch (error) {
    console.error("打包失败:", error);
    ElMessage.error(error?.message || "打包失败");
  }
};

// 关闭弹框
const handleClose = () => {
  searchKeyword.value = "";
  tableData.value = [];
  printAfterPack.value = true;
};

defineExpose({ open });
</script>

<style scoped></style>
