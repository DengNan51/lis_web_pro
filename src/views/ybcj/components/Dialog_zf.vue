<!--
 * @Description: 作废条码弹窗组件
-->
<template>
  <el-dialog v-model="visible" width="50vw" :close-on-click-modal="false" destroy-on-close>
    <template #header>
      <div class="flex items-center gap-2">
        <el-icon color="#f56c6c" :size="20"><WarningFilled /></el-icon>
        <span class="text-lg font-semibold">作废条码</span>
      </div>
    </template>

    <div class="mb-4 text-gray-600">是否确认作废以下条码？</div>

    <!-- 表格区域 -->
    <div class="mb-6">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :get-list-api="getListApi" />
    </div>

    <!-- 表单区域 -->
    <div class="bg-gray-50 p-4 rounded">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
        <template #invalidReason>
          <el-select v-model="form.invalidReason" placeholder="请选择" clearable class="" :empty-values="[null, undefined]" :value-on-clear="null" filterable allow-create default-first-option :reserve-keyword="false">
            <el-option v-for="item in invalidReasonList" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </template>
      </CustomForm>
    </div>

    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import { WarningFilled } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

const visible = ref(false);
const tableRef = ref();
const formRef = ref();
const tableData = ref([]);

const emits = defineEmits(["success"]);
const invalidReasonList = ref([
  { label: "样本不合格", value: "样本不合格" },
  { label: "条码损坏", value: "条码损坏" },
  { label: "患者取消", value: "患者取消" },
  { label: "其他原因", value: "其他原因" }
]);
// 表格列配置
const columns = [
  { prop: "registrationNo", label: "登记号", minWidth: 120 },
  { prop: "patientName", label: "患者姓名", minWidth: 100 },
  { prop: "barcode", label: "条码号", minWidth: 140 },
  { prop: "orderTime", label: "采样时间", minWidth: 160 },
  { prop: "testItem", label: "申请项目", minWidth: 120 },
  { prop: "sampleType", label: "样本类型", minWidth: 100 }
];

// 表单数据
const form = reactive({
  invalidReason: "",
  wasteHandling: "",
  handleTime: "",
  handler: ""
});

// 表单配置
const formConfig = computed(() => [
  {
    type: "slot",
    label: "作废原因",
    span: 12,
    prop: "invalidReason",
    rules: [{ required: true, message: "请选择作废原因", trigger: "change" }],
    attrs: { placeholder: "请选择" },
  },
  {
    type: "input",
    label: "废液处理",
    span: 12,
    prop: "wasteHandling",
    rules: [{ required: true, message: "请填写处理方式", trigger: "blur" }],
    attrs: { placeholder: "请填写处理方式" }
  },
  {
    type: "date",
    label: "处理时间",
    span: 12,
    prop: "handleTime",
    rules: [{ required: true, message: "请选择处理时间", trigger: "change" }],
    attrs: {
      placeholder: "请选择处理时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      type: "datetime",
    }
  },
  {
    type: "input",
    label: "处理人",
    span: 12,
    prop: "handler",
    rules: [{ required: true, message: "请输入处理人", trigger: "blur" }],
    attrs: { placeholder: "请输入处理人" }
  }
]);

// 打开弹窗
const openDialog = (data) => {
  tableData.value = data || [];
  visible.value = true;

  // 重置表单
  formRef.value?.resetFields?.();
  Object.assign(form, {
    invalidReason: "",
    wasteHandling: "",
    handleTime: "",
    handler: ""
  });

  // 延迟加载表格数据
  setTimeout(() => {
    tableRef.value?.getList({}, true);
  }, 100);
};

// 获取列表数据
const getListApi = async () => {
  return {
    code: 200,
    data: {
      total: tableData.value.length,
      records: tableData.value
    }
  };
};

// 确认作废
const handleConfirm = async () => {
  try {
    await formRef.value?.validate();

    // TODO: 调用作废接口
    // const ids = tableData.value.map(item => item.id);
    // await ybcj_wcyList_confirmFail({
    //   ids,
    //   ...form
    // });

    ElMessage.success("作废成功");
    visible.value = false;
    emits("success");
  } catch (error) {
    console.error("作废失败:", error);
  }
};

defineExpose({
  openDialog
});
</script>

<style scoped lang="scss">
:deep(.el-dialog__header) {
  background-color: #fef0f0;
  padding: 12px 20px;
  border-bottom: 1px solid #fde2e2;
}

:deep(.el-dialog__body) {
  padding: 20px;
}
</style>
