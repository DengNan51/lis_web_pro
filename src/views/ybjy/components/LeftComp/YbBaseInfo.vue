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
  },
  // 是否为新增状态
  isAddStatus: {
    type: Boolean,
    default: false
  }
});

// 计算是否可编辑（isAddStatus 为 true 或 newlyData 为 1 时可编辑）
const isEditable = computed(() => {
  return props.isAddStatus || props.sampleData?.newlyData === 1;
});

const formRef = ref();

// 空表单模板（用于清空或重置表单）- 使用后端返回字段名
const emptyForm = {
  checkDate: "", // 检验日期
  sampleNo: "", // 样本号
  barCode: "", // 条码号
  visitNo: "", // 登记号/门诊号
  visitType: "", // 就诊类型
  visitTypeName: "", // 就诊类型名称
  urgentFlag: 0, // 加急标识
  patientName: "", // 姓名
  patientSex: "", // 性别
  genderName: "", // 性别名称
  age: "", // 年龄
  ageUnit: "", // 年龄单位
  medicalRecordNo: "", // 住院号/病案号
  sampleTime: "", // 采样时间
  acceptTime: "", // 签收时间
  inspectTime: "", // 核收时间
  checkUserName: "", // 检验者
  firstReviewUserName: "", // 初审者
  firstReviewTime: "", // 初审时间
  finalReviewUserName: "", // 审核者
  finalReviewTime: "", // 审核时间
  remark: "", // 样本备注
  diagName: "", // 临床诊断
  nation: "", // 民族
  bedNo: "", // 床号
  wardName: "", // 病区
  applyDeptName: "", // 科室
  applyUserName: "", // 医生
  medicalOrg: "", // 医疗机构（后端暂无，保留UI）
  inspectionComment: "" // 检验评语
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
      rules: [
        {
          required: true,
          message: "请选择检验日期",
          trigger: "change"
        }
      ],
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
      prop: "sampleNo",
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
      prop: "barCode",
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
      prop: "visitNo",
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
      prop: "patientName",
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
      prop: "patientSex",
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
      prop: "visitNo",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 121 住院号/病案号（50字符）
    {
      type: "input",
      label: "住院号",
      labelPosition: "left",
      prop: "medicalRecordNo",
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
      prop: "sampleTime",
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
      prop: "acceptTime",
      span: 24,
      attrs: {
        type: "datetime",
        valueFormat: "YYYY-MM-DD HH:mm:ss",
        format: "YYYY-MM-DD HH:mm:ss",
        placeholder: "请选择",
        disabled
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
      prop: "checkUserName",
      span: 24,
      attrs: {
        placeholder: "请输入",
        disabled: true
      }
    },
    //初审者
    {
      type: "input",
      label: "初审者",
      labelPosition: "left",
      prop: "firstReviewUserName",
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
      prop: "firstReviewTime",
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
      prop: "finalReviewUserName",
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
      prop: "finalReviewTime",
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
      prop: "remark",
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
      prop: "diagName",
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
      prop: "nation",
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
      prop: "bedNo",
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
      prop: "wardName",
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
      prop: "applyDeptName",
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
      prop: "applyUserName",
      span: 24,
      attrs: {
        placeholder: "请输入",
        maxlength: 50,
        disabled
      }
    },
    // 115 医疗机构（50字符）- 后端暂无此字段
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
      type: "input",
      label: "检验评语",
      labelPosition: "left",
      prop: "inspectionComment",
      span: 24,
      attrs: {
        type: "textarea",
        placeholder: "请输入",
        disabled
      }
    }
  ];
});

// 监听 isAddStatus 变化，新增状态时清空表单
watch(
  () => props.isAddStatus,
  (newVal) => {
    if (newVal) {
      // 新增状态：清空表单并设置默认值
      Object.keys(form).forEach((key) => {
        form[key] = emptyForm[key];
      });
      form.checkDate = dayjs().format("YYYY-MM-DD HH:mm:ss");
    }
  }
);

// 监听 sampleData 变化，更新表单
watch(
  () => props.sampleData,
  (newVal) => {
    if (newVal && !props.isAddStatus) {
      // 非新增状态：使用传入的数据
      Object.keys(form).forEach((key) => {
        if (newVal[key] !== undefined) {
          form[key] = newVal[key];
        }
      });

      // 如果是编辑状态且检验日期为空，设置默认值为当日
      if (newVal.newlyData === 1 && !form.checkDate) {
        form.checkDate = dayjs().format("YYYY-MM-DD HH:mm:ss");
      }
    }
  },
  { immediate: true, deep: true }
);

// 初始化时，如果是新增状态，设置检验日期默认值
onMounted(() => {
  if (props.isAddStatus) {
    form.checkDate = dayjs().format("YYYY-MM-DD HH:mm:ss");
  } else if (props.sampleData?.newlyData === 1 && !form.checkDate) {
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
