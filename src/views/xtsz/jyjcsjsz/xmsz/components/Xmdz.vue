<template>
  <div class="h-full w-full flex flex-col">
    <!-- 工具栏 -->
    <div class="flex items-center gap-2 mb-2">
      <el-select v-model="query.system" class="w-[180px]" placeholder="全部系统类型" clearable @change="refresh(true)">
        <el-option v-for="opt in systemOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>
      <div class="ml-auto flex items-center gap-2">
        <el-button type="danger" plain @click="deleteSelected" :disabled="!selection.length">删除</el-button>
        <el-button type="primary" @click="openCopyDialog">复制对照</el-button>
        <el-button type="primary" @click="addRow">新增</el-button>
        <zy-button type="primary" @click="save">保存</zy-button>
      </div>
    </div>

    <!-- 表格 -->
    <div class="flex-1 min-h-0">
      <ShowTable
        ref="tblRef"
        class="flex-1"
        :columns="columns"
        :pagination-is-show="true"
        :is-show-selection="true"
        :get-list-api="getListApi"
        @handleSelectionChange="onSelectionChange"
      >
        <template #systemType="{ row }">
          <div v-if="row._editable">
            <el-select v-model="row.systemType" placeholder="请选择" style="width: 100%">
              <el-option v-for="opt in systemOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </div>
          <span v-else>{{ systemLabel(row.systemType) }}</span>
        </template>
        <template #mappingCode="{ row }">
          <el-input v-if="row._editable" v-model="row.mappingCode" placeholder="请输入对照码" />
          <span v-else>{{ row.mappingCode }}</span>
        </template>
      </ShowTable>
    </div>

    <Dialog_copy_xmdz ref="copyRef" @copied="onCopied" />
  </div>
</template>

<script setup>
import { ref, reactive, computed,watch,onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'
import Dialog_copy_xmdz from './Dialog_copy_xmdz.vue'

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})

const tblRef = ref(null)
const copyRef = ref(null)
const selection = ref([])

const systemOptions = [
  { label: '门诊', value: 'outpatient' },
  { label: '住院', value: 'inpatient' },
  { label: '体检', value: 'checkup' },
]
const systemLabel = (v) => (systemOptions.find(o => o.value === v)?.label || '')

const query = reactive({ system: '' })

const columns = [
  { prop: 'systemType', label: '对接系统类型', minWidth: 140, slot: true },
  { prop: 'itemName', label: '项目名称', minWidth: 160, showOverflowTooltip: true },
  { prop: 'itemCode', label: '项目编码', width: 120 },
  { prop: 'mappingCode', label: '对照码', minWidth: 140, slot: true },
]

// 数据源（Mock）
const dataSource = ref(Array.from({ length: 8 }).map((_, i) => ({
  id: i + 1,
  systemType: ['outpatient','inpatient','checkup'][i % 3],
  itemName: '白细胞',
  itemCode: '1001',
  mappingCode: ['CS11','CS22','CS33'][i % 3],
  _editable: false,
})))

const getListApi = async (params) => {
  let list = dataSource.value
  if (query.system) list = list.filter(r => r.systemType === query.system)
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10)
  return { code: 200, data: { records: list.slice(start, start + (params?.pageSize || 10)), total: list.length } }
}

const refresh = (reset=false) => tblRef.value?.getList({}, reset)
const onSelectionChange = (rows) => (selection.value = rows || [])

const addRow = () => {
  tblRef.value.tableData.push({ id: '', systemType: '', itemName: props.selectedRow?.name || '白细胞', itemCode: props.selectedRow?.code || '1001', mappingCode: '', _editable: true })
}

const deleteSelected = async () => {
  if (!selection.value.length) return
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${selection.value.length} 条记录？`, '二次确认', { type: 'warning' })
    const ids = new Set(selection.value.map(r => r.id))
    dataSource.value = dataSource.value.filter(r => !ids.has(r.id) || !r.id)
    refresh(true)
    ElMessage.success('删除成功（前端）')
  } catch (e) {}
}

const save = async () => {
  // TODO: 提交 dataSource 或差量；当前仅提示
  ElMessage.success('保存成功（Mock）')
  refresh()
}

const openCopyDialog = () => copyRef.value?.open({ system: query.system })
const onCopied = (rows) => {
  if (!rows?.length) return
  // 假定复制的行包含 systemType/itemName/itemCode，初始化 mappingCode 为空、可编辑
  const appended = rows.map((r) => ({ id: '', systemType: r.systemType, itemName: r.itemName, itemCode: r.itemCode, mappingCode: '', _editable: true }))
  // 直接追加到当前页数据中
  tblRef.value.tableData.push(...appended)
}

watch(() => props.selectedId, (v) => {
  if (v) {
    refresh(true)
  }
})
onMounted(() => {
  refresh(true)
})
defineExpose({ addRow, deleteSelected, save })
</script>

<style scoped></style>

