<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 14:52:00
 * @Description: 作废条码弹窗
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
    <div class="mb-4 border border-gray-200 rounded">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="false" :get-list-api="getListApi" :is-show-selection="false" />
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
import { ref, reactive,computed } from "vue";
import { ElMessage } from "element-plus";
import { WarningFilled } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { ybcj_wcyList_confirmFail } from "@/api/server/ybcj/ybcj.js";

const visible = ref(false);
const formRef = ref();
const selectedList = ref([]);
const currentIds = ref([]);

const emits = defineEmits(["success"]);
const selectionOptions = ref({
  zfyy: [
    { label: "样本不合格", value: "样本不合格" },
    { label: "采样错误", value: "采样错误" },
    { label: "患者要求", value: "患者要求" },
    { label: "其他", value: "其他" }
  ]
});
// 表单数据
const form = reactive({
  cancelReason: "",
  processMethod: "",
  processTime: "",
  processor: ""
});

// 表单验证规则
const formRules = computed(() => {
    // 未采集不显示废液处理、处理时间、处理人，不做必填校验
    if (selectedList.value.length > 0 && selectedList.value[0].sampleTime === "") {
      return {
        cancelReason: [{ required: true, message: "请输入或选择作废原因", trigger: "blur" }],
      };
    }
  return {
    cancelReason: [{ required: true, message: "请输入或选择作废原因", trigger: "blur" }],
    processMethod: [{ required: true, message: "请填写废液处理方式", trigger: "blur" }],
    processor: [{ required: true, message: "请输入处理人", trigger: "blur" }]
  };
});

// 表单配置
const formConfig = [
  {
    type: "select",
    label: "作废原因",
    prop: "cancelReason",
    props: selectionOptions.value.zfyy,
    span: 12
  },
  {
    type: "input",
    label: "废液处理",
    prop: "processMethod",
    span: 12,
    attrs: {
      placeholder: "请填写处理方式"
    }
  },
  {
    type: "date",
    label: "处理时间",
    prop: "processTime",
    span: 12,
    attrs: {
      type: "datetime",
      placeholder: "请选择处理时间",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss"
    }
  },
  {
    type: "input",
    label: "处理人",
    prop: "processor",
    span: 12,
    attrs: {
      placeholder: "请输入处理人"
    }
  }
];
const tableRef = ref();
const columns = [
  {
    label: "登记号",
    prop: "registrationNo"
  },
  {
    label: "患者姓名",
    prop: "patientName"
  },
  {
    label: "条码号",
    prop: "barcode"
  },
  {
    label: "采样时间",
    prop: "sampleTime"
  },
  {
    label: "申请项目",
    prop: "testItem"
  },
  {
    label: "样本类型",
    prop: "sampleType"
  }
];
const getListApi = async () => {
  let res = await ybcj_wcyList_confirmFail({
    ids: currentIds.value
  });
  return res;
};
// 打开弹窗
const openDialog = (ids, rows) => {
  //   if (!ids || ids.length === 0) {
  //     ElMessage.warning("请选择要作废的记录");
  //     return;
  //   }

  currentIds.value = ids || [];
  selectedList.value = rows || [];
  visible.value = true;

  // 重置表单
  form.cancelReason = "";
  form.processMethod = "";
  form.processTime = "";
  form.processor = "";

  tableRef.value?.getList?.();
};

// 确认作废
const handleConfirm = async () => {
  try {
    // 表单验证
    await formRef.value?.validate?.();

    // 调用作废接口
    await ybcj_wcyList_confirmFail({
      ids: currentIds.value,
      ...form
    });

    ElMessage.success("作废成功");
    visible.value = false;
    emits("success");
  } catch (error) {
    if (error?.message) {
      console.error("作废失败:", error);
      ElMessage.error(error?.message || "作废失败");
    }
  }
};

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
