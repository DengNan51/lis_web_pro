<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>

    <div class="flex-1 min-h-0 overflow-auto pr-1">
      <div class="border border-dashed border-[#e5e6eb] rounded p-3">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-attrs="{ labelWidth: 90, gutter: 16 }">
          <template #titleBase>
            <div class="text-[#4e5969] font-medium mb-1">基本信息</div>
            <div class="border-b border-dashed border-[#e5e6eb] mb-2"></div>
          </template>
          <template #titleFilter>
            <div class="text-[#4e5969] font-medium mt-1 mb-1">选择条件</div>
            <div class="border-b border-dashed border-[#e5e6eb] mb-2"></div>
          </template>
          <template #titleDetail>
            <div class="text-[#4e5969] font-medium mt-1 mb-1">规则明细</div>
            <div class="border-b border-dashed border-[#e5e6eb] mb-2"></div>
          </template>
        </CustomForm>
      </div>
    </div>
  </div>
  </template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import CustomForm from '@/components/CustomForm/index.vue'
import {zjshgz_save  } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})
const emits = defineEmits(['save'])
const selectOptions = reactive({
  jgjbOptions: [
    { id: 0, name: "正常" },
    { id: 1, name: "警示" },
    { id: 2, name: "警告" },
    { id: 3, name: "严重警告" },
    { id: 4, name: "危及" }
  ], //级别
  yblxOptions: [
    { id: "", name: "全部样本类型" },
    { id: 0, name: "未指定" },
    { id: 1, name: "已指定" },
    { id: 2, name: "血清" },
    { id: 3, name: "全血" },
    { id: 4, name: "尿液" },
    { id: 5, name: "胸水" },
    { id: 6, name: "腹水" },
    { id: 7, name: "脑脊液" }
  ], //样本类型

});
const formRef = ref()
const form = reactive({
  id: 0,
  sampleGroup: 0,
  tname: '',
  ruleGroup: '',
  warnLevel: 0,
  relation: 0,
  tipFlag: 0,
  instrumentId: 0,
  deptId: 0,
  sampleType: 0,
  sex: 0,
  ageLow: 0,
  ageLowUnit: 0,
  ageHigh: 0,
  ageHighUnit: 0,
  diagnos: '',
  micrPositive: 0,
  micrAntibioticDrugFlag: 0,
  micrAntibioticPositiveFlag: 0,
  micrAntibioticDifFlag: 0,
  micrWarnFlag: 0,
  micrWarnLevel: 0,
  status: 0,
  resultRule: ''
})

const labGroupOptions = [
  { label: '化学发光', value: 1 },
  { label: '免疫', value: 2 },
  { label: '微生物', value: 3 },
]
const relationOptions = [
  { label: 'and', value: 0 },
  { label: 'or', value: 1 },
]
const genderOptions = [
  { label: '不限', value: 0 },
  { label: '男', value: 1 },
  { label: '女', value: 2 },
]
const ageUnitOptions = [
  { label: '年', value: 0 },
  { label: '月', value: 1 },
  { label: '日', value: 2 },
]

const formConfig = computed(() => [
  { type: 'slot', label: '', labelWidth: '10px', span: 24, prop: 'titleBase' },
  { type: 'select', label: '检验小组', span: 8, prop: 'sampleGroup', options: labGroupOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'input', label: '规则名称', span: 8, prop: 'tname', rules: [{ required: true, message: '请输入', trigger: 'blur' }] },
  { type: 'input', label: '规则组', span: 8, prop: 'ruleGroup' },
  { type: 'select', label: '警示级别', span: 8, prop: 'warnLevel', options: selectOptions.jgjbOptions },
  { type: 'select', label: '规则内关系', span: 8, prop: 'relation', options: relationOptions },
  { type: 'switch', label: '弹窗提示', span: 4, prop: 'tipFlag', attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: 'switch', label: '是否启用', span: 4, prop: 'status', attrs: { activeValue: 1, inactiveValue: 0 } },

  { type: 'slot', label: '', labelWidth: '10px', span: 24, prop: 'titleFilter' },
  { type: 'input', label: '仪器ID', span: 8, prop: 'instrumentId', attrs: { type: 'number' } },
  { type: 'input', label: '科室ID', span: 8, prop: 'deptId', attrs: { type: 'number' } },
  { type: 'select', label: '样本类型', span: 8, prop: 'sampleType', options: selectOptions.yblxOptions },
  { type: 'select', label: '性别', span: 8, prop: 'sex', options: genderOptions },
  { type: 'input', label: '年龄起', span: 4, prop: 'ageLow', attrs: { type: 'number' } },
  { type: 'select', label: '单位', span: 4, prop: 'ageLowUnit', options: ageUnitOptions },
  { type: 'input', label: '年龄止', span: 4, prop: 'ageHigh', attrs: { type: 'number' } },
  { type: 'select', label: '单位', span: 4, prop: 'ageHighUnit', options: ageUnitOptions },
  { type: 'input', label: '临床诊断', span: 8, prop: 'diagnos' },

  { type: 'slot', label: '', labelWidth: '10px', span: 24, prop: 'titleDetail' },
  { type: 'input', label: '', span: 24, prop: 'resultRule', attrs: { type: 'textarea', rows: 8, placeholder: '自动生成规则表达式或明细',disabled:true } },
])

const reset = () => {
  form.id = 0
  form.sampleGroup = 0
  form.tname = ''
  form.ruleGroup = ''
  form.warnLevel = 0
  form.relation = 0
  form.tipFlag = 0
  form.instrumentId = 0
  form.deptId = 0
  form.sampleType = 0
  form.sex = 0
  form.ageLow = 0
  form.ageLowUnit = 0
  form.ageHigh = 0
  form.ageHighUnit = 0
  form.diagnos = ''
  form.micrPositive = 0
  form.micrAntibioticDrugFlag = 0
  form.micrAntibioticPositiveFlag = 0
  form.micrAntibioticDifFlag = 0
  form.micrWarnFlag = 0
  form.micrWarnLevel = 0
  form.status = 0
  form.resultRule = ''
}

const loadData = () => {
  if (props.selectedRow && props.selectedRow.id) {
    Object.assign(form, {
      id: props.selectedRow.id || 0,
      sampleGroup: props.selectedRow.sampleGroup || 0,
      tname: props.selectedRow.tname || '',
      ruleGroup: props.selectedRow.ruleGroup || '',
      warnLevel: props.selectedRow.warnLevel || 0,
      relation: props.selectedRow.relation || 0,
      tipFlag: props.selectedRow.tipFlag || 0,
      instrumentId: props.selectedRow.instrumentId || 0,
      deptId: props.selectedRow.deptId || 0,
      sampleType: props.selectedRow.sampleType || 0,
      sex: props.selectedRow.sex || 0,
      ageLow: props.selectedRow.ageLow || 0,
      ageLowUnit: props.selectedRow.ageLowUnit || 0,
      ageHigh: props.selectedRow.ageHigh || 0,
      ageHighUnit: props.selectedRow.ageHighUnit || 0,
      diagnos: props.selectedRow.diagnos || '',
      micrPositive: props.selectedRow.micrPositive || 0,
      micrAntibioticDrugFlag: props.selectedRow.micrAntibioticDrugFlag || 0,
      micrAntibioticPositiveFlag: props.selectedRow.micrAntibioticPositiveFlag || 0,
      micrAntibioticDifFlag: props.selectedRow.micrAntibioticDifFlag || 0,
      micrWarnFlag: props.selectedRow.micrWarnFlag || 0,
      micrWarnLevel: props.selectedRow.micrWarnLevel || 0,
      status: props.selectedRow.tstatus || 0,
      resultRule: props.selectedRow.resultRule || ''
    })
  } else {
    reset()
  }
}

const handleSave = async () => {
  await formRef.value?.validate?.()
  await zjshgz_save(form)
  ElMessage.success('保存成功')
  emits('save')
}

watch(() => props.selectedRow, loadData, { deep: true, immediate: true })

defineExpose({ reset, loadData })
</script>

<style scoped></style>

