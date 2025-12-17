<template>
  <el-dialog v-model="visible" title="再存入" width="600px" destroy-on-close @close="handleClose">
    <div class="p-4 rounded flex gap-2">
      <el-input v-model="barcode" placeholder="扫描条码" clearable class="flex-1" @keyup.enter="handleConfirm" />
      <el-button type="primary" @click="handleConfirm">确认存入</el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ccgl_sampleReSave } from "@/api/server/ccgl/ccgl.js"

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

// 条码号
const barcode = ref('')

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    barcode.value = ''
  }
}, { immediate: true })

// 监听 visible 变化，同步到父组件
watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 确认再存入（调用ccgl_sampleReSave接口）
const handleConfirm = async () => {
  if (!barcode.value) {
    ElMessage.warning('请输入条码号')
    return
  }
  if (!props.tubeRackId) {
    ElMessage.warning('请先选择试管架')
    return
  }
  try {
    const res = await ccgl_sampleReSave({
      barCode: barcode.value, // 条码号
      tubeRackId: props.tubeRackId // 试管架ID
    })
    if (res.code === 0) {
      ElMessage.success('再存入成功')
      emit('confirm', { barCode: barcode.value, tubeRackId: props.tubeRackId })
      barcode.value = '' // 清空条码，方便继续扫描
    } else {
      ElMessage.error(res.message || '再存入失败')
    }
  } catch (error) {
    console.error('再存入失败:', error)
    ElMessage.error('再存入失败')
  }
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>