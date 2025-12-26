<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 17:44:55
 * @Description: 新增/编辑校准液弹框
-->
<template>
  <el-dialog v-model="visible" :title="isAdding ? '新增校准液' : '编辑校准液'" width="600px" @close="handleClose">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleClose">关闭</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";

const emit = defineEmits(["refresh"]);

const visible = ref(false);
const isAdding = ref(false);
const formRef = ref();

const form = reactive({
  id: "",
  reagentId: "",
  reagentName: "",
  calibrationName: "",
  manufacturer: "",
  batchCode: "",
  validityPeriod: "",
  startDate: "",
  endDate: "",
  batchDescription: "",
  remark: ""
});

const formConfig = computed(() => [
  {
    type: "input",
    label: "校准液名称",
    span: 12,
    prop: "calibrationName",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入校准液名称" }
  },
  {
    type: "input",
    label: "简称",
    span: 12,
    prop: "shortName",
    attrs: { placeholder: "请输入简称" }
  },
  {
    type: "input",
    label: "厂商",
    span: 12,
    prop: "manufacturer",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入厂商" }
  },
  {
    type: "input",
    label: "项目",
    span: 12,
    prop: "project",
    attrs: { placeholder: "请输入项目" }
  },
  {
    type: "input",
    label: "拼音字母",
    span: 12,
    prop: "pinyin",
    attrs: { placeholder: "请输入拼音字母" }
  },
  {
    type: "input",
    label: "快捷码",
    span: 12,
    prop: "shortCode",
    attrs: { placeholder: "请输入快捷码" }
  },
  {
    type: "input",
    label: "校准液批号",
    span: 12,
    prop: "batchCode",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入校准液批号" }
  },

  {
    type: "input",
    label: "有效日期",
    span: 12,
    prop: "validityPeriod",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入有效日期" }
  },
  {
    type: "date",
    label: "开始使用日期",
    span: 12,
    prop: "startDate",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入开始使用日期", format: "yyyy-MM-dd", valueFormat: "yyyy-MM-dd" }
  },
  {
    type: "date",
    label: "截至使用日期",
    span: 12,
    prop: "endDate",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: { placeholder: "请输入截至使用日期", format: "yyyy-MM-dd", valueFormat: "yyyy-MM-dd" }
  },
  {
    type: "input",
    label: "批号描述",
    span: 12,
    prop: "batchDescription",
    attrs: { placeholder: "请输入批号描述", type: "textarea", rows: 2 }
  },
  {
    type: "input",
    label: "备注",
    span: 12,
    prop: "remark",
    attrs: { placeholder: "请输入备注", type: "textarea", rows: 2 }
  }
]);

const openDialog = (data = {}) => {
  isAdding.value = !data.id;
  Object.assign(form, {
    id: data.id || "",
    reagentId: data.reagentId || "",
    reagentName: data.reagentName || "",
    calibrationName: data.calibrationName || "",
    manufacturer: data.manufacturer || "",
    batchCode: data.batchCode || "",
    validityPeriod: data.validityPeriod || "",
    startDate: data.startDate || "",
    endDate: data.endDate || "",
    batchDescription: data.batchDescription || "",
    remark: data.remark || ""
  });
  visible.value = true;
  formRef.value?.clearValidate?.();
};

const handleClose = () => {
  visible.value = false;
};

const handleSave = async () => {
  try {
    await formRef.value.validate();
    // TODO: 调用保存接口
    ElMessage.success("保存成功");
    visible.value = false;
    emit("refresh");
  } catch (e) {
    // 验证失败
  }
};

defineExpose({
  openDialog
});
</script>

<style scoped lang="scss"></style>
