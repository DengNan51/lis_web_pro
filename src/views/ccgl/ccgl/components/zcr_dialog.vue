<template>
  <el-dialog v-model="visible" title="再存入" width="600px" destroy-on-close @close="handleClose" :close-on-click-modal="false">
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
  },
  // 当前选中的位置下标（rackIndex）
  selectedRackIndex: {
    type: Number,
    default: 0
  },
  // 右侧表格数据（用于获取第一条未使用的位置）
  detailList: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['update:modelValue', 'confirm', 'selectPosition'])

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
    // 计算selectedRackIndex
    let rackIndex = 0
    if (props.selectedRackIndex > 0) {
      // 有选中位置，使用选中的位置
      rackIndex = props.selectedRackIndex
    } else {
      // 没有选中位置，找第一条未使用的位置（status === 1 表示未使用）
      const firstEmpty = props.detailList.find(item => item.status === 1)
      rackIndex = firstEmpty ? firstEmpty.rackIndex : 0
      // 通知父组件更新选中状态
      if (rackIndex > 0) {
        emit('selectPosition', rackIndex)
      }
    }

    const res = await ccgl_sampleReSave({
      barCode: barcode.value, // 条码号
      tubeRackId: props.tubeRackId, // 试管架ID
      selectedRackIndex: rackIndex // 被选中的位置下标
    })
    if (res.code === 200) {
      ElMessage.success('再存入成功')
      emit('confirm', { barCode: barcode.value, tubeRackId: props.tubeRackId, selectedRackIndex: rackIndex })
      visible.value = false // 关闭弹框
    } else {
      ElMessage.error(res.message || '再存入失败')
    }
  } catch (error) {
    console.error('再存入失败:', error)
    // ElMessage.error('再存入失败')
  }
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>