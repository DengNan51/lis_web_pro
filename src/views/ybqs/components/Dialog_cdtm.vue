<!--
 * @Description: 重打条码弹窗
-->
<template>
  <el-dialog v-model="visible" title="重打条码" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <!-- 提示信息 -->
    <div class="flex items-center gap-2 mb-4 p-3 bg-blue-50 rounded">
      <el-icon :size="20" color="#409EFF">
        <InfoFilled />
      </el-icon>
      <span class="text-sm text-gray-700">确认重打以下样本条码？</span>
    </div>

    <!-- 表格区域 -->
    <div class="h-[400px] mb-4">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :highlight-current-row="false"
        :pagination-is-show="false"
        :data="tableData"
        :index-type="true"
      />
    </div>

    <!-- 打印选项 -->
    <div class="mb-4">
      <CustomForm ref="formRef" :form-data="formData" :form-config="formConfig" />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">确认打印</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import { InfoFilled } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);
const tableRef = ref();
const formRef = ref();
const tableData = ref([]);
const selectedIds = ref([]);

// 表单数据
const formData = reactive({
  copies: 1,
  printer: "default"
});

// 表单配置
const formConfig = computed(() => [
  {
    type: "input",
    label: "打印份数",
    span: 12,
    prop: "copies",
    attrs: {
      type: "number",
      placeholder: "请输入打印份数",
      min: 1,
      max: 10
    }
  },
  {
    type: "select",
    label: "打印机",
    span: 12,
    prop: "printer",
    options: [
      { label: "默认打印机", value: "default" },
      { label: "标签打印机1", value: "printer1" },
      { label: "标签打印机2", value: "printer2" }
    ],
    attrs: { placeholder: "请选择打印机" }
  }
]);

// 表格列定义
const columns = [
  { prop: "barcode", label: "条码号", minWidth: 140 },
  { prop: "registrationNo", label: "登记号", minWidth: 120 },
  { prop: "patientName", label: "患者姓名", minWidth: 100 },
  { prop: "gender", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 80 },
  { prop: "sampleType", label: "样本类型", minWidth: 100 },
  { prop: "testItem", label: "检测项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "deliveryDept", label: "送检科室", minWidth: 120 }
];

// 打开弹窗
const open = (ids = [], data = []) => {
  visible.value = true;
  selectedIds.value = ids;
  tableData.value = data;
  
  // 初始化表单
  formData.copies = 1;
  formData.printer = "default";
};

// 确认打印
const handleConfirm = async () => {
  if (tableData.value.length === 0) {
    ElMessage.warning("没有可打印的样本");
    return;
  }
  
  loading.value = true;
  try {
    // 这里调用重打条码接口
    // await reprintBarcodeApi({
    //   ids: selectedIds.value,
    //   copies: formData.copies,
    //   printer: formData.printer
    // });
    
    ElMessage.success("打印成功");
    visible.value = false;
    emits("refresh");
  } catch (error) {
    console.error("打印失败:", error);
    // ElMessage.error(error?.message || "打印失败");
  } finally {
    loading.value = false;
  }
};

// 关闭弹窗
const handleClose = () => {
  tableData.value = [];
  selectedIds.value = [];
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped></style>
