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

const emits = defineEmits(['success'])

const visible = ref(false)
const formRef = ref(null)

const deviceOptions = [
  { label: '罗氏cobas', value: 'cobas' },
  { label: '迈瑞BS', value: 'bs' },
]

const emptyForm = { device: '', channel: '' }
const form = reactive({ ...emptyForm })

const formConfig = computed(() => [
  { type: 'select', label: '选择仪器', span: 24, prop: 'device', options: deviceOptions, rules: [{ required: true, message: '请选择', trigger: 'change' }] },
  { type: 'input', label: '仪器通道号', span: 24, prop: 'channel', attrs: { placeholder: '请输入' } },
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

