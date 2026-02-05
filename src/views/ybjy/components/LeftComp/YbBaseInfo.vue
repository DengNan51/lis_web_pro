<template>
  <div class="yb-base-info h-full bg-[#F9FAFB] border border-[#e5e6eb] rounded-md flex flex-col">
    <!-- 标题 -->
    <div class="px-3 py-2 border-b border-[#e5e6eb] bg-gray-50 font-semibold text-sm">样本信息【{{ isEditable ? "编辑" : "查看" }}】</div>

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
import { ref, reactive, watch, computed, onMounted } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
import dayjs from "dayjs";
const { fixedDicts } = useFixedDicts([
  "ItemResultFormatEnum " //结果格式
]); //固定枚举
const { dicts } = useDicts([
  "sexDict", //性别
  "ageType", //年龄类别
  "dept", //科室
  "visitType", //就诊类型
  "nation" //民族
]); //数据字典
const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  }
});

// 计算是否可编辑（newlyData 为 1 时可编辑）
const isEditable = computed(() => {
  return props.sampleData?.newlyData === 1;
});

const formRef = ref();

// 空表单模板（用于清空或重置表单）
const emptyForm = {
  checkDate: "", // 检验日期
  sampleNumber: "", // 样本号
  barcode: "", // 条码号
  registrationNumber: "", // 登记号
  visitType: "", // 就诊类型
  name: "", // 姓名
  gender: "", // 性别
  age: "", // 年龄
  outpatientNumber: "", // 门诊号
  inpatientNumber: "", // 住院号
  receiveTime: "", // 采样时间
  sealTime: "", // 签收时间
  inspectTime: "", // 核收时间
  clinicalDiagnosis: "", // 临床诊断
  ethnicity: "", // 民族
  bedNumber: "", // 床号
  wardArea: "", // 病区
  department: "", // 科室
  doctor: "", // 医生
  medicalOrg: "" // 医疗机构
};

// 表单数据
const form = reactive({
  ...emptyForm
});

// 表单配置（按图片顺序排列，只显示 newlyData 为 1 时可编辑的字段）
const formConfig = computed(() => {
  const disabled = !isEditable.value;

  return [
    // 107 检验日期（默认当日）
    {
      type: "date",
      label: "检验日期",
      labelPosition: "left",
      prop: "checkDate",
      span: 24,
      attrs: {
        type: "datetime",
        valueFormat: "YYYY-MM-DD HH:mm:ss",
        format: "YYYY-MM-DD HH:mm:ss",
        placeholder: "请选择",
        disabled
      }
    },
    // 105 样本号
    {
      type: "input",
      label: "样本号",
      labelPosition: "left",
      prop: "sampleNumber",
      span: 24,
      attrs: {
        placeholder: "请输入",
        disabled
      }
    },
    // 103 条码号（长度50字符）
    {
      type: "input",
      label: "条码号",
      labelPosition: "left",
      prop: "barcode",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 122 登记号（长度50字符）
    {
      type: "input",
      label: "登记号",
      labelPosition: "left",
      prop: "registrationNumber",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 104 就诊类型
    {
      type: "select",
      label: "就诊类型",
      labelPosition: "left",
      prop: "visitType",
      span: 24,
      options: dicts.value.visitType || [],
      attrs: {
        placeholder: "请选择",
        clearable: true,
        labelKey: "name",
        valueKey: "value",
        disabled
      }
    },
    // 加急标识 输入框
    {
      type: "input",
      label: "加急标识",
      labelPosition: "left",
      prop: "urgentFlag",
      span: 24,
      attrs: {
        placeholder: "请输入",
        disabled
      }
    },

    // 99 姓名（长度50字符）
    {
      type: "input",
      label: "姓名",
      labelPosition: "left",
      prop: "name",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 98 性别（下拉取字典）
    {
      type: "select",
      label: "性别",
      labelPosition: "left",
      prop: "gender",
      span: 24,
      options: dicts.value.sexDict || [],
      attrs: {
        placeholder: "请选择",
        clearable: true,
        labelKey: "name",
        valueKey: "value",
        disabled
      }
    },
    // 97 年龄
    {
      type: "input",
      label: "年龄",
      labelPosition: "left",
      prop: "age",
      span: 24,
      attrs: {
        type: "number",
        placeholder: "请输入",
        disabled
      }
    },
    // 128 门诊号（50字符）
    {
      type: "input",
      label: "门诊号",
      labelPosition: "left",
      prop: "outpatientNumber",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 121 住院号（50字符）
    {
      type: "input",
      label: "住院号",
      labelPosition: "left",
      prop: "inpatientNumber",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 96 采样时间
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
        placeholder: "请选择",
        disabled
      }
    },
    // 94 签收时间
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
    // 93 核收时间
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
        placeholder: "请选择",
        disabled
      }
    },
    //检验者
    {
      type: "input",
      label: "检验者",
      labelPosition: "left",
      prop: "doctor",
      span: 24,
      attrs: {
        placeholder: "请输入",
        disabled: true
      }
    },
    //初核者
    {
      type: "input",
      label: "初核者",
      labelPosition: "left",
      prop: "doctor",
      span: 24,
      attrs: {
        placeholder: "请输入",
        disabled: true
      }
    },
    // 初审时间
    {
      type: "date",
      label: "初审时间",
      labelPosition: "left",
      prop: "doctor",
      span: 24,
      attrs: {
        type: "datetime",
        valueFormat: "YYYY-MM-DD HH:mm:ss",
        format: "YYYY-MM-DD HH:mm:ss",
        placeholder: "请选择",
        disabled: true
      }
    },
    //审核者
    {
      type: "input",
      label: "审核者",
      labelPosition: "left",
      prop: "doctor",
      span: 24,
      attrs: {
        placeholder: "请输入",
        disabled: true
      }
    },
    //审核时间
    {
      type: "date",
      label: "审核时间",
      labelPosition: "left",
      prop: "doctor",
      span: 24,
      attrs: {
        type: "datetime",
        valueFormat: "YYYY-MM-DD HH:mm:ss",
        format: "YYYY-MM-DD HH:mm:ss",
        placeholder: "请选择",
        disabled: true
      }
    },
    //样本备注
    {
      type: "input",
      label: "样本备注",
      labelPosition: "left",
      prop: "doctor",
      span: 24,
      attrs: {
        placeholder: "请输入",
        disabled
      }
    },
    // 108 临床诊断
    {
      type: "input",
      label: "临床诊断",
      labelPosition: "left",
      prop: "clinicalDiagnosis",
      span: 24,
      attrs: {
        placeholder: "请输入",
        disabled
      }
    },
    // 110 民族（下拉取字典）
    {
      type: "select",
      label: "民族",
      labelPosition: "left",
      prop: "ethnicity",
      span: 24,
      options: dicts.value.nation || [],
      attrs: {
        placeholder: "请选择",
        clearable: true,
        labelKey: "name",
        valueKey: "value",
        disabled
      }
    },
    // 117 床号（50字符）
    {
      type: "input",
      label: "床号",
      labelPosition: "left",
      prop: "bedNumber",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 118 病区（50字符）
    {
      type: "input",
      label: "病区",
      labelPosition: "left",
      prop: "wardArea",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 114 科室（下拉取字典）
    {
      type: "select",
      label: "科室",
      labelPosition: "left",
      prop: "department",
      span: 24,
      options: dicts.value.dept || [],
      attrs: {
        placeholder: "请选择",
        clearable: true,
        labelKey: "name",
        valueKey: "value",
        disabled
      }
    },
    // 119 医生（50字符）
    {
      type: "input",
      label: "医生",
      labelPosition: "left",
      prop: "doctor",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 115 医疗机构（50字符）
    {
      type: "input",
      label: "医疗机构",
      labelPosition: "left",
      prop: "medicalOrg",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    //检验评语 textarea
    {
      type: "textarea",
      label: "检验评语",
      labelPosition: "left",
      prop: "doctor",
      span: 24,
      attrs: {
        placeholder: "请输入"
      }
    }
  ];
});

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

      // 如果是新增状态且检验日期为空，设置默认值为当日
      if (newVal.newlyData === 1 && !form.checkDate) {
        form.checkDate = dayjs().format("YYYY-MM-DD HH:mm:ss");
      }
    }
  },
  { immediate: true, deep: true }
);

// 初始化时，如果是新增状态，设置检验日期默认值
onMounted(() => {
  if (props.sampleData?.newlyData === 1 && !form.checkDate) {
    form.checkDate = dayjs().format("YYYY-MM-DD HH:mm:ss");
  }
});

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
