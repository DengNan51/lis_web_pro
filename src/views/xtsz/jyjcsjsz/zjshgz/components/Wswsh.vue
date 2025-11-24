<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>

    <div class="flex-1 min-h-0 overflow-auto pr-1">
      <div class="border border-dashed border-[#e5e6eb] rounded p-3">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-attrs="{ labelWidth: 120, gutter: 12 }">
          <template #groupFlags>
            <div class="flex flex-col gap-3">
              <el-checkbox-group v-model="form.selectedFlags">
                <div class="flex items-center gap-2">
                  <el-checkbox label="micro_positive">微生物检验过程阳性</el-checkbox>
                </div>
                <div class="flex items-center gap-2">
                  <el-checkbox label="drug_resistant">抗生素药敏-耐药</el-checkbox>
                </div>
                <div class="flex items-center gap-2">
                  <el-checkbox label="drug_positive">抗生素药敏-阳性</el-checkbox>
                </div>
                <div class="flex items-center gap-3">
                  <el-checkbox label="warn_level">警示级别</el-checkbox>
                  <el-select v-model="form.warnLevel" class="w-[180px]" :disabled="!form.selectedFlags.includes('warn_level')">
                    <el-option v-for="o in warnLevelOptions" :key="o.value" :label="o.label" :value="o.value" />
                  </el-select>
                </div>
              </el-checkbox-group>
            </div>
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
  selectedFlags: [],
  warnLevel: '警告',
})

const warnLevelOptions = [
  { label: '警告', value: '警告' },
  { label: '严重警告', value: '严重警告' },
  { label: '危急', value: '危急' },
]

const formConfig = computed(() => [
  { type: 'slot', label: '', labelWidth: '10px', span: 24, prop: 'groupFlags' },
])

const handleSave = async () => {
  await formRef.value?.validate?.()
  ElMessage.success('保存成功（Mock）')
  emits('save')
}

defineExpose({})
</script>

<style scoped></style>

