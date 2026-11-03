<template>
  <div class="yb-base-info h-full bg-[#F9FAFB] border border-[#e5e6eb] rounded-md flex flex-col">
    <!-- 标题 -->
    <div class="px-3 py-2 border-b border-[#e5e6eb] bg-gray-50 font-semibold text-sm">样本信息{{ props.isAddStatus ? "【编辑】" : "" }}</div>

    <!-- 表单 -->
    <div class="flex-1 overflow-y-auto mr-1">
      <!--<el-scrollbar>-->
      <div class="yb-base-info__body">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="76px" class="baseInfoStyle_ybxx">
          <template #age>
            <div class="flex align-center gap-[2px]">
              <!--<el-input v-model="form.age" placeholder="请输入" maxlength="3" :readonly="!isEditable" />-->
              <!--<el-select v-model="form.ageUnit" placeholder="请选择" :disabled="!isEditable">-->
              <!--  <el-option v-for="item in dicts?.age_unit || []" :key="item.value" :label="item.name" :value="item.value" />-->
              <!--</el-select> -->
              <el-input v-model="form.age" placeholder="请输入" maxlength="3" :readonly="!isEditable" />
              <el-select v-model="form.ageUnit" placeholder="请选择" :disabled="!isEditable">
                <el-option v-for="item in dicts?.age_unit || []" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </div>
          </template>
        </CustomForm>
      </div>
      <!--</el-scrollbar>-->
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, computed } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { LOCAL_DICTS } from "@/stores/localDicts";
import { useDicts, useFixedDicts, useGroupSystemCodesDicts } from "@/hooks/useDicts";
import {
  ybjy_left_getPyAndRemake, //获取评语、样本备注
  ybjy_left_getMaxGenerateSampleNo //获取最大样本号
} from "@/api/server/ybjy/ybjy_left_yb.js";
import { getDictList } from "@/api/server/xtsz/jcsjsz/ywzd.js";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl.js";
import dayjs from "dayjs";
// const { fixedDicts } = useFixedDicts([
//   "ItemResultFormatEnum " //结果格式
// ]); //固定枚举
const { dicts } = useDicts([
  "gender", //性别
  "age_unit", //年龄类别
  "dept", //科室
  "visitType", //就诊类型
  "sample_type", //样本类型
  "nation" //民族
]); //数据字典
const { groupDicts, getGroupDictList } = useGroupSystemCodesDicts(
  [
    // 常规的cgjy_025，微生物的wswjy_025
    "cgjy_025",
    "wswjy_025"
  ],
  "",
  false
); //数据字典

const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
  // 是否为新增状态
  isAddStatus: {
    type: Boolean,
    default: false
  },
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  },
  // 是否能编辑条码号
  isEditBarCode: {
    type: [String, Number],
    default: ""
  },
  isEditAuditTime: {
    type: [String, Number],
    default: ""
  }
});

// 审核后的样本不可编辑，其他状态沿用新增或 newlyData 为 1 的编辑规则
const isEditable = computed(() => {
  return props.isAddStatus || props.sampleData?.status < 4;
});

// 计算条码号是否禁用
const isBarCodeDisabled = computed(() => {
  // 如果 isEditBarCode 值为 1 且选中了表格数据（有 sampleData 且不是新增状态），则禁用条码号
  return props.isEditBarCode === "1" && props.sampleData && !props.isAddStatus;
});

const formRef = ref();

// 诊断下拉标签统一显示 名称 + 编码
const buildDiagnosisLabel = (item) => {
  return [item?.name, item?.code].filter((val) => val).join(" ");
};

// 远程诊断字典补充展示字段，供下拉显示
const getDiagnosisDictList = async (data) => {
  const res = await getDictList(data);
  res.data.records = (res.data.records || []).map((item) => ({
    ...item,
    displayLabel: buildDiagnosisLabel(item) || item.name
  }));
  return res;
};

// 编辑态下保留已有诊断内容回显
const diagnosisDefaults = computed(() => {
  if (!form.diagName) {
    return [];
  }
  return [{ name: form.diagName, displayLabel: form.diagName }];
});

// 获取当前时间，统一用于新增态默认时间字段
const getCurrentDateTime = () => dayjs().format("YYYY-MM-DD HH:mm:ss");

// 空表单模板（用于清空或重置表单）- 使用后端返回字段名
const emptyForm = {
  labApplyId: "", // 样本表id
  inspectionTime: getCurrentDateTime(), // 检验日期 默认当日
  instrumentDuration: "", // 检验时长
  sampleNo: "", // 样本号
  barCode: "", // 条码号
  sampleType: "", // 样本类型
  urgentFlag: 0, // 加急标识
  distributeTime: "", // 分发时间
  signTime: "", // 签收时间
  checkUserName: "", // 检验者
  firstReviewUserName: "", // 初审者
  firstReviewTime: "", // 初审时间
  finalReviewUserName: "", // 审核者
  finalReviewTime: "", // 审核时间
  patientName: "", // 患者姓名
  patientSex: "", // 患者性别
  patientSexStr: "", // 患者性别
  age: "", // 年龄
  ageUnit: "", // 年龄单位
  bedNo: "", // 床号
  patientId: "", // 就诊号
  visitType: "", // 病人类型字典
  medicalRecordNo: "", // 病案号
  acceptTime: "", // 核收时间
  sampleTime: "", // 采样时间
  diagName: "", // 临床诊断
  nation: "", // 民族
  wardCode: "", // 病区编码
  wardName: "", // 病区名称
  applyDeptCode: "", // 申请科室编码
  applyDeptName: "", // 申请科室名称
  applyUserCode: "", // 申请人编码
  applyUserName: "", // 申请人名称
  inspectionComment: "", // 检验评语
  remark: "", //样本备注
  visitNo: "", //就诊号
  inHospitalNo: "", //住院号
  patientOrgName: "" //医疗机构
};

// 表单数据
const form = reactive({
  ...emptyForm
});

// 表单配置（按图片顺序排列，只显示 newlyData 为 1 时可编辑的字段）
const formConfig = computed(() => {
  const disabled = !isEditable.value;

  return [
    // 检验日期
    {
      type: "date",
      label: "检验日期",
      labelPosition: "left",
      prop: "inspectionTime",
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
        placeholder: "检验日期",
        readonly: disabled
      }
    },
    // 微生物检验时长
    ...(props.groupType == 2
      ? [
          {
            type: "input",
            label: "仪器检验时长",
            labelPosition: "left",
            prop: "instrumentDuration",
            labelWidth: "100px",
            span: 24,
            attrs: {
              placeholder: "",
              readonly: true
            }
          }
        ]
      : []),
    // 样本号
    {
      type: "input",
      label: "样本号",
      labelPosition: "left",
      prop: "sampleNo",
      span: 24,
      rules: [
        {
          required: true,
          message: "请输入样本号",
          trigger: "blur"
        }
      ],
      attrs: {
        placeholder: "",
        readonly: disabled,
        type: "number"
      }
    },
    // 条码号
    {
      type: "input",
      label: "条码号",
      labelPosition: "left",
      prop: "barCode",
      span: 24,
      attrs: {
        placeholder: "",
        maxlength: 50,
        showWordLimit: false,
        readonly: disabled || isBarCodeDisabled.value
      }
    },
    // 登记号
    {
      type: "input",
      label: "登记号",
      labelPosition: "left",
      prop: "patientId",
      span: 24,
      attrs: {
        placeholder: "",
        maxlength: 50,
        showWordLimit: false,
        readonly: disabled
      }
    },
    // 病人类型
    {
      type: "select",
      label: "就诊类型",
      labelPosition: "left",
      prop: "visitType",
      span: 24,
      options: dicts.value.visitType || [],
      attrs: {
        placeholder: "",
        clearable: true,
        labelKey: "name",
        valueKey: "value",
        disabled: disabled
      }
    },
    // 样本类型
    {
      type: "select",
      label: "样本类型",
      labelPosition: "left",
      prop: "sampleType",
      span: 24,
      options: dicts.value.sample_type || [],
      attrs: {
        placeholder: "",
        clearable: true,
        labelKey: "name",
        valueKey: "value",
        disabled: disabled
      }
    },
    // 加急标识
    {
      type: "select",
      label: "加急标识",
      labelPosition: "left",
      prop: "urgentFlag",
      span: 24,
      options: [
        { label: "是", value: 1 },
        { label: "否", value: 0 }
      ],
      attrs: {
        placeholder: "",
        disabled: disabled
      }
    },

    // 患者姓名
    {
      type: "input",
      label: "姓名",
      labelPosition: "left",
      prop: "patientName",
      span: 24,
      attrs: {
        placeholder: "",
        maxlength: 50,
        showWordLimit: false,
        readonly: disabled
      }
    },
    // 患者性别
    {
      type: "select",
      label: "性别",
      labelPosition: "left",
      prop: "patientSexStr",
      span: 24,
      options: dicts.value.gender || [],
      attrs: {
        placeholder: "",
        clearable: true,
        labelKey: "name",
        valueKey: "value",
        disabled: disabled
      },
      events: {
        change: (val) => {
          form.patientSex = Number(form.patientSexStr);
        }
      }
    },
    // 年龄
    {
      type: "slot",
      label: "年龄",
      labelPosition: "left",
      prop: "age",
      span: 24,
      attrs: {
        type: "number",
        placeholder: "",
        readonly: disabled
      }
    },
    // 病案号
    {
      type: "input",
      label: "就诊号",
      labelPosition: "left",
      prop: "visitNo",
      span: 24,
      attrs: {
        placeholder: "",
        maxlength: 50,
        showWordLimit: false,
        readonly: disabled
      }
    },
    // 121 住院号/病案号（50字符）
    // {
    //   type: "input",
    //   label: "住院号",
    //   labelPosition: "left",
    //   prop: "inHospitalNo",
    //   span: 24,
    //   attrs: {
    //     placeholder: "",
    //     maxlength: 50,
    //     showWordLimit: false,
    //     readonly: disabled
    //   }
    // },
    // 采样时间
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
        placeholder: "采样时间",
        readonly: disabled
      }
    },
    // 签收时间
    {
      type: "date",
      label: "签收时间",
      labelPosition: "left",
      prop: "signTime",
      span: 24,
      attrs: {
        type: "datetime",
        valueFormat: "YYYY-MM-DD HH:mm:ss",
        format: "YYYY-MM-DD HH:mm:ss",
        placeholder: "签收时间",
        readonly: disabled
      }
    },
    // 核收时间
    {
      type: "date",
      label: "核收时间",
      labelPosition: "left",
      prop: "acceptTime",
      span: 24,
      attrs: {
        type: "datetime",
        valueFormat: "YYYY-MM-DD HH:mm:ss",
        format: "YYYY-MM-DD HH:mm:ss",
        placeholder: "核收时间",
        readonly: disabled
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
        placeholder: "",
        readonly: disabled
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
        placeholder: "",
        readonly: true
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
        placeholder: "初审时间",
        readonly: true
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
        placeholder: "",
        readonly: true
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
        placeholder: "审核时间",
        readonly: disabled
      }
    },
    //样本备注
    {
      type: "select",
      label: "样本备注",
      labelPosition: "left",
      prop: "remark",
      span: 24,
      options: sampleRemarkContent.value || [],
      attrs: {
        placeholder: "",
        clearable: true,
        filterable: true,
        allowCreate: true,
        defaultFirstOption: true,
        reserveKeyword: false,
        disabled: disabled
      }
    },
    // 108 临床诊断
    {
      type: "search-select-val",
      label: "临床诊断",
      labelPosition: "left",
      prop: "diagName",
      span: 24,
      attrs: {
        placeholder: "请选择",
        clearable: true,
        pageSizeKey: "pageSize",
        pageKey: "pageNum",
        listName: "records",
        label: "displayLabel",
        value: "name",
        sendData: { type: "icd" },
        httpFn: getDiagnosisDictList,
        defaults: diagnosisDefaults.value,
        disabled: disabled
      }
    },
    // 民族
    {
      type: "select-pinyin",
      label: "民族",
      labelPosition: "left",
      prop: "nation",
      span: 24,
      options: dicts.value.nation || [],
      attrs: {
        filterable: true,
        placeholder: "",
        clearable: true,
        labelKey: "name",
        valueKey: "value",
        disabled: disabled
      }
    },
    // 床号
    {
      type: "input",
      label: "床号",
      labelPosition: "left",
      prop: "bedNo",
      span: 24,
      attrs: {
        placeholder: "",
        maxlength: 50,
        showWordLimit: false,
        readonly: disabled
      }
    },
    // 病区名称
    {
      type: "input",
      label: "病区",
      labelPosition: "left",
      prop: "wardName",
      span: 24,
      attrs: {
        placeholder: "",
        maxlength: 50,
        showWordLimit: false,
        readonly: disabled
      }
    },
    // 申请科室
    {
      type: "select-pinyin",
      label: "科室",
      labelPosition: "left",
      prop: "applyDeptCode",
      span: 24,
      options: dicts.value.dept || [],
      attrs: {
        placeholder: "",
        clearable: true,
        labelKey: "name",
        valueKey: "value",
        disabled: disabled,
        filterable: true
      },
      events: {
        // 选中科室后同步保存科室名称和编码
        change: (val) => {
          const deptItem = dicts.value.dept.find((item) => item.value == val);
          form.applyDeptName = deptItem ? deptItem.name : "";
        }
      }
    },
    // 申请医生
    {
      type: "search-select-val",
      label: "医生",
      labelPosition: "left",
      prop: "applyUserCode",
      span: 24,
      attrs: (form) => ({
        placeholder: "",
        clearable: true,
        pageSizeKey: "pageSize",
        pageKey: "pageNum",
        listName: "records",
        label: "name",
        value: "employeeCode",
        sendData: { status: 1 },
        httpFn: getUserPage,
        defaults: form.applyUserCode ? [{ name: form.applyUserName, employeeCode: form.applyUserCode }] : [],
        disabled: disabled
      }),
      events: {
        // 选中医生后同步保存医生名称和编码
        change: (val, data) => {
          form.applyUserName = data ? data.name : "";
        }
      }
    },
    // 115 医疗机构（50字符）
    {
      type: "input",
      label: "医疗机构",
      labelPosition: "left",
      prop: "patientOrgName",
      span: 24,
      attrs: {
        placeholder: "",
        maxlength: 50,
        showWordLimit: false,
        readonly: disabled
      }
    },
    //检验评语
    {
      type: "select",
      label: "检验评语",
      labelPosition: "left",
      prop: "inspectionComment",
      span: 24,
      options: examCommentContent.value || [],
      attrs: {
        placeholder: "请选择",
        clearable: true,
        filterable: true,
        disabled: disabled
      }
    }
  ];
});

// 新增状态初始化表单、评语和样本号
const initAddForm = async () => {
  // 清空表单前保留当前样本号，获取最新样本号时一并上传
  const inputSampleNo = form.sampleNo;
  // 新增状态：清空表单并设置默认值
  Object.keys(form).forEach((key) => {
    form[key] = emptyForm[key];
  });
  form.inspectionTime = getCurrentDateTime();
  form.ageUnit = "1";
  getPyAndRemake();

  // 新增时自动赋值最大样本号
  const res = await ybjy_left_getMaxGenerateSampleNo({
    groupId: props.groupId,
    inputSampleNo: inputSampleNo || undefined
  });
  if (res.code == 200) {
    form.sampleNo = res.data;
  }
};

// 监听 sampleData 变化，更新表单
watch(
  () => props.sampleData,
  async (newVal) => {
    if (newVal && !props.isAddStatus) {
      // 非新增状态：使用传入的数据
      Object.keys(form).forEach((key) => {
        if (newVal[key] !== undefined) {
          form[key] = newVal[key];
        }
      });

      // 如果是编辑状态且检验日期为空，设置默认值为当日
      if (newVal.newlyData === 1 && !form.inspectionTime) {
        form.inspectionTime = getCurrentDateTime();
      }
      await getGroupDictList(["cgjy_025", "wswjy_025"], props.groupId);
      getPyAndRemake();
    }
  },
  { immediate: true, deep: true }
);
// 检验评语下拉框
const examCommentContent = ref([]);
// 样本备注下拉框
const sampleRemarkContent = ref([]);
const getPyAndRemake = async () => {
  let res = await ybjy_left_getPyAndRemake({ groupId: props.groupId });
  //检验评语
  examCommentContent.value = res.data.examCommentContent.map((item) => {
    return {
      label: item,
      value: item
    };
  });
  //样本备注
  sampleRemarkContent.value = res.data.sampleRemarkContent.map((item) => {
    return {
      label: item,
      value: item
    };
  });
};

// 保存时统一校验字符串字段长度，避免超长数据提交
const validateFieldLength = () => {
  for (const item of formConfig.value) {
    const fieldValue = form[item.prop];

    if (typeof fieldValue != "string" || !fieldValue) {
      continue;
    }

    if (fieldValue.length > 30) {
      return {
        valid: false,
        message: `${item.label}长度不能超过30`
      };
    }
  }

  return {
    valid: true,
    message: ""
  };
};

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
  form.ageUnit = "1";

  // 清除表单验证
  if (formRef.value?.clearValidate) {
    formRef.value.clearValidate();
  }
};

// 保存表单
const saveForm = async () => {
  try {
    // 验证表单
    const valid = await formRef.value?.validate();

    if (!valid) {
      return { success: false, error: "表单验证失败" };
    }

    // 必填通过后，再拦截超长字段
    // const lengthCheckResult = validateFieldLength();
    // if (!lengthCheckResult.valid) {
    //   return { success: false, error: lengthCheckResult.message };
    // }

    // 返回完整的表单数据
    return { success: true, data: { ...form } };
  } catch (error) {
    console.error("表单验证失败:", error);
    return { success: false, error: "请正确填写必填项" };
  }
};

// 暴露方法和数据供父组件调用
defineExpose({
  clearForm,
  initAddForm,
  saveForm,
  emptyForm // 暴露空表单模板，方便外部使用
});
</script>

<style scoped lang="scss">
.yb-base-info {
  :deep(.el-form-item) {
    // margin-bottom: 12px;
  }

  :deep(.el-form-item__label) {
    font-size: 13px;
  }

  :deep(.el-input__inner) {
    font-size: 13px;
  }
  .yb-base-info__body {
    // 收紧左右留白，配合 272px 面板宽度时保持单列表单稳定显示。
    padding: 12px 0 8px 12px;
    overflow: hidden;
  }

  :deep(.baseInfoStyle_ybxx .el-form-item__content) {
    min-width: 0;
  }

  :deep(.baseInfoStyle_ybxx .el-input),
  :deep(.baseInfoStyle_ybxx .el-select),
  :deep(.baseInfoStyle_ybxx .el-date-editor) {
    width: 100%;
    min-width: 0;
  }

  :deep(.baseInfoStyle_ybxx .el-form-item) {
    margin-bottom: 10px;
  }

  :deep(.baseInfoStyle_ybxx .el-select__wrapper.is-disabled) {
    background: #ffffff !important;
    cursor: pointer !important;
  }
  :deep(.baseInfoStyle_ybxx .el-select__wrapper.is-disabled .el-select__selected-item) {
    color: #333 !important;
  }
  :deep(.el-select__wrapper.is-disabled input) {
    cursor: pointer !important;
  }
}
</style>
