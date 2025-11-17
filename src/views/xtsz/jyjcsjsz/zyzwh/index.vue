<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden p-3 gap-3">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="flex items-center gap-2 bg-[#f7f8fa] py-[10px] px-3">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="专业组名称/简称/英文" clearable @change="refreshTable(true)" />
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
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

      <!-- 右侧：表单 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] rounded-md p-3 border-l-[2px] border-l-[#f2f3f5]">
        <div class="flex items-center pt-[6px] px-1 pb-3">
          <div class="flex-1 text-[#333] font-semibold">专业组详情</div>
          <div class="flex gap-2">
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="isAdding || !selectedRow || !selectedRow.id">删除</el-button>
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

// 允许父级传入筛选用的 typeId（如有需要），此处先保留
const props = defineProps({ typeId: { type: [String, Number], default: '' } })
const currentTypeId = ref(props.typeId)

// 查询与表格状态
const query = reactive({ keyword: '' })
const tableRef = ref()
const tableData = ref([])
const pager = reactive({ page: 1, pageSize: 20, total: 0 })
const selectedRow = ref(null)
const isAdding = ref(false)

// mock
const USE_MOCK = true
const MOCK_DATA = Array.from({ length: 65 }).map((_, i) => ({
  id: i + 1,
  name: i % 2 === 0 ? '生化' : '免疫',
  abbr: i % 2 === 0 ? 'SH' : 'MY',
  enName: i % 2 === 0 ? 'BIO' : 'IMM',
  enabled: i % 3 !== 0,
}))

// 表单
const formRef = ref()
const emptyForm = {
  id: '',
  name: '',
  abbr: '',
  enName: '',
  description: '',
  enabled: true,
}
const form = reactive({ ...emptyForm })

const formConfig = computed(() => [
  { type: 'input', label: '专业组名称', span: 12, prop: 'name', rules: [{ required: true, message: '请输入', trigger: 'blur' }], attrs: { placeholder: '请输入内容' } },
  { type: 'input', label: '英文名称', span: 12, prop: 'enName', attrs: { placeholder: '请输入内容' } },
  { type: 'input', label: '简称', span: 12, prop: 'abbr', attrs: { placeholder: '请输入内容' } },
  { type: 'input', label: '说明', span: 12, prop: 'description', attrs: { placeholder: '请输入内容' } },
  { type: 'switch', label: '启用', span: 12, prop: 'enabled' },
])

// 列配置
const columns = [
  { prop: 'name', label: '专业组名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'abbr', label: '简称', minWidth: 100, showOverflowTooltip: true },
  { prop: 'enName', label: '英文名称', minWidth: 120, showOverflowTooltip: true },
  { prop: 'enabled', label: '是否启用', width: 110 },
]

// 数据源
const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || '').toLowerCase()
  if (USE_MOCK) {
    const filtered = MOCK_DATA.filter((r) => !keyword || r.name.toLowerCase().includes(keyword) || String(r.abbr).toLowerCase().includes(keyword) || String(r.enName).toLowerCase().includes(keyword))
    const start = ((params?.pageIndex || params?.pageNum || params?.currentPage || 1) - 1) * (params?.pageSize || 20)
    const end = start + (params?.pageSize || 20)
    const records = filtered.slice(start, end)
    tableData.value = records
    pager.total = filtered.length
    pager.page = params?.currentPage || params?.pageIndex || 1
    pager.pageSize = params?.pageSize || 20
    return { code: 200, data: { records, total: filtered.length } }
  }
  // TODO: 接口对接
  return { code: 200, data: { records: [], total: 0 } }
}

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, typeId: currentTypeId.value }, reset)
}

const onRowClick = async (row) => {
  try {
    selectedRow.value = row
    isAdding.value = false
    // TODO: detail 接口
    Object.assign(form, row)
  } catch (e) {
    Object.assign(form, row)
  }
}

const handleAdd = () => {
  Object.assign(form, emptyForm)
  selectedRow.value = null
  isAdding.value = true
}

const handleResetForm = () => {
  formRef.value?.resetFields?.()
  Object.assign(form, emptyForm)
}

const handleSave = async () => {
  try {
    await formRef.value?.validate?.()
    // TODO: save 接口
    ElMessage.success('保存成功（Mock）')
    refreshTable()
  } catch (e) {}
}

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return
  try {
    await ElMessageBox.confirm('确认删除当前专业组？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    // TODO: del 接口
    ElMessage.success('删除成功（Mock）')
    refreshTable(true)
    selectedRow.value = null
    handleAdd()
  } catch (e) {}
}

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return
  try {
    // TODO: changeStatus 接口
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

<style scoped>
</style>

