<template>
  <el-dialog v-model="visible" width="520px" :close-on-click-modal="false" title="分配小组">
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="120px" />
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import CustomForm from '@/components/CustomForm/index.vue'

const emits = defineEmits(['success'])

const visible = ref(false)
const formRef = ref(null)

const groupOptions = [
  { label: '化学发光', value: 'chemilum' },
  { label: '生化', value: 'bio' },
  { label: '免疫', value: 'immun' },
]
const yesNoOptions = [ { label: '是', value: true }, { label: '否', value: false } ]

const emptyForm = { group: '', isDefault: false, defaultValue: '' }
const form = reactive({ ...emptyForm })

const formConfig = computed(() => [
  { type: 'select', label: '选择小组', span: 24, prop: 'group', options: groupOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'select', label: '是否缺省', span: 24, prop: 'isDefault', options: yesNoOptions },
  { type: 'input', label: '缺省值', span: 24, prop: 'defaultValue', attrs: { placeholder: '请输入' } },
])

const open = (payload = {}) => {
  Object.assign(form, emptyForm, payload)
  visible.value = true
}

const handleSave = async () => {
  await formRef.value?.validate?.()
  // TODO: 调用保存接口
  ElMessage.success('保存成功（Mock）')
  visible.value = false
  emits('success')
}

defineExpose({ open })
</script>

<style scoped></style>

