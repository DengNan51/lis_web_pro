<template>
  <el-dialog v-model="visible" title="样本存入" width="600px" destroy-on-close @close="handleClose">
    <div class="p-4 rounded">
      <el-radio-group v-model="saveType" class="mb-4">
        <el-radio :value="1">自动跟随</el-radio>
        <el-radio :value="2">选中位置开始</el-radio>
      </el-radio-group>
      <el-input v-model="barCode" placeholder="扫描条码自动回车存入" clearable @keyup.enter="handleStoreConfirm" />
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ccgl_sampleSave } from "@/api/server/ccgl/ccgl.js"

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  // 当前选中的试管架ID
  tubeRackId: {
    type: Number,
    default: null
  }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

// 弹框显示状态
const visible = ref(false)

// 存入类型（1-自动跟随；2-选中位置开始）
const saveType = ref(1)
// 条码号
const barCode = ref('')

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    barCode.value = ''
  }
}, { immediate: true })

// 监听 visible 变化，同步到父组件
watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 确认存入（调用ccgl_sampleSave接口）
const handleStoreConfirm = async () => {
  if (!barCode.value) {
    ElMessage.warning('请输入条码号')
    return
  }
  if (!props.tubeRackId) {
    ElMessage.warning('请先选择试管架')
    return
  }
  try {
    const res = await ccgl_sampleSave({
      barCode: barCode.value, // 条码号
      tubeRackId: props.tubeRackId, // 试管架ID
      saveType: saveType.value // 存入类型（1-自动跟随；2-选中位置开始）
    })
    if (res.code === 0) {
      ElMessage.success('存入成功')
      emit('confirm', { barCode: barCode.value, tubeRackId: props.tubeRackId, saveType: saveType.value })
      barCode.value = '' // 清空条码，方便继续扫描
    } else {
      ElMessage.error(res.message || '存入失败')
    }
  } catch (error) {
    console.error('样本存入失败:', error)
    ElMessage.error('存入失败')
  }
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>