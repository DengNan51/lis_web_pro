<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
        <!-- 保存按钮 -->
        <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="120px" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import CustomForm from '@/components/CustomForm/index.vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})
const emits = defineEmits(['save'])

const formRef = ref()
const emptyForm = {
  id: '',
  name: '',
  code: '',
  abbr: '',
  enName: '',
  orderNo: '',
  majorGroup: '',
  funcType: 'common',
  funcUI: 'normal',
  showChart: true,
  extGroup: false,
  enabled: true,
  extUnit: '',
  desc: '',
  owner: '',
}
const form = reactive({ ...emptyForm })

const majorOptions = [ { label: '生化', value: '生化' }, { label: '免疫', value: '免疫' } ]
const funcTypeOptions = [ { label: '通用', value: 'common' } ]
const funcUIOptions = [ { label: '常规', value: 'normal' } ]
const extUnitOptions = [ { label: '外送单位1', value: 'u1' }, { label: '外送单位2', value: 'u2' } ]

const formConfig = computed(() => [
  { type: 'input', label: '检验组名称', span: 12, prop: 'name', rules: [{ required: true, message: '请输入', trigger: 'blur' }] },
  { type: 'input', label: '小组编码', span: 12, prop: 'code' },
  { type: 'input', label: '快捷码', span: 12, prop: 'abbr' },
  { type: 'input', label: '英文名称', span: 12, prop: 'enName' },
  { type: 'input', label: '序号', span: 12, prop: 'orderNo' },
  { type: 'select', label: '专业大组', span: 12, prop: 'majorGroup', options: majorOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'switch', label: '显示图形', span: 12, prop: 'showChart' },
  { type: 'select', label: '专业功能类型', span: 12, prop: 'funcType', options: funcTypeOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'switch', label: '外送组', span: 12, prop: 'extGroup' },
  { type: 'select', label: '专业功能界面', span: 12, prop: 'funcUI', options: funcUIOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'switch', label: '启用', span: 12, prop: 'enabled' },
  { type: 'select', label: '外送单位', span: 12, prop: 'extUnit', options: extUnitOptions, rules: form.extGroup ? [{ required: true, message: '请选择', trigger: 'change' }] : [] },
  { type: 'input', label: '小组描述', span: 12, prop: 'desc' },
  { type: 'input', label: '负责人', span: 12, prop: 'owner' },
])

// 外送组关闭时，清空外送单位，避免误校验与脏值
watch(() => form.extGroup, (val) => { if (!val) form.extUnit = '' })

const reset = () => Object.assign(form, emptyForm)
const handleSave = async () => {
  await formRef.value?.validate?.()
  // TODO: 保存 api

  ElMessage.success('保存成功')
  emits('save')
}
// expose
defineExpose({  reset })
</script>

<style scoped></style>
