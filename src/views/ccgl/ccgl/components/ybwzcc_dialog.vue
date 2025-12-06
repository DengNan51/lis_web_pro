<template>
  <el-dialog v-model="visible" title="样本位置查询" width="600px" destroy-on-close @close="handleClose">
    <div class="mb-4">
      <el-input v-model="queryForm.barcode" placeholder="条码号" clearable class="w-full" @keyup.enter="handleSearch" />
    </div>
    <ShowTable
      ref="tableRef"
      :columns="columns"
      :highlight-current-row="true"
      :pagination-is-show="false"
      :get-list-api="getListApi"
    />
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch,nextTick } from 'vue'
import ShowTable from '@/components/showTable/index.vue'

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

// 弹框显示状态
const visible = ref(false)

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    queryForm.barcode = ''
     // 弹框打开后加载数据
    nextTick(() => {
      tableRef.value?.getList({}, true)
    })
  }
}, { immediate: true })

// 监听 visible 变化，同步到父组件
watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 表格引用
const tableRef = ref()

// 查询表单
const queryForm = reactive({
  barcode: ''
})

// 表格列配置
const columns = [
  { prop: 'tmbh', label: '条码号', minWidth: 100 },
  { prop: 'bx', label: '冰箱', minWidth: 80 },
  { prop: 'ccj', label: '存储架', minWidth: 80 },
  { prop: 'crsj', label: '存入时间', minWidth: 120 },
  { prop: 'cczt', label: '存储状态', width: 80 }
]

// 获取列表API
const getListApi = async (params) => {
  console.log('调接口了');
  // TODO: 替换为真实接口
  return { code: 200, data: { records: [], total: 0 } }
}

// 查询
const handleSearch = () => {
  tableRef.value?.getList({ barcode: queryForm.barcode }, true)
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>