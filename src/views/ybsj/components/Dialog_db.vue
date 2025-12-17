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
    <div class="h-[560px]">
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
import { ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybcj_batchPackage_db } from "@/api/server/ybsj/ybsj.js";

const emits = defineEmits(["openDeliveryDialog", "refresh"]);

const dialogVisible = ref(false);
const tableRef = ref();
const searchKeyword = ref("");
const printAfterPack = ref(true);
const selectedIds = ref([]);

// 表格列定义
const columns = [
  { prop: "sampleGroupName", label: "样本类型", minWidth: 100 },
  { prop: "applyItems", label: "检验项目", minWidth: 120 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别", minWidth: 60 },
  { prop: "patientAge", label: "年龄", minWidth: 80 },
  { prop: "packageCode", label: "包裹号", minWidth: 120 },
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "operate", label: "操作", width: 80, fixed: "right" }
];

// 表格数据 - 用于存储已添加的样本（深拷贝自父组件selectedRows）
const tableData = ref([]);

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

// 打开弹框 - 接收selectedRows并深拷贝
const open = (selectedRows = []) => {
  dialogVisible.value = true;
  
  // 深拷贝selectedRows，避免影响父组件数据
  tableData.value = JSON.parse(JSON.stringify(selectedRows));
  selectedIds.value = tableData.value.map(item => item.id);
  
  // 刷新表格
  setTimeout(() => {
    tableRef.value?.getList?.();
  }, 100);
};

// 查询并添加样本 - 暂不实现，打包只显示已选中的数据
const handleAddSample = () => {
  if (!searchKeyword.value) {
    ElMessage.warning("请输入条码");
    return;
  }
  // TODO: 如果需要根据条码查询并添加样本，可在此实现 
  //通过接口查一条数据 push到表格中  然后清空输入框
  ElMessage.info("此功能后续完善");
};

// 移除样本 - 仅前端移除
const handleRemove = (row) => {
  const index = tableData.value.findIndex((item) => item.id === row.id);
  if (index > -1) {
    tableData.value.splice(index, 1);
    selectedIds.value = tableData.value.map(item => item.id);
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
  if (selectedIds.value.length === 0) {
    ElMessage.warning("请选择样本");
    return;
  }
  
  try {
    // 调用打包接口
    await ybcj_batchPackage_db(selectedIds.value);
    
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
  if (selectedIds.value.length === 0) {
    ElMessage.warning("请选择样本");
    return;
  }
  
  try {
    // 调用打包接口
    await ybcj_batchPackage_db(selectedIds.value);
    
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
