<template>
  <el-dialog v-model="visible" title="样本存入" width="600px" destroy-on-close @close="handleClose" :close-on-click-modal="false">
    <div class="p-4 rounded">
      <div class="mb-4 pl-4 flex gap-4">
        <el-checkbox v-model="followFlag" :true-value="1" :false-value="0">自动跟随</el-checkbox>
        <el-checkbox v-model="selectedFlag" :true-value="1" :false-value="0">选中位置开始</el-checkbox>
      </div>
        <div class="p-4 rounded flex gap-2">
           <el-input v-model="barCode" placeholder="扫描条码自动回车存入" clearable @keyup.enter="handleStoreConfirm" />
           <el-button type="primary" @click="handleStoreConfirm">确认存入</el-button>
    </div>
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

// 是否勾选自动跟随 0-否；1-是
const followFlag = ref(1)
// 是否勾选 选中位置开始 0-否；1-是
const selectedFlag = ref(1)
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
    // 计算selectedRackIndex
    let rackIndex = 0
    if (selectedFlag.value === 1) {
      // 勾选了"选中位置开始"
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
    }
    
    const res = await ccgl_sampleSave({
      barCode: barCode.value, // 条码号
      tubeRackId: props.tubeRackId, // 试管架ID
      selectedRackIndex: rackIndex, // 被选中的位置下标
      followFlag: followFlag.value, // 是否勾选自动跟随 0-否；1-是
      selectedFlag: selectedFlag.value // 是否勾选 选中位置开始 0-否；1-是
    })
    if (res.code === 200) {
      ElMessage.success('存入成功')
      emit('confirm', { barCode: barCode.value, tubeRackId: props.tubeRackId, followFlag: followFlag.value, selectedFlag: selectedFlag.value, selectedRackIndex: rackIndex })
      barCode.value = '' // 清空条码，方便继续扫描
      // 弹框不关闭，可以继续扫码录入
    } else {
      ElMessage.error(res.message || '存入失败')
    }
  } catch (error) {
    console.error('样本存入失败:', error)
    // ElMessage.error('存入失败')
  }
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>