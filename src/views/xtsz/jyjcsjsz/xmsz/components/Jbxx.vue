<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 15:10:58
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-08 14:22:19
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Jbxx.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <el-scrollbar>
      <div class="flex justify-end items-center mb-2">
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
      <div class="flex-1 min-h-0 overflow-hidden">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
          <!-- 专业 -->
          <template #specialtyId="{ formData }">
            <searchSelectVal
              v-model="form.specialtyId"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="zylxwh_getTableList"
              :sendData="{}"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="[{ id: form.specialtyId, tname: form.specialtyName }]"
            />
          </template>
          <template #calFlag="{ formData }">
            <div class="flex items-start gap-2">
              <el-radio-group v-model="form.calFlag" class="w-[150px]">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
              <el-input v-model="form.realCalMath" type="textarea" :autosize="{ minRows: 1, maxRows: 4 }" class="w-[18vw]" placeholder="根据公式或字段计算结果" clearable disabled></el-input>
              <el-button type="primary" :icon="Edit" @click="openDialog_jsgs"></el-button>
              <el-checkbox v-model="form.realCalFlag" :true-label="1" :false-label="0" label="实时计算" />
            </div>
          </template>
        </CustomForm>
      </div>
    </el-scrollbar>
    <Dialog_jsgs_jbxx
      ref="dialog_jsgs_jbxx"
      @save="
        (val) => {
          form.realCalMath = val;
        }
      "
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import CustomForm from "@/components/CustomForm/index.vue";
import Dialog_jsgs_jbxx from "./Dialog_jsgs_jbxx.vue";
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
  code: "",
  tname: "",
  enName: "",
  quickCode: "",
  unit: "",
  resultFormat: null,
  itemPrecision: null,
  testMethod: null,
  tsort: null,
  specialtyId: "",
  price: null,
  significance: "",
  typeFlag: null,
  chargeFlag: null,
  reportFlag: null,
  orderFlag: null,
  emptyFlag: null,
  sampleUniqueFlag: null,
  calFlag: null,
  realCalFlag: 0,
  romanMathType: null,
  realCalMath: "",
  status: null
};
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "input", label: "编码", span: 8, prop: "code", attrs: { disabled: false, placeholder: "请输入" } },
  { type: "input", label: "项目名称", span: 8, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "英文名称", span: 8, prop: "enName" },
  { type: "input", label: "快捷码", span: 8, prop: "quickCode", attrs: { disabled: true, placeholder: "自动生成" } },
  { type: "input", label: "单位", span: 8, prop: "unit", attrs: { placeholder: "请输入" } },
  { type: "select", label: "结果格式", span: 8, prop: "resultFormat", options: fixedDicts.value.ItemResultFormatEnum, attrs: { labelKey: "name", valueKey: "value", placeholder: "请选择" } },
  { type: "input", label: "精确度", span: 8, prop: "itemPrecision", attrs: { type: "number", min: 0 } },
  { type: "select", label: "检测方法", span: 8, prop: "testMethod", options: dicts.value.test_method, attrs: { labelKey: "name", valueKey: "value", placeholder: "请选择" } },
  { type: "input", label: "显示排序", span: 8, prop: "tsort", attrs: { type: "number", min: 1 } },
  { type: "slot", label: "专业", span: 8, prop: "specialtyId" },
  { type: "input", label: "价格", span: 8, prop: "price", attrs: { type: "number", min: 0 } },
  { type: "input", label: "临床意义", span: 8, prop: "significance" },
  {
    type: "radio",
    label: "项目类型",
    span: 8,
    prop: "typeFlag",
    options: [
      { label: "单项", value: 1 },
      { label: "组合", value: 2 },
      { label: "组套", value: 3 }
    ]
  },
  {
    type: "radio",
    label: "是否收费",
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
    label: "是否允许空值",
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
  { type: "switch", label: "是否启用", span: 4, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } },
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
  await xmsz_save({ ...form });
  ElMessage.success("保存成功");
  emits("save");
};
const openDialog_jsgs = () => {
  console.log("123", form.realCalMath);
  dialog_jsgs_jbxx.value.open(form.realCalMath);
};
defineExpose({ reset ,formRef});
</script>

<style scoped></style>
