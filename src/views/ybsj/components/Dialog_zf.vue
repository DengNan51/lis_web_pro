<!--
 * @Description: 作废条码弹窗组件
-->
<template>
  <el-dialog v-model="visible" title="作废条码" width="900px" :close-on-click-modal="false" destroy-on-close>
    <!-- 警告提示 -->
    <div class="flex items-center gap-2 mb-4 text-[#E02020]">
      <el-icon class="text-[24px]">
        <WarningFilled />
      </el-icon>
      <span class="text-[16px] font-medium">是否确认作废以下条码？</span>
    </div>

    <!-- 选中记录表格 -->
    <div class="mb-4 border border-gray-200 rounded h-[260px] overflow-hidden" style="min-height: 0">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :data="selectedList" :is-show-selection="true" :highlight-selection="true" :row-style="rowStyle" :selectable="selectable" @handleSelectionChange="handleSelectionChange" />
    </div>

    <!-- 表单 -->
    <div class="mt-4">
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" label-position="right" :label-width="110"></CustomForm>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-3">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage } from "element-plus";
import { WarningFilled } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import dayjs from "dayjs";
import { ybsj_getInvalidateBarcodeApplyInfo, ybsj_invalidateBarcode_zf } from "@/api/server/ybsj/ybsj.js";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl.js";
import { useDicts } from "@/hooks/useDicts";

const { dicts } = useDicts([
  "sample_invalid_reason" //作废原因
]);

const visible = ref(false);
const formRef = ref();
const selectedList = ref([]);
const selectedRows = ref([]);
const userList = ref([]); // 用户列表

const emits = defineEmits(["success"]);
const tableRef = ref();
const columns = [
  { label: "登记号", prop: "patientId", width: 120 },
  { label: "患者姓名", prop: "patientName", width: 100 },
  { label: "申请单号", prop: "applyCode", width: 140 },
  { label: "条码号", prop: "barCode", width: 140 },
  // { label: "检测项目", prop: "appliedItems", minWidth: 150, showOverflowTooltip: true },
  { label: "医嘱项目", prop: "appliedItems", minWidth: 150, showOverflowTooltip: true },
  { label: "样本类型", prop: "sampleTypeName", width: 100 }
];

// 表单数据
const form = reactive({
  invalidReason: "", // 作废原因
  effluentDispose: "", // 废液处理方式
  invalidTime: dayjs().format("YYYY-MM-DD HH:mm:ss"), // 处理时间
  invalidUser: "" // 处理人
});

// 表单验证规则
const formRules = {
  invalidReason: [{ required: true, message: "请选择作废原因", trigger: "change" }],
  effluentDispose: [{ required: true, message: "请填写处理方式", trigger: "blur" }],
  invalidTime: [{ required: true, message: "请选择处理时间", trigger: "change" }],
  invalidUser: [{ required: true, message: "请选择或输入处理人", trigger: "blur" }]
};

// 表单配置
const formConfig = computed(() => [
  {
    type: "select",
    label: "作废原因",
    prop: "invalidReason",
    options: dicts.value.sample_invalid_reason,
    span: 12,
    attrs: {
      placeholder: "请选择作废原因",
      labelKey: "name",
      valueKey: "value"
    }
  },
  {
    type: "input",
    label: "废液处理",
    prop: "effluentDispose",
    span: 12,
    attrs: {
      placeholder: "请填写处理方式"
    }
  },
  {
    type: "date",
    label: "处理时间",
    prop: "invalidTime", //默认当前时间
    span: 12,
    attrs: {
      type: "datetime",
      placeholder: "请选择处理时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss"
    }
  },
  {
    type: "select",
    label: "处理人",
    prop: "invalidUser",
    options: userList.value,
    span: 12,
    attrs: {
      placeholder: "请选择或输入处理人",
      labelKey: "name",
      valueKey: "username",
      filterable: true,
      allowCreate: true
    }
  }
]);

// 打开弹窗
const openDialog = (rows) => {
  if (!rows || rows.length === 0) {
    ElMessage.warning("请选择要作废的记录");
    return;
  }

  // 已作废条码禁止重复作废。
  if (rows.some((row) => row.status == 9)) {
    ElMessage.warning("所选条码包含已作废条码，请勿重复作废");
    return;
  }

  getInvalidateBarcodeApplyInfo(rows);
};

// 查询作废条码弹窗列表
const getInvalidateBarcodeApplyInfo = async (rows) => {
  const applyCodes = Array.from(new Set(rows.map((item) => item.applyCode).filter(Boolean)));
  const res = await ybsj_getInvalidateBarcodeApplyInfo({
    applyCodes
  });
  selectedList.value = res?.data || [];
  visible.value = true;

  // 重置表单，作废时间默认当前时间
  form.invalidReason = "";
  form.effluentDispose = "";
  form.invalidTime = dayjs().format("YYYY-MM-DD HH:mm:ss");
  form.invalidUser = "";
  selectedRows.value = [];
};

// invalidFlag == 1 的数据标红显示
const rowStyle = ({ row }) => {
  if (row.invalidFlag == 1) {
    return {
      color: "#E02020"
    };
  }
};

// invalidFlag == 1 的数据禁止勾选
const selectable = (row) => {
  return row.invalidFlag != 1;
};

// 选中行变化，提交时按勾选行组装参数
const handleSelectionChange = (rows) => {
  selectedRows.value = rows || [];
};

// 确认作废
const handleConfirm = async () => {
  try {
    // 表单验证
    await formRef.value?.validate?.();

    // 获取勾选记录对应的 recipeDetailNo 列表
    const recipeDetailNos = selectedRows.value.map((item) => item.recipeDetailNo);

    // 调用作废接口
    await ybsj_invalidateBarcode_zf({
      recipeDetailNos,
      ...form
    });

    ElMessage.success("作废成功");
    visible.value = false;
    emits("success");
  } catch (error) {
    if (error?.message) {
      console.error("作废失败:", error);
      // ElMessage.error(error?.message || "作废失败");
    }
  }
};

// 获取用户列表
const getUserList = async () => {
  try {
    const res = await getUserPage({
      pageSize: 9999,
      pageNum: 1,
      isCheck: 1
    });
    if (res && res.data && res.data.records) {
      userList.value = res.data.records;
    }
  } catch (error) {
    console.error("获取用户列表失败:", error);
  }
};

// 组件挂载时加载用户列表
onMounted(() => {
  getUserList();
});

defineExpose({
  openDialog
});
</script>

<style scoped>
:deep(.el-dialog__header) {
  background-color: #f5f5f5;
  border-bottom: 1px solid #e5e5e5;
  padding: 16px 20px;
}

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-dialog__footer) {
  padding: 16px 20px;
  border-top: 1px solid #e5e5e5;
}
</style>
