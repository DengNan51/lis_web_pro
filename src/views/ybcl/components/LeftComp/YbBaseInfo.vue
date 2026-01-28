<template>
  <div class="yb-base-info h-full bg-[#F9FAFB] border border-[#e5e6eb] rounded-md flex flex-col">
    <!-- 标题 -->
    <div class="px-3 py-2 border-b border-[#e5e6eb] bg-gray-50 font-semibold text-sm">样本信息【编辑】</div>

    <!-- 表单 -->
    <div class="flex-1 overflow-hidden">
      <el-scrollbar>
        <div class="py-[12px] ml-[12px] mr-[12px] overflow-hidden">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="80px" />
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, computed } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";

const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  }
});

const formRef = ref();

// 空表单模板（用于清空或重置表单）
const emptyForm = {
  checkDate: "",
  sampleNumber: "",
  barcode: "",
  registrationNumber: "",
  visitType: "",
  sampleType: "",
  addTag: "",
  name: "",
  registrationNum: "",
  gender: "",
  age: "",
  medicalHistory: "",
  bed: "",
  receiveTime: "",
  sealTime: "",
  inspectTime: "",
  inspector: "",
  initialTime: "",
  initialInspector: "",
  auditTime: "",
  auditor: "",
  sampleNote: "",
  clinicalDiagnosis: "",
  ethnicity: "",
  bedNumber: ""
};

// 表单数据
const form = reactive({
  ...emptyForm
});

// 表单配置
const formConfig = computed(() => [
  { type: "date", label: "检验日期", labelPosition: "left", prop: "checkDate", span: 24, rules: [{ required: true, message: "请输入检验日期", trigger: "blur" }], attrs: { valueFormat: "YYYY-MM-DD HH", format: "YYYY-MM-DD HH" } },
  { type: "input", label: "样本号", labelPosition: "left", prop: "sampleNumber", span: 24, rules: [{ required: true, message: "请输入样本号", trigger: "blur" }], attrs: {} },
  { type: "input", label: "条码号", labelPosition: "left", prop: "barcode", span: 24 },
  { type: "input", label: "登记号", labelPosition: "left", prop: "registrationNumber", span: 24, rules: [{ required: true, message: "请输入登记号", trigger: "blur" }] },
  {
    type: "select",
    label: "就诊类型",
    labelPosition: "left",
    prop: "visitType",
    span: 24,
    options: [
      { label: "门诊", value: "门诊" },
      { label: "住院", value: "住院" },
      { label: "体检", value: "体检" }
    ]
  },
  {
    type: "select",
    label: "样本类型",
    labelPosition: "left",
    prop: "sampleType",
    span: 24,
    options: [
      { label: "血清", value: "血清" },
      { label: "血浆", value: "血浆" },
      { label: "尿液", value: "尿液" }
    ]
  },
  { type: "input", label: "加急标识", labelPosition: "left", prop: "addTag", span: 24 },
  { type: "input", label: "姓名", labelPosition: "left", prop: "name", span: 24 },
  { type: "input", label: "性别", labelPosition: "left", prop: "gender", span: 24 },
  { type: "input", label: "年龄", labelPosition: "left", prop: "age", span: 24, attrs: { type: "number" } },
  { type: "input", label: "病历号", labelPosition: "left", prop: "medicalHistory", span: 24 },
  { type: "date", label: "采样时间", labelPosition: "left", prop: "receiveTime", span: 24, attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss" } },
  { type: "date", label: "签收时间", labelPosition: "left", prop: "sealTime", span: 24, attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss" } },
  { type: "date", label: "核收时间", labelPosition: "left", prop: "inspectTime", span: 24, attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss" } },
  { type: "input", label: "检验者", labelPosition: "left", prop: "inspector", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "date", label: "检验时间", labelPosition: "left", prop: "initialTime", span: 24, attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss" } },

  { type: "input", label: "初审者", labelPosition: "left", prop: "initialInspector", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "date", label: "初审时间", labelPosition: "left", prop: "auditTime", span: 24, attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss" } },
  { type: "input", label: "审核者", labelPosition: "left", prop: "auditor", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "date", label: "审核时间", labelPosition: "left", prop: "auditTime", span: 24, attrs: { type: "datetime", valueFormat: "YYYY-MM-DD HH:mm:ss" } },
  { type: "input", label: "样本备注", labelPosition: "left", prop: "sampleNote", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "临床诊断", labelPosition: "left", prop: "clinicalDiagnosis", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "民族", labelPosition: "left", prop: "ethnicity", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "床号", labelPosition: "left", prop: "bedNumber", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "病区", labelPosition: "left", prop: "bedNumber", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "科室", labelPosition: "left", prop: "bedNumber", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "医生", labelPosition: "left", prop: "bedNumber", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "诊断", labelPosition: "left", prop: "bedNumber", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "医疗机构", labelPosition: "left", prop: "bedNumber", span: 24, attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "检验评语", labelPosition: "left", prop: "bedNumber", span: 24, attrs: { type: "textarea", rows: 3, placeholder: "请输入内容" } }
]);

// 监听 sampleData 变化，更新表单
watch(
  () => props.sampleData,
  (newVal) => {
    if (newVal) {
      Object.keys(form).forEach((key) => {
        if (newVal[key] !== undefined) {
          form[key] = newVal[key];
        }
      });
    }
  },
  { immediate: true, deep: true }
);

// 清空表单
const clearForm = () => {
  //先删除form中的所有属性避免占内存
  Object.keys(form).forEach((key) => {
    delete form[key];
  });
  // 使用 emptyForm 重置表单内容
  Object.keys(emptyForm).forEach((key) => {
    form[key] = emptyForm[key];
  });

  // 清除表单验证
  if (formRef.value?.clearValidate) {
    formRef.value.clearValidate();
  }
};

// 保存表单
const saveForm = async () => {
  try {
    // 验证表单
    await formRef.value?.validate();

    // TODO: 调用保存接口
    console.log("保存表单数据:", form);

    return { success: true, data: { ...form } };
  } catch (error) {
    console.error("表单验证失败:", error);
    return { success: false, error };
  }
};

// 暴露方法和数据供父组件调用
defineExpose({
  clearForm,
  saveForm,
  emptyForm // 暴露空表单模板，方便外部使用
});
</script>

<style scoped lang="scss">
.yb-base-info {
  :deep(.el-form-item) {
    margin-bottom: 12px;
  }

  :deep(.el-form-item__label) {
    font-size: 13px;
  }

  :deep(.el-input__inner) {
    font-size: 13px;
  }
}
</style>
