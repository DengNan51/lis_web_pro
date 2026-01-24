<template>
  <el-dialog v-model="visible" title="销毁样本" width="600px" destroy-on-close @close="handleClose" :close-on-click-modal="false">
    <div class="p-4 rounded flex gap-2">
      <el-input v-model="barCode" placeholder="扫描条码" clearable @keyup.enter="handleConfirm">
        <!-- <template #append> -->
        <!-- </template> -->
      </el-input>
          <el-button type="primary" @click="handleConfirm">确认销毁</el-button>

    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { ccgl_sampleDisposal } from "@/api/server/ccgl/ccgl.js"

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

// 确认销毁（调用ccgl_sampleDisposal接口）
const handleConfirm = async () => {
  if (!barCode.value) {
    ElMessage.warning('请输入条码号')
    return
  }
  try {
    const res = await ccgl_sampleDisposal({
      barCode: barCode.value
    })
    if (res.code === 200) {
      ElMessage.success('销毁成功')
      emit('confirm', { barCode: barCode.value })
      barCode.value = '' // 清空条码，方便继续扫描
    } else {
      ElMessage.error(res.message || '销毁失败')
    }
  } catch (error) {
    console.error('样本销毁失败:', error)
    // ElMessage.error('销毁失败')
  }
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>