<template>
  <div class="yb-base-info h-full bg-[#F9FAFB] border border-[#e5e6eb] rounded-md flex flex-col">
    <!-- 标题 -->
    <div class="px-3 py-2 border-b border-[#e5e6eb] bg-gray-50 font-semibold text-sm">样本信息【编辑】</div>

    <!-- 表单 -->
    <div class="flex-1 overflow-hidden">
      <el-scrollbar>
        <div class="py-[12px] ml-[12px] mr-[12px] overflow-hidden">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="76px" />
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
  checkDate: "",           // 检验日期
  sampleNumber: "",        // 样本号
  barcode: "",            // 条码号
  registrationNumber: "", // 登记号
  visitType: "",          // 就诊类型
  sampleType: "",         // 样本类型
  addTag: "",             // 加急标识
  name: "",               // 姓名
  registrationNum: "",    // 登记号
  gender: "",             // 性别
  age: "",                // 年龄
  ageUnit: "",            // 年龄单位
  medicalHistory: "",     // 病历号
  bed: "",                // 床号
  receiveTime: "",        // 采样时间
  sealTime: "",           // 签收时间
  inspectTime: "",        // 核收时间
  inspector: "",          // 检验者
  initialTime: "",        // 初检者
  initialInspector: "",   // 初审时间
  auditTime: "",          // 审核者
  auditor: "",            // 审核时间
  sampleNote: "",         // 样本备注
  clinicalDiagnosis: "",  // 临床诊断
  ethnicity: "",          // 民族
  bedNumber: "",          // 床号
  wardArea: "",           // 病区
  department: "",         // 科室
  doctor: "",             // 医生
  diagnosis: "",          // 诊断
  medicalOrg: "",         // 医疗机构
  inspectionComment: ""   // 检验评语
};

// 表单数据
const form = reactive({
  ...emptyForm
});

// 表单配置（按图片顺序排列）
const formConfig = computed(() => [
  // 107 检验日期
  { 
    type: "date", 
    label: "检验日期", 
    labelPosition: "left", 
    prop: "checkDate", 
    span: 24, 
    rules: [{ required: true, message: "请选择检验日期", trigger: "change" }], 
    attrs: { 
      type: "datetime",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      placeholder: "请选择"
    } 
  },
  // 108 样本号
  { 
    type: "input", 
    label: "样本号", 
    labelPosition: "left", 
    prop: "sampleNumber", 
    span: 24, 
    rules: [{ required: true, message: "请输入样本号", trigger: "blur" }], 
    attrs: { placeholder: "请输入" } 
  },
  // 106 条码号
  { 
    type: "input", 
    label: "条码号", 
    labelPosition: "left", 
    prop: "barcode", 
    span: 24,
    attrs: { placeholder: "请输入" }
  },
  // 105 登记号
  { 
    type: "input", 
    label: "登记号", 
    labelPosition: "left", 
    prop: "registrationNumber", 
    span: 24, 
    rules: [{ required: true, message: "请输入登记号", trigger: "blur" }],
    attrs: { placeholder: "请输入" }
  },
  // 104 就诊类型
  {
    type: "select",
    label: "就诊类型",
    labelPosition: "left",
    prop: "visitType",
    span: 24,
    options: [
      { label: "门诊", value: "1" },
      { label: "住院", value: "2" },
      { label: "体检", value: "3" }
    ],
    attrs: { placeholder: "请选择", clearable: true }
  },
  // 103 样本类型
  {
    type: "select",
    label: "样本类型",
    labelPosition: "left",
    prop: "sampleType",
    span: 24,
    options: [
      { label: "血清", value: "1" },
      { label: "血浆", value: "2" },
      { label: "尿液", value: "3" },
      { label: "全血", value: "4" }
    ],
    attrs: { placeholder: "请选择", clearable: true }
  },
  // 102 加急标识
  { 
    type: "input", 
    label: "加急标识", 
    labelPosition: "left", 
    prop: "addTag", 
    span: 24,
    attrs: { placeholder: "请输入" }
  },
  // 101 姓名
  { 
    type: "input", 
    label: "姓名", 
    labelPosition: "left", 
    prop: "name", 
    span: 24,
    attrs: { placeholder: "请输入" }
  },
  // 100 性别
  {
    type: "select",
    label: "性别",
    labelPosition: "left",
    prop: "gender",
    span: 24,
    options: [
      { label: "男", value: "1" },
      { label: "女", value: "2" },
      { label: "未知", value: "0" }
    ],
    attrs: { placeholder: "请选择", clearable: true }
  },
  // 99 年龄 + 年龄单位（组合字段）
  { 
    type: "input", 
    label: "年龄", 
    labelPosition: "left", 
    prop: "age", 
    span: 24, 
    attrs: { type: "number", placeholder: "请输入" } 
  },
  // 131 住院号
  { 
    type: "input", 
    label: "住院号", 
    labelPosition: "left", 
    prop: "registrationNum", 
    span: 24,
    attrs: { placeholder: "请输入" }
  },
  // 98 采样时间
  { 
    type: "date", 
    label: "采样时间", 
    labelPosition: "left", 
    prop: "receiveTime", 
    span: 24, 
    attrs: { 
      type: "datetime", 
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      placeholder: "请选择"
    } 
  },
  // 97 签收时间
  { 
    type: "date", 
    label: "签收时间", 
    labelPosition: "left", 
    prop: "sealTime", 
    span: 24, 
    attrs: { 
      type: "datetime", 
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      placeholder: "请选择"
    } 
  },
  // 96 核收时间
  { 
    type: "date", 
    label: "核收时间", 
    labelPosition: "left", 
    prop: "inspectTime", 
    span: 24, 
    attrs: { 
      type: "datetime", 
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      placeholder: "请选择"
    } 
  },
  // 94 检验者
  { 
    type: "input", 
    label: "检验者", 
    labelPosition: "left", 
    prop: "inspector", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 93 初检者
  { 
    type: "input", 
    label: "初检者", 
    labelPosition: "left", 
    prop: "initialInspector", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 92 初审时间
  { 
    type: "date", 
    label: "初审时间", 
    labelPosition: "left", 
    prop: "initialTime", 
    span: 24, 
    attrs: { 
      type: "datetime", 
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      placeholder: "请选择"
    } 
  },
  // 91 审核者
  { 
    type: "input", 
    label: "审核者", 
    labelPosition: "left", 
    prop: "auditor", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 90 审核时间
  { 
    type: "date", 
    label: "审核时间", 
    labelPosition: "left", 
    prop: "auditTime", 
    span: 24, 
    attrs: { 
      type: "datetime", 
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss",
      placeholder: "请选择"
    } 
  },
  // 89 样本备注
  { 
    type: "input", 
    label: "样本备注", 
    labelPosition: "left", 
    prop: "sampleNote", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 88 临床诊断
  { 
    type: "input", 
    label: "临床诊断", 
    labelPosition: "left", 
    prop: "clinicalDiagnosis", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 87 民族
  { 
    type: "input", 
    label: "民族", 
    labelPosition: "left", 
    prop: "ethnicity", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 86 床号
  { 
    type: "input", 
    label: "床号", 
    labelPosition: "left", 
    prop: "bedNumber", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 85 病区
  { 
    type: "input", 
    label: "病区", 
    labelPosition: "left", 
    prop: "wardArea", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 84 科室
  { 
    type: "input", 
    label: "科室", 
    labelPosition: "left", 
    prop: "department", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 83 医生
  { 
    type: "input", 
    label: "医生", 
    labelPosition: "left", 
    prop: "doctor", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 110 诊断
  { 
    type: "input", 
    label: "诊断", 
    labelPosition: "left", 
    prop: "diagnosis", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 医疗机构
  { 
    type: "input", 
    label: "医疗机构", 
    labelPosition: "left", 
    prop: "medicalOrg", 
    span: 24, 
    attrs: { placeholder: "请输入" } 
  },
  // 检验评语
  { 
    type: "input", 
    label: "检验评语", 
    labelPosition: "left", 
    prop: "inspectionComment", 
    span: 24, 
    attrs: { 
      type: "textarea", 
      rows: 3, 
      placeholder: "请输入" 
    } 
  }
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
