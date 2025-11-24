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
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import CustomForm from '@/components/CustomForm/index.vue'

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})
const emits = defineEmits(['save'])

const formRef = ref()
const form = reactive({
  labGroup: '',
  ruleName: '',
  ruleGroup: '',
  level: '',
  innerLogic: 'and',
  popupTip: false,
  enabled: false,
  instrument: '',
  dept: '',
  sampleType: '',
  gender: '',
  ageFrom: '',
  ageFromUnit: 'y',
  ageTo: '',
  ageToUnit: 'y',
  diagnosis: '',
  ruleDetail: '',
})

const labGroupOptions = [
  { label: '化学发光', value: '化学发光' },
  { label: '免疫', value: '免疫' },
  { label: '微生物', value: '微生物' },
]
const levelOptions = [
  { label: '提示', value: '提示' },
  { label: '警告', value: '警告' },
  { label: '严重', value: '严重' },
]
const instrumentOptions = [
  { label: '仪器A', value: 'A' },
  { label: '仪器B', value: 'B' },
]
const deptOptions = [
  { label: '内科', value: 'NK' },
  { label: '外科', value: 'WK' },
]
const sampleTypeOptions = [
  { label: '血清', value: 'serum' },
  { label: '血浆', value: 'plasma' },
  { label: '全血', value: 'wb' },
]
const diagnosisOptions = [
  { label: '不限', value: '' },
  { label: '乙肝', value: 'HepB' },
  { label: '肝硬化', value: 'LC' },
]

// 单一表单配置（含三个分区标题的 slot）
const formConfig = computed(() => [
  { type: 'slot', label: '', labelWidth: '10px', span: 24, prop: 'titleBase' },
  { type: 'select', label: '检验小组', span: 8, prop: 'labGroup', options: labGroupOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'input', label: '规则名称', span: 8, prop: 'ruleName', rules: [{ required: true, message: '请输入', trigger: 'blur' }] },
  { type: 'input', label: '规则组', span: 8, prop: 'ruleGroup' },
  { type: 'select', label: '警示级别', span: 8, prop: 'level', options: levelOptions },
  { type: 'select', label: '规则内关系', span: 8, prop: 'innerLogic', options: [ { label: 'and', value: 'and' }, { label: 'or', value: 'or' } ] },
  { type: 'switch', label: '弹窗提示', span: 4, prop: 'popupTip' },
  { type: 'switch', label: '是否启用', span: 4, prop: 'enabled' },

  { type: 'slot', label: '', labelWidth: '10px', span: 24, prop: 'titleFilter' },
  { type: 'select', label: '仪器', span: 8, prop: 'instrument', options: instrumentOptions, attrs: { clearable: true } },
  { type: 'select', label: '科室', span: 8, prop: 'dept', options: deptOptions, attrs: { clearable: true } },
  { type: 'select', label: '样本类型', span: 8, prop: 'sampleType', options: sampleTypeOptions, attrs: { clearable: true } },
  { type: 'select', label: '性别', span: 8, prop: 'gender', options: [ { label: '不限', value: '' }, { label: '男', value: 'M' }, { label: '女', value: 'F' } ] },
  { type: 'input', label: '年龄起', span: 4, prop: 'ageFrom' },
  { type: 'select', label: '单位', span: 4, prop: 'ageFromUnit', options: [ { label: '年', value: 'y' }, { label: '月', value: 'm' }, { label: '日', value: 'd' } ] },
  { type: 'input', label: '年龄止', span: 4, prop: 'ageTo' },
  { type: 'select', label: '单位', span: 4, prop: 'ageToUnit', options: [ { label: '年', value: 'y' }, { label: '月', value: 'm' }, { label: '日', value: 'd' } ] },
  { type: 'select', label: '临床诊断', span: 8, prop: 'diagnosis', options: diagnosisOptions, attrs: { filterable: true } },

  { type: 'slot', label: '', labelWidth: '10px', span: 24, prop: 'titleDetail' },
  { type: 'input', label: '', span: 24, prop: 'ruleDetail', attrs: { type: 'textarea', rows: 8, placeholder: '请录入规则表达式或明细' } },
])

const reset = () => {
  for (const k of Object.keys(form)) form[k] = k.includes('Unit') ? form[k] : ''
  form.innerLogic = 'and'
  form.popupTip = false
  form.enabled = false
  form.ageFromUnit = 'y'
  form.ageToUnit = 'y'
}

const handleSave = async () => {
  await formRef.value?.validate?.()
  ElMessage.success('保存成功（Mock）')
  emits('save')
}

defineExpose({ reset })
</script>

<style scoped></style>

