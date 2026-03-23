<template>
  <el-dialog v-model="visible" title="取出样本" width="600px" destroy-on-close @close="handleClose" :close-on-click-modal="false">
    <div class="p-4 rounded flex gap-2">
      <el-input v-model="barcode" placeholder="扫描条码" clearable class="flex-1" @keyup.enter="handleConfirm" />
      <el-button type="primary" @click="handleConfirm">确认取出</el-button>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ccgl_takeOutSample } from "@/api/server/ccgl/ccgl.js"

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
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

// 确认取出（调用ccgl_takeOutSample接口）
const handleConfirm = async () => {
  if (!barcode.value) {
    ElMessage.warning('请输入条码号')
    return
  }
  try {
    const res = await ccgl_takeOutSample({
      barCode: barcode.value // 条码号
    })
    if (res.code === 200) {
      ElMessage.success('取出成功')
      emit('confirm', { barCode: barcode.value })
      barcode.value = '' // 清空条码，方便继续扫描
    } else {
      ElMessage.error(res.message || '取出失败')
    }
  } catch (error) {
    console.error('取出样本失败:', error)
    // ElMessage.error('取出失败')
  }
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>