<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <div class="flex items-center justify-between pb-2">
      <el-input v-model="query.keyword" placeholder="请输入培养基名称/编号" clearable @change="refresh(true)" class="w-[360px]" />
      <div class="flex gap-2">
        <el-button type="primary" @click="onSave">保存</el-button>
      </div>
    </div>
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="tableRef" class="h-full" :columns="columns" :get-list-api="getList" :pagination-is-show="true">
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
  { prop: 'name', label: '培养基名称', minWidth: 160 },
  { prop: 'code', label: '编号', minWidth: 120 },
  { prop: 'orderNo', label: '显示顺序', width: 120 },
  { prop: 'mapCode', label: '对照码', width: 140 },
]

const db = reactive(
  Array.from({ length: 35 }).map((_, i) => ({
    id: i + 1,
    checked: Math.random() > 0.5,
    name: `培养基-${i + 1}`,
    code: `PYJ${100 + i}`,
    orderNo: i + 1,
    mapCode: `P${1000 + i}`,
  }))
)

const tableRef = ref()
const getList = async (params) => {
  const page = params?.currentPage || params?.pageIndex || 1
  const size = params?.pageSize || 20
  const start = (page - 1) * size
  const end = start + size
  const kw = (params?.keyword ?? query.keyword ?? '').trim()
  const filtered = kw ? db.filter((r) => r.name.includes(kw) || r.code.includes(kw)) : db
  const records = filtered.slice(start, end)
  return { code: 200, data: { records, total: filtered.length } }
}
const refresh = (reset = false) => tableRef.value?.getList({ keyword: query.keyword }, reset)
const onSave = () => {
  console.debug('save PYJ payload:', JSON.parse(JSON.stringify(db)), 'instrument:', props.leftTableItem)
  ElMessage.success('保存成功（Mock）')
}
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

