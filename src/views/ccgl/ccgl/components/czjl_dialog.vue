<template>
  <el-dialog v-model="visible" title="操作记录" width="70vw" destroy-on-close @close="handleClose">
    <!-- 查询条件 -->
    <div class="flex items-center gap-3 mb-4 flex-wrap">
      <div class="flex items-center gap-1">
        <span class="text-sm">操作时间</span>
        <el-date-picker
          v-model="queryForm.czrq"
          type="date"
          placeholder="选择日期"
          value-format="YYYY-MM-DD"
          class="w-[130px]"
        />
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">操作类型</span>
        <el-select v-model="queryForm.czlx" placeholder="请选择" clearable class="w-[100px]">
          <el-option label="新增" value="新增" />
          <el-option label="存入" value="存入" />
          <el-option label="取出" value="取出" />
          <el-option label="销毁" value="销毁" />
        </el-select>
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">条码号</span>
        <el-input v-model="queryForm.tmbh" placeholder="请输入" clearable class="w-[120px]" />
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">操作人</span>
        <el-input v-model="queryForm.czr" placeholder="请输入" clearable class="w-[100px]" />
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">冰箱</span>
        <el-select v-model="queryForm.bx" placeholder="请选择" clearable class="w-[100px]">
          <el-option label="生化冰箱1" value="生化冰箱1" />
        </el-select>
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">试管架</span>
        <el-select v-model="queryForm.sgj" placeholder="请选择" clearable class="w-[100px]">
          <el-option label="生化试管架1" value="生化试管架1" />
          <el-option label="生化试管架2" value="生化试管架2" />
        </el-select>
      </div>
    </div>

    <!-- 表格 -->
    <div class="h-[400px]">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :highlight-current-row="true"
        :pagination-is-show="true"
        :get-list-api="getListApi"
      />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <el-button type="primary" @click="handleClose">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch, nextTick } from 'vue'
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

// 表格引用
const tableRef = ref()

// 查询表单
const queryForm = reactive({
  czrq: '',
  czlx: '',
  tmbh: '',
  czr: '',
  bx: '',
  sgj: ''
})

// 表格列配置
const columns = [
  { prop: 'czlx', label: '操作类型', width: 80 },
  { prop: 'tmbh', label: '条码号', minWidth: 100 },
  { prop: 'bx', label: '冰箱', minWidth: 80 },
  { prop: 'sgj', label: '试管架', minWidth: 100 },
  { prop: 'czr', label: '操作人', width: 80 },
  { prop: 'tmh', label: '条码号', minWidth: 100 },
  { prop: 'czsj', label: '操作时间', minWidth: 140 },
  { prop: 'ip', label: 'IP', width: 110 }
]

// 获取列表API
const getListApi = async (params) => {
    console.log(111);
    
  // TODO: 替换为真实接口
  const mockData = [
    { xh: 1, czlx: '存入', tmbh: 'HLW123456', bx: '生化冰箱1', sgj: '生化试管架1', czr: '张扬珂', tmh: 'MZ434232423', czsj: '2025-01-01 10:30:00', ip: '12.12.44.45' },
    { xh: 2, czlx: '取出', tmbh: 'HLW123456', bx: '生化冰箱1', sgj: '生化试管架1', czr: '张三丰', tmh: '', czsj: '2025-01-01 10:30:00', ip: '12.12.44.45' },
    { xh: 3, czlx: '销毁', tmbh: 'HLW123456', bx: '', sgj: '', czr: '张扬珂', tmh: '', czsj: '2025-01-01 10:30:00', ip: '12.12.44.45' },
    { xh: 4, czlx: '', tmbh: '', bx: '', sgj: '', czr: '张扬珂', tmh: '', czsj: '2025-01-01 10:30:00', ip: '12.12.44.45' },
    { xh: 5, czlx: '', tmbh: '', bx: '', sgj: '', czr: '张三丰', tmh: '', czsj: '2025-01-01 10:30:00', ip: '12.12.44.45' },
    { xh: 6, czlx: '', tmbh: '', bx: '', sgj: '', czr: '张三丰', tmh: '', czsj: '2025-01-01 10:30:00', ip: '12.12.44.45' },
    { xh: 7, czlx: '', tmbh: '', bx: '', sgj: '', czr: '张三丰', tmh: '', czsj: '2025-01-01 10:30:00', ip: '12.12.44.45' },
    { xh: 8, czlx: '', tmbh: '', bx: '', sgj: '', czr: '', tmh: '', czsj: '2025-01-01 10:30:00', ip: '' },
    { xh: 9, czlx: '', tmbh: '', bx: '', sgj: '', czr: '', tmh: '', czsj: '2025-01-01 10:30:00', ip: '' }
  ]
  return { code: 200, data: { records: mockData, total: mockData.length } }
}

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    // 重置查询条件
    queryForm.czrq = ''
    queryForm.czlx = ''
    queryForm.tmbh = ''
    queryForm.czr = ''
    queryForm.bx = ''
    queryForm.sgj = ''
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

// 关闭弹框
const handleClose = () => {
  visible.value = false
}
</script>

<style scoped lang="scss">
</style>