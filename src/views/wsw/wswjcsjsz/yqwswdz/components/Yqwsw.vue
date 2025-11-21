<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <!-- 工具栏 -->
    <div class="flex items-center justify-between pb-2">
      <el-input v-model="query.keyword" placeholder="请输入你需要搜索的微生物名称" clearable @change="refresh(true)" class="w-[360px]" />
      <div class="flex gap-2">
        <el-button type="danger" @click="onDelete">删除</el-button>
        <el-button type="primary" @click="onAutoMap">自动对照</el-button>
        <el-button type="primary" @click="onRelate">关联微生物</el-button>
        <el-button type="primary" @click="onSave">保存</el-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable
        ref="tableRef"
        class="h-full"
        :columns="columns"
        :get-list-api="getList"
        :pagination-is-show="true"
      >
        <template #checked="{ row }"><el-checkbox v-model="row.checked" /></template>
        <template #orderNo="{ row }"><el-input v-model="row.orderNo" /></template>
        <template #mapCode="{ row }"><el-input v-model="row.mapCode" /></template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'

const props = defineProps({ leftTableItem: { type: Object, default: () => ({}) } })

const query = reactive({ keyword: '' })

const columns = [
  { prop: 'checked', label: '', width: 60 },
  { type: 'index', label: '序号', width: 60 },
  { prop: 'name', label: '微生物名称', minWidth: 160 },
  { prop: 'enName', label: '英文名称', minWidth: 160 },
  { prop: 'abbr', label: '简称', minWidth: 100 },
  { prop: 'orderNo', label: '显示顺序', width: 120 },
  { prop: 'mapCode', label: '对照码', width: 140 },
]

// mock data list
const db = reactive(
  Array.from({ length: 50 }).map((_, i) => ({
    id: i + 1,
    checked: Math.random() > 0.7,
    name: `微生物-${i + 1}`,
    enName: `Microbe-${i + 1}`,
    abbr: `WSW${i + 1}`,
    orderNo: i + 1,
    mapCode: `M${1000 + i}`,
  }))
)

const tableRef = ref()
const getList = async (params) => {
  const page = params?.currentPage || params?.pageIndex || 1
  const size = params?.pageSize || 20
  const start = (page - 1) * size
  const end = start + size
  const kw = (params?.keyword ?? query.keyword ?? '').trim()
  const filtered = kw ? db.filter((r) => r.name.includes(kw) || r.enName.includes(kw) || r.abbr.includes(kw)) : db
  const records = filtered.slice(start, end)
  return { code: 200, data: { records, total: filtered.length } }
}

const refresh = (reset = false) => tableRef.value?.getList({ keyword: query.keyword }, reset)

// actions
const onDelete = () => {
  const toDelete = db.filter((r) => r.checked)
  if (!toDelete.length) return ElMessage.warning('请勾选需要删除的行')
  toDelete.forEach((row) => {
    const idx = db.findIndex((d) => d.id === row.id)
    if (idx > -1) db.splice(idx, 1)
  })
  ElMessage.success('删除成功（Mock）')
  refresh(true)
}
const onAutoMap = () => {
  db.forEach((r) => (r.mapCode = r.mapCode || `AUTO-${r.id}`))
  ElMessage.success('自动对照完成（Mock）')
  refresh()
}
const onRelate = () => {
  ElMessage.info('关联微生物（Mock）')
}
const onSave = () => {
  // collect all rows and submit
  const data = JSON.parse(JSON.stringify(db))
  console.debug('save payload:', data, 'instrument:', props.leftTableItem)
  ElMessage.success('保存成功（Mock）')
}

// refresh when instrument changes
watch(
  () => props.leftTableItem,
  () => {
    query.keyword = ''
    refresh(true)
  },
  { deep: true }
)
</script>

<style scoped></style>

