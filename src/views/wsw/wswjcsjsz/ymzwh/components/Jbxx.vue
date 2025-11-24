<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center justify-end pb-2">
      <el-button type="primary" @click="onSave">保存</el-button>
    </div>
    <div class="flex-1 min-h-0 overflow-auto">
      <CustomForm :form-config="formConfig" :form-data="form" :form-attrs="{ labelWidth: 100, gutter: 12 }" ref="formRef" />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import CustomForm from '@/components/CustomForm/index.vue'

const props = defineProps({ leftTableItem: { type: Object, default: () => ({}) } })
const emit = defineEmits(['save'])

const formRef = ref()
const emptyForm = {
  id: '',
  name: '',
  code: '',
  abbr: '',
  quickCode: '',
  orderNo: '',
  remark: '',
  enabled: true,
}
const form = reactive({ ...emptyForm })

const formConfig = computed(() => [
  { type: 'input', label: '药敏组名称', span: 12, prop: 'name', rules: [{ required: true, message: '请输入', trigger: 'blur' }] },
  { type: 'input', label: '药敏组编码', span: 12, prop: 'code' },
  { type: 'input', label: '简称', span: 12, prop: 'abbr' },
  { type: 'input', label: '快捷码', span: 12, prop: 'quickCode' },
  { type: 'input', label: '显示顺序', span: 12, prop: 'orderNo' },
  { type: 'input', label: '备注', span: 12, prop: 'remark' },
  { type: 'switch', label: '启用', span: 12, prop: 'enabled' },
])

watch(
  () => props.leftTableItem,
  (val) => {
    Object.assign(form, emptyForm, val || {})
  },
  { immediate: true, deep: true }
)

const getData = () => JSON.parse(JSON.stringify(form))
const onSave = async () => {
  // validate + mock save
  try {
    await formRef.value?.validate?.()
    ElMessage.success('保存成功（Mock）')
    emit('save')
  } catch (e) {}
}

defineExpose({ getData })
</script>

<style scoped></style>

