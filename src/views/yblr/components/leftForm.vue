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
                <el-select v-model="form.ageUnit" placeholder="请选择">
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
import { ref, computed, reactive, onMounted, nextTick } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts } from "@/hooks/useDicts.js";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl.js";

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

const patientOrgIdRef = ref();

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
    prop: "visitNo",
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
    options: dicts.value.gender,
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
        trigger: "blur",
        validator: (rule, value, callback) => {
          if (!value) {
            callback(new Error("请输入年龄"));
          } else if (!form.value.ageUnit) {
            callback(new Error("请选择年龄单位"));
          } else {
            callback();
          }
        }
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
    type: "select",
    label: "开单医生",
    prop: "employeeCode",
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
      ref: (el) => (patientOrgIdRef.value = patientOrgIdRef),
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
    type: "input",
    label: "临床诊断",
    prop: "diagnosis",
    span: 24,
    labelPosition: "left",
    attrs: { type: "textarea", rows: 3, placeholder: "录入诊断" },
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

onMounted(() => {
  nextTick(() => {});
});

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
