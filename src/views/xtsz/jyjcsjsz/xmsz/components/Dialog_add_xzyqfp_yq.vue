<template>
  <el-dialog v-model="visible" width="520px" :close-on-click-modal="false" title="分配仪器">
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
import { xmsz_fpyq_save } from '@/api/server/xtsz/jyjcsjsz/jyjcsjsz'
const emits = defineEmits(['success'])

const visible = ref(false)
const formRef = ref(null)

const deviceOptions = [
  { label: '罗氏cobas', value: 1 },
  { label: '迈瑞BS', value: 2 },
]
const groupOptions = [
  { label: '化学发光', value: 1 },
  { label: '生化', value: 2 },
  { label: '免疫', value: 3 },
]

const emptyForm = { id: null, itemId: null, groupId: null, instrumentId: null, instrumentChannel: '' }
const form = reactive({ ...emptyForm })

const formConfig = computed(() => [
  { type: 'select', label: '工作小组', span: 24, prop: 'groupId', options: groupOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'select', label: '选择仪器', span: 24, prop: 'instrumentId', options: deviceOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'input', label: '仪器通道号', span: 24, prop: 'instrumentChannel', attrs: { placeholder: '请输入' } },
])

const open = (payload = {}) => {
  Object.assign(form, emptyForm)
  form.itemId = payload?.itemId ?? null
  form.groupId = payload?.groupId ?? null
  visible.value = true
}

const handleSave = async () => {
  await formRef.value?.validate?.()
  const payload = {
    id: form.id,
    itemId: form.itemId,
    groupId: form.groupId,
    instrumentId: form.instrumentId,
    instrumentChannel: form.instrumentChannel,
  }
  const res = await xmsz_fpyq_save(payload)
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success('保存成功')
    visible.value = false
    emits('success')
  }
}

defineExpose({ open })
</script>

<style scoped></style>

