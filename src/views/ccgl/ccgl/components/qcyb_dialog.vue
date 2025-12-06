<template>
  <el-dialog v-model="visible" title="取出样本" width="350px" destroy-on-close @close="handleClose">
    <div class="bg-[#8B8B00] p-4 rounded flex gap-2">
      <el-input v-model="barcode" placeholder="扫描条码" clearable class="flex-1" @keyup.enter="handleConfirm" />
      <el-button type="primary" @click="handleConfirm">确认取出</el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

// 弹框显示状态
const visible = ref(false)

// 条码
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

// 确认取出
const handleConfirm = () => {
  console.log('取出样本', { barcode: barcode.value })
  emit('confirm', { barcode: barcode.value })
  // TODO: 实现取出逻辑
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>