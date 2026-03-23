<!--
 * @Description: 打包组件
-->
<template>
  <div>
    <!-- 顶部查询区域 -->
    <div class="flex items-center gap-3 mb-4 pt-[12px]">
      <el-input v-model="query.barcode" placeholder="请输入条码" clearable class="w-[340px]" @keyup.enter="handleAddSample">
        <template #append>
          <el-button type="primary" @click="handleAddSample" style="background-color: #4361ee; border-color: #4361ee; color: #fff; border-radius: 0 4px 4px 0">添加</el-button>
        </template>
      </el-input>
    </div>

    <!-- 表格区域 -->
    <div class="h-[560px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :data="tableData" :index-type="true">
        <template #operate="{ row }">
          <el-button link type="primary" size="small" @click="handleRemove(row)">移除</el-button>
        </template>
        <template #sampleGroupName="{ row }">
          <el-tag class="w-full" :color="row.color" style="color: #fff" :hit="false">{{ row.sampleGroupName }}</el-tag>
        </template>
      </ShowTable>
    </div>

    <!-- 底部操作区域 -->
    <div class="flex items-center justify-between mt-4">
      <div class="flex items-center">
        <el-checkbox v-model="printAfterPack" label="默认打包后打印包裹条码" />
      </div>
      <div class="flex items-center gap-2">
        <el-button @click="handleCancel" :disabled="loading">取消</el-button>
        <el-button type="primary" @click="handleConfirmPack" :loading="loading">确认打包</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybcj_batchPackage_db, ybsj_getPackageByBarcode } from "@/api/server/ybsj/ybsj.js";
import dayjs from "dayjs";
const emits = defineEmits(["success", "cancel"]);
const props = defineProps({
  type: {
    type: [String, Number],
    default: 3 //SAMPLED("3", "已采样"),RETURNED("8", "已退回")
  }
});
const tableRef = ref();
const printAfterPack = ref(true);
const tableData = ref([]);
const loading = ref(false);

// 查询条件
const query = reactive({
  barcode: ""
});

// 表格列定义（根据接口文档 UnPackListVO）
const columns = [
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "patientName", label: "患者姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别", minWidth: 60 },
  { prop: "barCode", label: "条码号", minWidth: 100 },
  // { prop: "birthday", label: "出生日期", minWidth: 100, format: (row) => dayjs(row.birthday).format("YYYY-MM-DD") },
  { prop: "operate", label: "操作", width: 80, fixed: "right" }
];

// 查询并添加样本（根据接口文档 GET /labApply/unpackByBarCode）
const handleAddSample = async () => {
  const barcode = query.barcode?.trim();
  if (!barcode) {
    ElMessage.warning("请输入条码");
    return;
  }

  try {
    const res = await ybsj_getPackageByBarcode({
      barCode: barcode,
      status: props.type
    });

    if (res && res.data) {
      // 检查是否已存在（使用 id 进行去重）
      const exists = tableData.value.some((item) => item.id === res.data.id);
      if (exists) {
        ElMessage.warning("该条码已在列表中");
        query.barcode = "";
        return;
      }

      // 添加到表格
      tableData.value = [...tableData.value, res.data];
      // 清空输入框
      query.barcode = "";
      ElMessage.success("添加成功");
    }
  } catch (error) {
    console.error("查询条码失败:", error);
    // ElMessage.error(error?.message || "查询条码失败");
    // 查询失败时也清空输入框，方便重新输入
    query.barcode = "";
  }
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

// 取消
const handleCancel = () => {
  emits("cancel");
};

// 确认打包（调用接口 POST /labApply/batchPackage）
const handleConfirmPack = async () => {
  if (tableData.value.length === 0) {
    ElMessage.warning("请添加样本");
    return;
  }

  try {
    // 二次确认
    await ElMessageBox.confirm(`确定要打包 ${tableData.value.length} 个样本吗？`, "确认打包", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    loading.value = true;
    const ids = tableData.value.map((item) => item.id);
    await ybcj_batchPackage_db(ids);

    ElMessage.success("打包成功");
    // 清空表格
    tableData.value = [];
    query.barcode = "";
    tableRef.value?.getList?.();
    emits("success");
  } catch (error) {
    // 用户取消操作
    if (error === "cancel") {
      return;
    }
    console.error("打包失败:", error);
    // ElMessage.error(error?.message || "打包失败");
  } finally {
    loading.value = false;
  }
};

// 初始化数据（当前打包功能不再预填充选中行，保留此方法供未来扩展使用）
const init = (data = []) => {
  tableData.value = data && data.length > 0 ? JSON.parse(JSON.stringify(data)) : [];
  setTimeout(() => {
    tableRef.value?.getList?.();
  }, 100);
};

// 重置
const reset = () => {
  query.barcode = "";
  tableData.value = [];
  printAfterPack.value = true;
};

defineExpose({ init, reset });
</script>

<style scoped></style>
