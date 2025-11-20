<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden p-3 gap-3">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="flex items-center gap-2 bg-[#f7f8fa] py-[10px] px-3">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="培养基名称/简称/代码" clearable @change="refreshTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable
            ref="tableRef"
            class="flex-1"
            :columns="columns"
            :highlight-current-row="true"
            :pagination-is-show="true"
            :get-list-api="getListApi"
            @handleCurrentChange="onRowClick"
          />
        </div>
      </div>

      <!-- 右侧：详情表单 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] rounded-md p-3 border-l-[2px] border-l-[#f2f3f5]">
        <div class="flex items-center pt-[6px] px-1 pb-3">
          <div class="flex-1 text-[#333] font-semibold">培养基详情</div>
          <div class="flex gap-2">
            <el-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</el-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
        </template>
        <template v-else>
          <el-empty description="请选择左侧记录" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import ShowTable from '@/components/showTable/index.vue'
import CustomForm from '@/views/xtsz/zhgl/customForm.vue'

// 父级可传入树 id
const props = defineProps({ typeId: { type: [String, Number], default: '' } })
const currentTypeId = ref(props.typeId)

const query = reactive({ keyword: '' })
const tableRef = ref()
const tableData = ref([])
const pager = reactive({ page: 1, pageSize: 20, total: 0 })
const selectedRow = ref(null)
const isAdding = ref(false)

// 选项（示例）
const cultureNatureOptions = [
  { label: '好氧', value: '好氧' },
  { label: '厌氧', value: '厌氧' },
  { label: '微需氧', value: '微需氧' },
]
const timeUnitOptions = [
  { label: '小时', value: '小时' },
  { label: '分钟', value: '分钟' },
]
const conditionOptions = [
  { label: '35°', value: '35°' },
  { label: '36°', value: '36°' },
  { label: '37°', value: '37°' },
]

// mock 数据
const USE_MOCK = true
const MOCK_DATA = Array.from({ length: 46 }).map((_, i) => ({
  id: i + 1,
  name: `培养基${i + 1}`,
  abbr: `PY${i + 1}`,
  enName: `Medium-${i + 1}`,
  quickCode: `M${String(i + 1).padStart(3, '0')}`,
  nature: cultureNatureOptions[i % cultureNatureOptions.length].value,
  condition: ['35°','36°','37°'][i % 3],
  resultTime: `${24 + (i % 3) * 12}`,
  timeUnit: '小时',
  orderNo: i + 1,
  enabled: i % 2 === 0,
}))

const formRef = ref()
const emptyForm = {
  id: '',
  name: '',
  userCode: '',
  abbr: '',
  enName: '',
  quickCode: '',
  nature: '',
  condition: '',
  resultTime: '',
  timeUnit: '小时',
  orderNo: '',
  remark: '',
  enabled: true,
}
const form = reactive({ ...emptyForm })

// 表单配置
const formConfig = computed(() => [
  { type: 'input', label: '培养基名称', span: 12, prop: 'name', rules: [{ required: true, message: '请输入', trigger: 'blur' }] },
  { type: 'input', label: '用户编码', span: 12, prop: 'userCode' },
  { type: 'input', label: '简称', span: 12, prop: 'abbr' },
  { type: 'input', label: '英文名称', span: 12, prop: 'enName' },
  { type: 'input', label: '快捷码', span: 12, prop: 'quickCode' },
  { type: 'select', label: '培养性质', span: 12, prop: 'nature', options: cultureNatureOptions },
  { type: 'select', label: '培养条件', span: 12, prop: 'condition', options: conditionOptions },
  { type: 'select', label: '结果提示时间', span: 12, prop: 'resultTime', options: [
      { label: '24', value: '24' },
      { label: '36', value: '36' },
      { label: '48', value: '48' },
    ] },
  { type: 'select', label: '结果时间单位', span: 12, prop: 'timeUnit', options: timeUnitOptions },
  { type: 'input', label: '显示顺序', span: 12, prop: 'orderNo' },
  { type: 'input', label: '备注', span: 24, prop: 'remark' },
  { type: 'switch', label: '启用', span: 12, prop: 'enabled' },
])

// 表格列
const columns = [
  { prop: 'name', label: '培养基名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'nature', label: '培养性质', width: 110 },
  { prop: 'condition', label: '培养条件', width: 110 },
  { prop: 'resultTime', label: '结果提示时间', width: 120 },
  { prop: 'abbr', label: '简称', width: 100 },
  { prop: 'enName', label: '英文名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'enabled', label: '是否启用', width: 100 },
]

// 数据源（ShowTable）
const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || '').toLowerCase()
  if (USE_MOCK) {
    const filtered = MOCK_DATA.filter((r) => {
      const text = `${r.name}|${r.abbr}|${r.enName}|${r.quickCode}`.toLowerCase()
      return !keyword || text.includes(keyword)
    })
    const start = ((params?.pageIndex || params?.pageNum || params?.currentPage || 1) - 1) * (params?.pageSize || 20)
    const end = start + (params?.pageSize || 20)
    const records = filtered.slice(start, end)
    tableData.value = records
    pager.total = filtered.length
    pager.page = params?.currentPage || params?.pageIndex || 1
    pager.pageSize = params?.pageSize || 20
    return { code: 200, data: { records, total: filtered.length } }
  }
  return { code: 200, data: { records: [], total: 0 } }
}

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, typeId: currentTypeId.value }, reset)
}

const onRowClick = async (row) => {
  selectedRow.value = row
  isAdding.value = false
  Object.assign(form, row)
}

const handleAdd = () => {
  Object.assign(form, emptyForm)
  selectedRow.value = null
  isAdding.value = true
}

const handleSave = async () => {
  try {
    await formRef.value?.validate?.()
    ElMessage.success('保存成功（Mock）')
    refreshTable()
  } catch (e) {}
}

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return
  try {
    await ElMessageBox.confirm('确认删除当前数据？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    ElMessage.success('删除成功（Mock）')
    selectedRow.value = null
    handleAdd()
    refreshTable(true)
  } catch (e) {}
}

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return
  try {
    selectedRow.value.enabled = enabled
    form.enabled = enabled
    ElMessage.success('状态已更新（Mock）')
    refreshTable()
  } catch (e) {}
}

watch(
  () => props.typeId,
  (val) => {
    currentTypeId.value = val
    refreshTable(true)
    selectedRow.value = null
    isAdding.value = false
    Object.assign(form, emptyForm)
  }
)

onMounted(() => {
  refreshTable(true)
})
</script>

<style scoped lang="scss">
/* 页面主要使用原子类控制布局，保留样式占位以便按需扩展 */
</style>

