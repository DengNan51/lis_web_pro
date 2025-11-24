<template>
  <div class="h-full w-full overflow-auto px-2">
    <div class="mb-2 text-[#666]">检验过程基本信息</div>
    <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="110px" />
  </div>
</template>

<script setup>
import { reactive, watch, computed, ref } from 'vue'
import CustomForm from '@/components/CustomForm/index.vue'

const props = defineProps({ leftTableItem: { type: Object, default: () => ({}) } })

const formRef = ref()
const form = reactive({
  name: '',
  code: '',
  displayName: '',
  prevProc: '',
  orderNo: 1,
  enabled: true,
  isPrompt: false,
})

const formConfig = computed(() => [
  { type: 'input', label: '检验过程', prop: 'name', span: 12, rules: [{ required: true, message: '请输入', trigger: 'blur' }] },
  { type: 'input', label: '编码', prop: 'code', span: 12 },
  { type: 'input', label: '显示名称', prop: 'displayName', span: 12 },
  { type: 'input', label: '上检验过程', prop: 'prevProc', span: 12 },
  { type: 'input', label: '显示顺序', prop: 'orderNo', span: 12 },
  { type: 'switch', label: '启用', prop: 'enabled', span: 6 },
  { type: 'switch', label: '是否提示', prop: 'isPrompt', span: 6 },
])

watch(
  () => props.leftTableItem,
  (v) => {
    Object.assign(form, {
      name: v?.name || '',
      code: v?.code || '',
      displayName: v?.displayName || '',
      prevProc: v?.prevProc || '',
      orderNo: v?.orderNo || 1,
      enabled: v?.enabled ?? true,
      isPrompt: v?.isPrompt ?? false,
    })
  },
  { immediate: true, deep: true }
)

const getData = async () => {
  await formRef.value?.validate?.()
  return { ...form }
}

defineExpose({ getData })
</script>

<style scoped>
</style>

