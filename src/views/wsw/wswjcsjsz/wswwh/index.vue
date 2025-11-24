<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="mr-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="微生物名称/简称/代码" clearable @change="refreshTable(true)" />
            <span>药敏组</span>
            <el-select v-model="query.drugGroup" placeholder="请选择药敏组" clearable @change="refreshTable(true)" class="w-[200px]">
              <el-option v-for="item in drugGroupOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
            <el-button plain @click="resetQuery">重置</el-button>
          </div>
        </div>
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="微生物名称/简称/代码" clearable @change="refreshTable(true)" />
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
          >
            <template #enabled="{ row }">
              <el-tag :type="row.enabled ? 'success' : 'danger'" size="small">{{ row.enabled ? '启用' : '停用' }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：详情表单 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-3 border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex items-center pt-[6px] px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">微生物详情</div>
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
import CustomForm from '@/components/CustomForm/index.vue'

// 可由父级传入当前树 id
const props = defineProps({ typeId: { type: [String, Number], default: '' } })
const currentTypeId = ref(props.typeId)

const query = reactive({ keyword: '' })
const tableRef = ref()
const tableData = ref([])
const pager = reactive({ page: 1, pageSize: 20, total: 0 })
const selectedRow = ref(null)
const isAdding = ref(false)

// 选项（示例）
const gramOptions = [
  { label: '阳性', value: '阳性' },
  { label: '阴性', value: '阴性' },
]
const drugGroupOptions = [
  { label: '常规', value: '常规' },
  { label: '超菌', value: '超菌' },
]

// mock 数据
const USE_MOCK = true
const MOCK_DATA = Array.from({ length: 58 }).map((_, i) => ({
  id: i + 1,
  name: `微生物${i + 1}`,
  abbr: `WSW${i + 1}`,
  enName: `Microbe-${i + 1}`,
  quickCode: `Q${String(i + 1).padStart(3, '0')}`,
  drugGroup: i % 2 ? '常规' : '超菌',
  userCode: `U${1000 + i}`,
  enabled: i % 3 !== 0,
  orderNo: i + 1,
}))

const formRef = ref()
const emptyForm = {
  id: '',
  name: '',
  abbr: '',
  enName: '',
  quickCode: '',
  drugGroup: '',
  genus: '',
  gramType: '',
  instrumentCode: '',
  whonetCode: '',
  standardCode: '',
  vendorCode: '',
  userCode: '',
  auxCode1: '',
  auxCode2: '',
  orderNo: '',
  remark: '',
  enabled: true,
}
const form = reactive({ ...emptyForm })

// 表单配置
const formConfig = computed(() => [
  { type: 'input', label: '微生物名称', span: 12, prop: 'name', rules: [{ required: true, message: '请输入', trigger: 'blur' }] },
  { type: 'input', label: '微生物简称', span: 12, prop: 'abbr' },
  { type: 'input', label: '英文名称', span: 12, prop: 'enName' },
  { type: 'input', label: '快捷码', span: 12, prop: 'quickCode' },
  { type: 'select', label: '药敏组', span: 12, prop: 'drugGroup', options: drugGroupOptions },
  { type: 'input', label: '菌属', span: 12, prop: 'genus' },
  { type: 'select', label: '革兰染色类型', span: 12, prop: 'gramType', options: gramOptions },
  { type: 'input', label: '仪器码(东)', span: 12, prop: 'instrumentCode' },
  { type: 'input', label: 'Whonet代码', span: 12, prop: 'whonetCode' },
  { type: 'input', label: '标准代码', span: 12, prop: 'standardCode' },
  { type: 'input', label: '厂商代码', span: 12, prop: 'vendorCode' },
  { type: 'input', label: '显示顺序', span: 12, prop: 'orderNo' },
  { type: 'input', label: '用户编码', span: 12, prop: 'userCode' },
  { type: 'input', label: '辅码代码1', span: 12, prop: 'auxCode1' },
  { type: 'input', label: '辅码代码2', span: 12, prop: 'auxCode2' },
  { type: 'input', label: '备注', span: 24, prop: 'remark' },
  { type: 'switch', label: '启用', span: 12, prop: 'enabled' },
])

// 表格列
const columns = [
  { prop: 'name', label: '微生物名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'abbr', label: '简称', minWidth: 90, showOverflowTooltip: true },
  { prop: 'enName', label: '英文名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'quickCode', label: '快捷码', width: 100 },
  { prop: 'drugGroup', label: '药敏组', width: 100 },
  { prop: 'userCode', label: '用户编码', minWidth: 110 },
  { prop: 'orderNo', label: '显示顺序', width: 100 },
  { prop: 'enabled', label: '是否启用', width: 100 },
]

// 数据源（ShowTable）
const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || '').toLowerCase()
  if (USE_MOCK) {
    const filtered = MOCK_DATA.filter((r) => {
      const text = `${r.name}|${r.abbr}|${r.enName}|${r.quickCode}|${r.userCode}`.toLowerCase()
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
  // 如需对接接口，在此返回真实请求结果
  return { code: 200, data: { records: [], total: 0 } }
}

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, drugGroup: query.drugGroup }, reset)
}

const resetQuery = () => {
  query.keyword = ""
  query.drugGroup = ""
  refreshTable(true)
}

const onRowClick = async (row) => {
  selectedRow.value = row
  isAdding.value = false
  // mock：直接填充 row；对接接口时可请求详情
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
    // mock：提示成功；实际可提交到后端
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

// 允许父级更新树 id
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

