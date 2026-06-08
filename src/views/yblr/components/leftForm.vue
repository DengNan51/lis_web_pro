<template>
  <div class="left-form h-full bg-[#F9FAFB] border border-[#e5e6eb] flex flex-col">
    <!-- 表单 -->
    <div class="flex-1 overflow-hidden">
      <el-scrollbar>
        <div class="py-[12px] ml-[12px] mr-[12px] overflow-hidden">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="80px" :label-position="'left'">
            <template #age>
              <div class="flex gap-[8px] w-full">
                <el-input v-model="form.age" placeholder="请输入年龄" />
                <el-select v-model="form.ageUnit" placeholder="请选择" @change="handleAgeUnitChange">
                  <el-option v-for="i in dicts.age_unit" :label="i.name" :value="Number(i.value)" :key="i.value" />
                </el-select>
              </div>
            </template>
            <template #urgentFlag="{ item, formData, events }">
              <el-checkbox v-model="formData[item.prop]" label="加急" :true-value="1" :false-value="0"></el-checkbox>
            </template>
          </CustomForm>
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts } from "@/hooks/useDicts.js";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl.js";
import { getDictList } from "@/api/server/xtsz/jcsjsz/ywzd.js";

const props = defineProps({
  headerForm: {
    type: Object,
    default: () => ({})
  }
});

const { dicts } = useDicts(["visitType", "gender", "age_unit", "sample_type"], true);

const formRef = ref();

// 表单数据
const form = defineModel();

// 年龄上限按 150 岁等值换算
const ageLimitMap = {
  1: 150,
  2: 150 * 12,
  3: 150 * 365,
  4: 150 * 365 * 24
};

/**
 * 年龄校验：根据年龄单位动态校验 150 岁等值上限
 */
const validateAge = (rule, value, callback) => {
  if (!value) {
    callback(new Error("请输入年龄"));
    return;
  }
  if (form.value.ageUnit != 0 && !form.value.ageUnit) {
    callback(new Error("请选择年龄单位"));
    return;
  }
  const ageValue = Number(value);
  if (Number.isNaN(ageValue)) {
    callback(new Error("年龄请输入数字"));
    return;
  }
  const ageLimit = ageLimitMap[form.value.ageUnit];
  if (ageLimit && ageValue > ageLimit) {
    callback(new Error(`年龄不能超过${ageLimit}`));
    return;
  }
  callback();
};

/**
 * 年龄单位变更后，立即重新校验年龄
 */
const handleAgeUnitChange = () => {
  formRef.value?.validateField("age");
};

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
  if (!form?.diagnosis) {
    return [];
  }
  return [{ name: form.diagnosis, displayLabel: form.diagnosis }];
});

// 表单配置
const formConfig = computed(() => [
  {
    hidden: props.headerForm.autoGenerateBarCode,
    type: "input",
    label: "条码号",
    prop: "barCode",
    span: 24,
    labelPosition: "left",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    type: "select",
    label: "样本类型",
    prop: "sampleType",
    span: 24,
    options: dicts.value.sample_type,
    labelPosition: "left",
    rules: [{ required: true, message: "请选择", trigger: "change" }],
    attrs: { labelKey: "name", valueKey: "value", placeholder: "请选择" },
    events: {}
  },
  {
    type: "input",
    label: "申请单号",
    prop: "applyCode",
    span: 24,
    labelPosition: "left",
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    type: "input",
    label: "登记号",
    prop: "patientId",
    span: 24,
    labelPosition: "left",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    type: "input",
    label: "姓名",
    prop: "patientName",
    span: 24,
    labelPosition: "left",
    rules: [{ required: true, message: "请输入", trigger: "blur" }],
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    type: "select",
    label: "性别",
    prop: "patientSex",
    span: 24,
    options: dicts.value.gender?.map((item) => ({ ...item, value: Number(item.code) })),
    labelPosition: "left",
    rules: [{ required: true, message: "请选择", trigger: "change" }],
    attrs: { labelKey: "name", valueKey: "value", placeholder: "请选择" },
    events: {}
  },
  {
    type: "slot",
    label: "年龄",
    prop: "age",
    span: 24,
    labelPosition: "left",
    rules: [
      {
        required: true,
        trigger: ["blur", "change"],
        validator: validateAge
      }
    ],
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    type: "select",
    label: "就诊类型",
    prop: "visitType",
    span: 24,
    options: dicts.value.visitType,
    labelPosition: "left",
    rules: [{ required: true, message: "请选择", trigger: "change" }],
    attrs: { labelKey: "name", valueKey: "value", placeholder: "请选择" },
    events: {}
  },
  {
    type: "input",
    label: "科室",
    prop: "applyDeptId",
    span: 24,
    options: [],
    labelPosition: "left",
    attrs: { placeholder: "请输入" },
    events: {}
  },
  {
    type: "input",
    label: "病区",
    prop: "wardName",
    span: 24,
    labelPosition: "left",
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    type: "input",
    label: "床号",
    prop: "bedNo",
    span: 24,
    labelPosition: "left",
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    type: "input",
    label: "开单医生",
    prop: "applyUserName",
    span: 24,
    labelPosition: "left",
    attrs: {
      placeholder: "请输入"
    },
    events: {}
  },
  {
    type: "date",
    label: "开单时间",
    prop: "applyTime",
    span: 24,
    labelPosition: "left",
    attrs: {
      type: "datetime",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm",
      placeholder: "请选择"
    },
    events: {}
  },
  {
    type: "date",
    label: "采样时间",
    prop: "sampleTime",
    span: 24,
    labelPosition: "left",
    attrs: {
      type: "datetime",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm",
      placeholder: "请选择"
    },
    events: {}
  },
  {
    type: "search-select-val",
    label: "送检单位",
    prop: "patientOrgId",
    span: 24,
    options: [],
    labelPosition: "left",
    rules: [{ required: true, message: "请选择", trigger: "change" }],
    attrs: (form) => ({
      placeholder: "请选择",
      label: "orgName",
      value: "id",
      sendData: { regionalLabCategory: 0 },
      httpFn: getPrganizationPage,
      listName: "records",
      defaults: form?.patientOrgName ? [{ orgName: form?.patientOrgName, id: form?.patientOrgId }] : []
    }),
    events: (form) => ({
      change: (val, datas) => {
        form.patientOrgName = datas?.orgName;
      }
    })
  },
  {
    type: "search-select-val",
    label: "临床诊断",
    prop: "diagnosis",
    span: 24,
    labelPosition: "left",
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
      defaults: diagnosisDefaults.value
    },
    events: {}
  },
  {
    type: "slot",
    label: "",
    prop: "urgentFlag",
    span: 24,
    labelPosition: "left",
    attrs: {},
    events: {}
  }
]);

defineExpose({
  validate: (...args) => formRef.value.validate(...args),
  clearValidate: (...args) => formRef.value.clearValidate(...args),
  resetFields: () => formRef.value.resetFields()
});
</script>

<style scoped lang="scss">
.left-form {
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
