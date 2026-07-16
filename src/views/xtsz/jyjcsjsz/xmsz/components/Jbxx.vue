<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 15:10:58
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-24 16:45:33
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Jbxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <el-scrollbar>
      <div class="flex justify-end items-center mb-2">
        <zy-button type="primary" @click="handleSave">保存</zy-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
          <!-- 编码 -->
          <template #code>
            <el-input 
              v-model="form.code" 
              placeholder="请输入编码" 
              :maxlength="10" 
              :disabled="Boolean(props.selectedId)" 
              @input="form.code = form.code.replace(/[^\d]/g, '')"
              @blur="handleCodeBlur" 
            />
          </template>
          <!-- 专业 -->
          <template #specialtyId="{ formData }">
            <searchSelectVal
              v-model="form.specialtyId"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="zylxwh_getTableList"
              :sendData="{ status: 1 }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="form?.specialtyId && form?.specialtyName ? [{ id: form?.specialtyId, tname: form?.specialtyName }] : []"
            />
          </template>
          <template #calFlag="{ formData }">
            <div class="flex items-start gap-2">
              <el-radio-group
                v-model="form.calFlag"
                class="w-[150px]"
                @change="
                  () => {
                    if (form.calFlag === 0) {
                      form.realCalFlag = 0;
                    }
                  }
                "
              >
                <el-radio :value="1">是</el-radio>
                <el-radio :value="0">否</el-radio>
              </el-radio-group>
              <el-input v-model="form.realCalMath" type="textarea" :autosize="{ minRows: 1, maxRows: 4 }" class="w-[18vw]" placeholder="根据公式或字段计算结果" clearable disabled></el-input>
              <el-button type="primary" :icon="Edit" @click="openDialog_jsgs" :disabled="form.calFlag === 0"></el-button>
              <el-checkbox v-model="form.realCalFlag" :true-value="1" :false-value="0" label="实时计算" :disabled="form.calFlag === 0" />
            </div>
          </template>
        </CustomForm>
      </div>
    </el-scrollbar>
    <Dialog_jsgs_jbxx
      ref="dialog_jsgs_jbxx"
      @save="handleDialogSave"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import Dialog_jsgs_jbxx from "./Dialog_jsgs_jbxx.vue";
import Dialog_jsgs_jbxx_v2 from "./Dialog_jsgs_jbxx_v2.vue";
import { ElMessage } from "element-plus";
import { Edit } from "@element-plus/icons-vue";
import { xmsz_save, zylxwh_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["save"]);
const { fixedDicts } = useFixedDicts([
  "ItemResultFormatEnum " //结果格式
]);
const { dicts } = useDicts([
  "test_method" //检测方法
]);
const formRef = ref();
const dialog_jsgs_jbxx = ref();
// 与后端字段对齐
const emptyForm = {
  id: "",
  code: "", //编码
  nameShort: "", //简码
  shortCode: "", //快捷码
  tname: "",
  enName: "",
  quickCode: "",
  unit: "",
  resultFormat: "",
  itemPrecision: "",
  testMethod: "",
  tsort: "",
  specialtyId: "",
  price: "",
  significance: "",
  typeFlag: '1',
  mutualRecognitionFlag: 0, //是否为互认项目
  chargeFlag: 0,
  reportFlag: 1,
  splitFlag: 0, //是否拆分
  orderFlag: 0, //是否医嘱项目
  emptyFlag: 0, //是否允许空结果
  sampleUniqueFlag: 1, //是否唯一采样组
  calFlag: 0,
  realCalFlag: 0,
  romanMathType: "",
  realCalMath: "",
  status: 1
};
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { 
    type: "slot", 
    label: "编码", 
    span: 8, 
    prop: "code", 
    rules: [
      { required: true, message: "请输入编码", trigger: "blur" },
      { pattern: /^\d{1,10}$/, message: "编码长度限制在 10 位数字以内", trigger: "blur" }
    ] 
  },
  { type: "input", label: "简码", span: 8, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "简称", span: 8, prop: "shortCode", attrs: { placeholder: "请输入" }, rules: [{ required: true, message: "请输入简称", trigger: "blur" }] },
  { type: "input", label: "项目名称", span: 8, prop: "tname", rules: [{ required: true, message: "请输入项目名称", trigger: "blur" }], attrs: { placeholder: "请输入项目名称" } },
  { type: "input", label: "英文名称", span: 8, prop: "enName", attrs: { placeholder: "请输入英文名称" } },
  { type: "input", label: "单位", span: 8, prop: "unit", attrs: { placeholder: "请输入单位" } },
  { type: "select", label: "结果格式", span: 8, prop: "resultFormat", options: fixedDicts.value.ItemResultFormatEnum, attrs: { labelKey: "name", valueKey: "value", placeholder: "请选择结果格式" } },
  { type: "input", label: "精确度", span: 8, prop: "itemPrecision", attrs: { type: "number", min: 0, placeholder: "请输入精确度" } },
  // { type: "select", label: "检测方法", span: 8, prop: "testMethod", options: dicts.value.test_method, attrs: { filterable: true, labelKey: "name", valueKey: "value", placeholder: "请选择检测方法" } },
  { 
    type: "input", 
    label: "显示序号", 
    span: 8, 
    prop: "tsort", 
    rules: [
      { required: true, message: "请输入显示序号", trigger: "blur" },
      { pattern: /^\d{1,10}$/, message: "显示序号长度限制在 10 位数字以内", trigger: "blur" },
      {
        validator: (rule, value, callback) => {
          if (value !== "" && value !== null && value !== undefined) {
            const num = Number(value);
            if (num > 2147483647) {
              return callback(new Error("显示序号太大"));
            }
          }
          callback();
        },
        trigger: "blur"
      }
    ], 
    attrs: { 
      placeholder: "请输入显示序号", 
      maxlength: 10 
    },
    events: {
      input: (val) => {
        form.tsort = String(val).replace(/[^\d]/g, '');
      }
    }
  },
  { type: "slot", label: "专业", span: 8, prop: "specialtyId" },
  { type: "input", label: "价格", span: 8, prop: "price", attrs: { type: "number", min: 0, placeholder: "请输入价格" } },
  { type: "input", label: "临床意义", span: 8, prop: "significance", attrs: { placeholder: "请输入临床意义" } },
  {
    type: "radio",
    label: "项目类型",
    span: 8,
    prop: "typeFlag",
    options: [
      { label: "单项", value: '1' },
      { label: "组合", value: '2' },
      { label: "组套", value: '3' }
    ]
  },
  {
    type: "radio",
    label: "是否为互认项目",
    span: 8,
    prop: "mutualRecognitionFlag",
    options: [
      { label: "是", value: 1 },
      { label: "否", value: 0 }
    ],
    attrs: { disabled: false } // 互认标识由系统维护，不允许在此修改
  },
  {
    type: "radio",
    label: "是否收费项目",
    span: 8,
    prop: "chargeFlag",
    options: [
      { label: "是", value: 1 },
      { label: "否", value: 0 }
    ]
  },
  {
    type: "radio",
    label: "是否报告项目",
    span: 8,
    prop: "reportFlag",
    options: [
      { label: "是", value: 1 },
      { label: "否", value: 0 }
    ]
  },
  {
    type: "radio",
    label: "是否拆分",
    span: 8,
    prop: "splitFlag",
    options: [
      { label: "是", value: 1 },
      { label: "否", value: 0 }
    ]
  },
  {
    type: "radio",
    label: "是否医嘱项目",
    span: 8,
    prop: "orderFlag",
    options: [
      { label: "是", value: 1 },
      { label: "否", value: 0 }
    ]
  },
  {
    type: "radio",
    label: "是否允许空结果",
    span: 8,
    prop: "emptyFlag",
    options: [
      { label: "是", value: 1 },
      { label: "否", value: 0 }
    ]
  },
  {
    type: "radio",
    label: "是否唯一采样组",
    span: 8,
    prop: "sampleUniqueFlag",
    options: [
      { label: "是", value: 1 },
      { label: "否", value: 0 }
    ]
  },

  { type: "slot", label: "是否计算项目", span: 24, prop: "calFlag" },
  { type: "switch", label: "是否启用", span: 4, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } }
]);

// watch(() => form.calFlag, (v) => { if (!v) form.realCalMath = "" })

watch(
  () => props.selectedRow,
  (row) => {
    formRef.value?.clearValidate?.();
    if (row && row.id) Object.assign(form, { ...emptyForm, ...row });
    else Object.assign(form, emptyForm);
  },
  { immediate: true, deep: true }
);

const reset = () => Object.assign(form, emptyForm);
const handleSave = async () => {
  await formRef.value?.validate?.();
  const payload = { ...form };
  if (payload.tsort !== "" && payload.tsort !== null && payload.tsort !== undefined) {
    payload.tsort = Number(payload.tsort);
  }
  await xmsz_save(payload);
  ElMessage.success("保存成功");
  emits("save");
};
// 计算公式弹窗确认后，同步触发外层保存
const handleDialogSave = async (val) => {
  form.realCalMath = val;
  await handleSave();
};
const openDialog_jsgs = () => {
  console.log("123", form.realCalMath);
  dialog_jsgs_jbxx.value.open(form.realCalMath);
};

// 编码失去焦点时自动赋值给显示序号（仅新增时）
const handleCodeBlur = () => {
  if (!props.selectedId && form.code) {
    form.tsort = form.code;
  }
};
defineExpose({ reset, formRef });
</script>

<style scoped></style>
