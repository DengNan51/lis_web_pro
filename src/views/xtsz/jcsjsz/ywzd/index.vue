<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden p-3 gap-3">
      <div class="w-[260px] h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="p-3 border-b border-[#f2f3f5]">
          <el-input v-model="leftQuery" placeholder="请输入名称/拼音码" clearable @change="getLeftList" />
        </div>
        <div class="flex-1 overflow-auto">
          <el-menu :default-active="String(currentTypeId)" class="w-full left-menu px-2.5" @select="onSelectLeft">
            <el-menu-item v-for="item in leftList" :key="item.id" :index="String(item.id)">{{ item.name }}</el-menu-item>
          </el-menu>
        </div>
        <div class="p-3 text-[#999] text-xs">共 {{ leftList.length }} 项数据</div>
      </div>

      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="toolbar border-b border-[#e5e6eb]">
          <div class="flex gap-2">
            <el-button type="primary" :icon="Plus" @click="handleAdd" :disabled="!currentTypeId">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[280px]" v-model="query.keyword" placeholder="请输入名称/拼音码" clearable @change="refreshTable(true)" />
          </div>
        </div>

        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #enabled="{ row }">
              <el-tag :type="row.enabled ? 'success' : 'danger'" size="small">{{ row.enabled ? '启用' : '停用' }}</el-tag>
            </template>
            <template #operation="{ row }">
              <el-button link type="primary" class="op-link" @click.stop="handleEdit(row)">编辑</el-button>
              <el-button link type="danger" class="op-link" @click.stop="handleDelete(row)">删除</el-button>
            </template>
          </ShowTable>
        </div>
      </div>
    </div>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="560px" append-to-body destroy-on-close>
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import ShowTable from '@/components/showTable/index.vue'
import CustomForm from '@/views/xtsz/zhgl/customForm.vue'

const tableRef = ref()
const formRef = ref()

const leftQuery = ref('')
const leftList = ref([])
const currentTypeId = ref('')

const query = reactive({ keyword: '' })
const selectedRow = ref(null)

const dialog = reactive({ visible: false, title: '新增' })

const emptyForm = {
  id: '',
  code: '',
  name: '',
  value: '',
  enabled: true
}
const form = reactive({ ...emptyForm })

const formConfig = computed(() => [
  { type: 'input', label: '编码', span: 24, prop: 'code', attrs: { placeholder: '自动或手工填写' } },
  { type: 'input', label: '名称', span: 24, prop: 'name', rules: [{ required: true, message: '请输入', trigger: 'blur' }], attrs: { placeholder: '请输入内容' } },
  { type: 'input', label: '值', span: 24, prop: 'value', attrs: { placeholder: '请输入内容' } },
  { type: 'switch', label: '是否启用', span: 24, prop: 'enabled' }
])

const columns = [
  { prop: 'code', label: '编码', minWidth: 120 },
  { prop: 'name', label: '名称', minWidth: 160, showOverflowTooltip: true },
  { prop: 'value', label: '值', minWidth: 120, showOverflowTooltip: true },
  { prop: 'enabled', label: '状态', width: 100 },
  { prop: 'operation', label: '操作', width: 120 }
]

const USE_MOCK = true

const mockLeft = Array.from({ length: 25 }).map((_, i) => ({ id: i + 1, name: ['年龄','军衔单位','性别','样本类型','民族','科室','就诊类型'][i % 7] + (i + 1) }))
const mockRows = Array.from({ length: 53 }).map((_, i) => ({ id: i + 1, orderNo: i + 1, code: String(1000 + i), name: `名称${i + 1}`, value: `值${i + 1}`, enabled: i % 2 === 0 }))

const getLeftList = async () => {
  if (USE_MOCK) {
    const kw = (leftQuery.value || '').toLowerCase()
    leftList.value = mockLeft.filter(r => !kw || r.name.toLowerCase().includes(kw))
    if (!currentTypeId.value && leftList.value.length) currentTypeId.value = leftList.value[0].id
    refreshTable(true)
    return
  }
}

const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || '').toLowerCase()
  const typeId = params?.typeId || currentTypeId.value
  if (USE_MOCK) {
    const filtered = mockRows.filter(r => !keyword || r.name.toLowerCase().includes(keyword) || String(r.code).includes(keyword))
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20)
    const end = start + (params?.pageSize || 20)
    const records = filtered.slice(start, end).map(r => ({ ...r, typeId }))
    return { code: 200, data: { records, total: filtered.length } }
  }
}

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, typeId: currentTypeId.value }, reset)
}

const onRowClick = (row) => {
  selectedRow.value = row
}

const handleAdd = () => {
  Object.assign(form, emptyForm)
  dialog.title = '新增'
  dialog.visible = true
}

const handleEdit = (row) => {
  selectedRow.value = row
  Object.assign(form, row)
  dialog.title = '编辑'
  dialog.visible = true
}

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return
  selectedRow.value.enabled = enabled
  ElMessage.success('状态已更新')
  refreshTable()
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确认删除当前数据？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    ElMessage.success('删除成功')
    refreshTable(true)
  } catch (e) {}
}

const handleSave = async () => {
  try {
    await formRef.value?.validate?.()
    const payload = { ...form, typeId: currentTypeId.value }
    ElMessage.success('保存成功')
    dialog.visible = false
    refreshTable()
  } catch (e) {}
}

const onSelectLeft = (idx) => {
  console.log(idx,'idx');
  currentTypeId.value = idx
  selectedRow.value = null
  refreshTable(true)
}

onMounted(() => {
  getLeftList()
})
</script>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 0px;
  border-bottom: 1px solid #e5e6eb;
  background: transparent;
}
.left-menu :deep(.el-menu-item) {
  height: 36px;
  line-height: 36px;
  padding: 0 12px;
}
.left-menu :deep(.el-menu-item.is-active) {
  border-radius: 8px;
  background: #D7E0FB;
  color: #333333;
}
.left-menu :deep(.el-menu-item:hover) {
 border-radius: 8px;
}
.op-link {
  margin-right: 8px;
}
</style>