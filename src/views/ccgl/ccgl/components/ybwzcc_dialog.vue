<template>
  <el-dialog v-model="visible" title="样本位置查询" width="800px" destroy-on-close @close="handleClose" :close-on-click-modal="false">
    <div class="mb-4">
      <el-input v-model="queryForm.barCode" placeholder="请输入条码号" clearable class="w-full" @keyup.enter="handleSearch">
        <template #append>
          <el-button @click="handleSearch">查询</el-button>
        </template>
      </el-input>
    </div>
    <!-- 查询结果表格 -->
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
import { ref, reactive, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'
import { ccgl_sampleLocation } from "@/api/server/ccgl/ccgl.js"

const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:modelValue'])

// 弹框显示状态
const visible = ref(false)
// 表格引用
const tableRef = ref()
// 查询结果数据（用于存储接口返回的数据）
const tableData = ref([])

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    // 弹框打开时重置
    queryForm.barCode = ''
    tableData.value = []
    nextTick(() => {
      tableRef.value?.getList({}, true)
    })
  }
}, { immediate: true })

// 监听 visible 变化，同步到父组件
watch(visible, (val) => {
  emit('update:modelValue', val)
})

// 查询表单
const queryForm = reactive({
  barCode: '' // 条码号
})

// 表格列配置（字段来自ccgl_sampleLocation接口返回）
const columns = [
  { prop: 'barCode', label: '条码号', minWidth: 100 },
  { prop: 'fridgeName', label: '冰箱', minWidth: 80 },
  { prop: 'tubeRackName', label: '试管架', minWidth: 80 },
  { prop: 'rackIndex', label: '位置编号', width: 80 },
  { prop: 'statusName', label: '存储状态', width: 80 },
  { prop: 'createTime', label: '存入时间', minWidth: 120 }
]

// 获取列表API（返回存储的数据）
const getListApi = async () => {
  return { code: 200, data: { records: tableData.value, total: tableData.value.length } }
}

// 查询（调用ccgl_sampleLocation接口）
const handleSearch = async () => {
  if (!queryForm.barCode) {
    ElMessage.warning('请输入条码号')
    return
  }
  try {
    const res = await ccgl_sampleLocation({
      barCode: queryForm.barCode
    })
    if (res.code === 200 && res.data) {
      // 接口返回对象，塞到数组第一条
      tableData.value = [res.data]
    } else {
      tableData.value = []
      ElMessage.warning(res.message || '未查询到样本位置信息')
    }
    // 刷新表格
    tableRef.value?.getList({}, true)
  } catch (error) {
    console.error('查询样本位置失败:', error)
    // ElMessage.error('查询失败')
    tableData.value = []
    tableRef.value?.getList({}, true)
  }
}

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>