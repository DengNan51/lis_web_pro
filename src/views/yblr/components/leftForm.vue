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
                  <el-option v-for="i in dicts.age_unit" :label="i.name" :value="i.value" :key="i.value" />
                </el-select>
              </div>
            </template>
          </CustomForm>
        </div>
      </el-scrollbar>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts } from "@/hooks/useDicts.js";

const props = defineProps({
  headerForm: {
    type: Object,
    default: () => ({})
  }
});
/**
 * {
 *     "gender": "性别",
 *     "bacterial_attr": "菌属",
 *     "is_leading_hospital": "是否领头机构",
 *     "org_category": "机构类型",
 *     "icd": "ICD编码",
 *     "dept": "科室",
 *     "sample_type": "检验项目样本类型",
 *     "holiday": "节假日",
 *     "visitType": "就诊类型",
 *     "reject_type": "拒收类型",
 *     "sample_invalid_reason": "标本作废原因",
 *     "result_status": "药敏结果状态",
 *     "test_method": "检验项目检测方法",
 *     "org_level": "机构等级",
 *     "age_unit": "年龄单位",
 *     "hospital_position": "职务",
 *     "status": "启停状态"
 * }
 */
const { dicts } = useDicts(["dept", "visitType", "gender", "age_unit"], true);

const formRef = ref();

// 表单数据
const form = defineModel();

// 表单配置
const formConfig = computed(() => [
  {
    type: "input",
    label: "条码号",
    prop: "barCode",
    span: 24,
    labelPosition: "left",
    attrs: {
      placeholder: "请输入",
      disabled: props.headerForm.autoGenerateBarCode
    },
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
    attrs: { labelKey: "name", valueKey: "value", placeholder: "请选择" },
    events: {}
  },
  {
    type: "slot",
    label: "年龄",
    prop: "age",
    span: 24,
    labelPosition: "left",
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
    type: "date",
    label: "开单时间",
    prop: "applyTime",
    span: 24,
    labelPosition: "left",
    attrs: {
      type: "datetime",
      valueFormat: "YYYY-MM-DD HH:mm",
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
      valueFormat: "YYYY-MM-DD HH:mm",
      format: "YYYY-MM-DD HH:mm",
      placeholder: "请选择"
    },
    events: {}
  },
  {
    type: "search-select-val",
    label: "送检单位",
    prop: "orgId",
    span: 24,
    options: [],
    labelPosition: "left",
    attrs: {
      placeholder: "请选择",
      label: "name",
      value: "value",
      sendData: {},
      httpFn: () => Promise.resolve({ code: 200, data: { records: [], total: 0 } }),
      listName: "records",
      defaults: []
    },
    events: {}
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
    type: "checkbox",
    label: "",
    prop: "urgentFlag",
    span: 24,
    labelPosition: "left",
    attrs: {
      labelWidth: "0px",
      placeholder: "请选择"
    },
    events: {},
    options: [
      {
        label: "加急",
        value: "1"
      }
    ]
  }
]);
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
