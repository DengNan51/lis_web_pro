<template>
  <el-dialog v-model="visible" title="样本存入" width="400px" destroy-on-close @close="handleClose">
    <div class="bg-[#8B8B00] p-4 rounded">
      <el-radio-group v-model="storeMode" class="mb-4">
        <el-radio value="auto">自动跟随</el-radio>
        <el-radio value="manual">选中位置开始</el-radio>
      </el-radio-group>
      <el-input v-model="storeBarcode" placeholder="扫描条码自动回车存入" clearable @keyup.enter="handleStoreConfirm" />
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch ,nextTick} from 'vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

// 弹框显示状态
const visible = ref(false)

// 存入模式
const storeMode = ref('auto')
// 条码
const storeBarcode = ref('')

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    storeBarcode.value = ''
  }
}, { immediate: true })

// 监听 visible 变化，同步到父组件
watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 确认存入
const handleStoreConfirm = () => {
  console.log('样本存入', { mode: storeMode.value, barcode: storeBarcode.value })
  emit('confirm', { mode: storeMode.value, barcode: storeBarcode.value })
  // TODO: 实现存入逻辑
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>