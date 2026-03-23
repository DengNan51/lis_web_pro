<template>
  <el-dialog v-model="visible" title="操作记录" width="70vw" destroy-on-close @close="handleClose" :close-on-click-modal="false">
    <!-- 查询条件 -->
    <div class="flex items-center gap-3 mb-4 flex-wrap">
      <div class="flex items-center gap-1">
        <span class="text-sm">操作时间</span>
        <el-date-picker
          v-model="queryForm.operationTime"
          type="date"
          placeholder="选择日期"
          value-format="YYYY-MM-DD"
          class="w-[130px]"
        />
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">操作类型</span>
        <el-select v-model="queryForm.operationType" placeholder="请选择" clearable class="w-[100px]">
          <el-option v-for="(item,index) in fixedDicts.TubuStorageOperationTypeEnum" :key="index" :value="item.value" :label="item.name"/>
        </el-select>
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">条码号</span>
        <el-input v-model="queryForm.barCode" placeholder="请输入" clearable class="w-[120px]" @keyup.enter="handleSearch" />
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">操作人</span>
        <el-input v-model="queryForm.operator" placeholder="请输入" clearable class="w-[100px]" @keyup.enter="handleSearch" />
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">冰箱</span>
        <el-select v-model="queryForm.fridgeId" placeholder="请选择" clearable class="w-[120px]">
          <el-option v-for="item in fridgeList" :key="item.id" :label="item.tname" :value="item.id" />
        </el-select>
      </div>
      <div class="flex items-center gap-1">
        <span class="text-sm">试管架</span>
        <el-select v-model="queryForm.tubeRackId" placeholder="请选择" clearable class="w-[120px]">
          <el-option v-for="item in rackList" :key="item.id" :label="item.tname" :value="item.id" />
        </el-select>
      </div>
      <el-button type="primary" @click="handleSearch">查询</el-button>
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
import { ccgl_logPage, bxwh_getTableList, ccgl_getLbTableList,ccgl_getTubeRackList } from "@/api/server/ccgl/ccgl.js"
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "TubuStorageOperationTypeEnum" //操作类型下拉框
]);
const props = defineProps({
  modelValue: {
    type: Boolean,
    default: false
  },
  // 初始条码号（从父组件传入，用于预填查询条件）
  initBarCode: {
    type: String,
    default: ''
  },
  // 冰箱ID（从父组件传入）
  // fridgeId: {
  //   type: Number,
  //   default: null
  // },
  // 试管架ID（从父组件传入）
  // tubeRackId: {
  //   type: Number,
  //   default: null
  // }
})

const emit = defineEmits(['update:modelValue'])

// 弹框显示状态
const visible = ref(false)

// 表格引用
const tableRef = ref()

// 冰箱列表（用于下拉选择）
const fridgeList = ref([])
// 试管架列表（用于下拉选择）
const rackList = ref([])

// 查询表单（字段对应接口入参）
const queryForm = reactive({
  operationTime: '', // 操作时间
  operationType: '', // 操作类型
  barCode: '', // 条码号
  operator: '', // 操作人
  fridgeId: null, // 冰箱ID
  tubeRackId: null // 试管架ID
})

// 表格列配置（字段对应接口返回）
const columns = [
  { prop: 'operationTypeName', label: '操作类型', width: 80 },
  { prop: 'barCode', label: '条码号', minWidth: 120 },
  { prop: 'fridgeName', label: '冰箱', minWidth: 100 },
  { prop: 'tubeRackName', label: '试管架', minWidth: 100 },
  { prop: 'operator', label: '操作人', width: 80 },
  { prop: 'operationTime', label: '操作时间', minWidth: 150 },
  { prop: 'ipAddress', label: 'IP', width: 120 }
]

// 加载冰箱列表
const loadFridgeList = async () => {
  try {
    const res = await bxwh_getTableList({ pageNum: 1, pageSize: 100, offset: 0, keyword: '' })
    if (res.code === 200) {
      fridgeList.value = res.data?.records || []
    }
  } catch (error) {
    console.error('加载冰箱列表失败:', error)
  }
}

// 加载试管架列表
const loadRackList = async () => {
  try {
    const res = await ccgl_getTubeRackList({ 
      pageNum: 1, 
      pageSize: 100, 
      offset: 0, 
      keyword: '',
      // fridgeId: queryForm.fridgeId || undefined
    })
    if (res.code === 200) {
      rackList.value = res.data?.records || []
    }
  } catch (error) {
    console.error('加载试管架列表失败:', error)
  }
}

// 获取列表API（调用ccgl_logPage接口）
const getListApi = async (params) => {
  try {
    const res = await ccgl_logPage({
      pageNum: params?.pageNum || params?.currentPage || 1,
      pageSize: params?.pageSize || 20,
      operationTime: queryForm.operationTime || undefined,
      operationType: queryForm.operationType || undefined,
      barCode: queryForm.barCode || undefined,
      operator: queryForm.operator || undefined,
      fridgeId: queryForm.fridgeId || undefined,
      tubeRackId: queryForm.tubeRackId || undefined
    })
    if (res.code === 200) {
      return {
        code: 200,
        data: {
          records: res.data?.records || [],
          total: res.data?.total || 0
        }
      }
    }
    return { code: 200, data: { records: [], total: 0 } }
  } catch (error) {
    console.error('查询操作记录失败:', error)
    return { code: 200, data: { records: [], total: 0 } }
  }
}

// 查询按钮点击
const handleSearch = () => {
  tableRef.value?.getList({}, true)
}

// 监听冰箱选择变化，重新加载试管架列表
watch(() => queryForm.fridgeId, () => {
  queryForm.tubeRackId = null
  loadRackList()
})

// 监听 modelValue 变化
watch(() => props.modelValue, (val) => {
  visible.value = val
  if (val) {
    // 初始化查询条件
    queryForm.operationTime = ''
    queryForm.operationType = ''
    queryForm.barCode = props.initBarCode || '' // 使用传入的条码号
    queryForm.operator = ''
    queryForm.fridgeId = props.fridgeId || null
    queryForm.tubeRackId = props.tubeRackId || null
    // 加载下拉列表数据
    loadFridgeList()
    loadRackList()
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