<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex items-center gap-2 p-3 pb-0">
      <el-input class="w-[300px]" v-model="query.keyword" placeholder="检验项目名/简码/代码" clearable @change="refreshTable(true)" />
      <el-button type="primary" class="ml-auto" @click="openRelationDlg">设置项目与培养基关系</el-button>
    </div>
    <div class="flex-1 min-h-0 p-3">
      <div class="h-full border border-[#e5e6eb] rounded-md overflow-hidden">
        <ShowTable
          ref="tableRef"
          class="h-full"
          :columns="columns"
          :highlight-current-row="true"
          :pagination-is-show="true"
          :get-list-api="getListApi"
        >
          <template #actions="{ row }">
            <el-button type="primary" link @click="onEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="onDelete(row)">删除</el-button>
          </template>
        </ShowTable>
      </div>
    </div>
    <Dialog_config ref="relationDlgRef" @success="refreshTable(true)"/>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'
import Dialog_config from './components/Dialog_config.vue'

const query = reactive({ keyword: '' })
const tableRef = ref()
const relationDlgRef = ref()

const columns = [
  { prop: 'projectName', label: '项目名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'projectCode', label: '项目编码', width: 110 },
  { prop: 'mediumName', label: '培养基名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'sampleType', label: '样本类型', width: 110 },
  { prop: 'isDefault', label: '默认', width: 80, formatter: (_, __, v) => (v ? '是' : '') },
  { prop: 'cultureType', label: '培养种类', width: 110 },
  { prop: 'cultureCond', label: '培养条件', width: 100 },
  { prop: 'portionCount', label: '培养份数', width: 100 },
  { prop: 'delayHours', label: '培养延时', width: 100 },
  { prop: 'autoPositive', label: '自动判阳', width: 100 },
  { prop: 'resultNote', label: '培养备注', minWidth: 140, showOverflowTooltip: true },
  { prop: 'actions', label: '操作', width: 120, slot: true },
]

const USE_MOCK = true
const MOCK_DATA = Array.from({ length: 36 }).map((_, i) => ({
  id: i + 1,
  projectName: i === 0 ? '细菌' : i % 3 === 1 ? '血培养' : '凝血',
  projectCode: 10010 + i,
  mediumName: i % 3 === 0 ? '测试1' : i % 3 === 1 ? 'm寒' : 'm寒',
  sampleType: i % 3 === 0 ? '全血' : '血浆',
  isDefault: i % 5 === 0,
  cultureType: i % 2 === 0 ? '厌氧' : '好氧',
  cultureCond: i % 2 === 0 ? '35°' : '37°',
  portionCount: (i % 3) + 1,
  delayHours: i % 2 === 0 ? '' : '2',
  autoPositive: i % 2 === 0 ? '' : '是',
  resultNote: '',
}))

const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || '').toLowerCase()
  if (USE_MOCK) {
    const filtered = MOCK_DATA.filter((r) => {
      const text = `${r.projectName}|${r.projectCode}|${r.mediumName}`.toLowerCase()
      return !keyword || text.includes(keyword)
    })
    const page = params?.currentPage || params?.pageIndex || 1
    const size = params?.pageSize || 20
    const start = (page - 1) * size
    const end = start + size
    const records = filtered.slice(start, end)
    return { code: 200, data: { records, total: filtered.length } }
  }
  return { code: 200, data: { records: [], total: 0 } }
}

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword }, reset)
}

const onEdit = (row) => {
  ElMessage.info(`编辑 ${row.projectName}`)
  relationDlgRef.value.open('edit',row)
}

const onDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确认删除该关系？', '提示', { type: 'warning',confirmButtonText:'确定',cancelButtonText:'取消' })
    ElMessage.success('删除成功（Mock）')
    refreshTable(true)
  } catch (e) {}
}

const openRelationDlg = () => {
  relationDlgRef.value.open('add')
}
</script>

<style scoped>
</style>

