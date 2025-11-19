<template>
  <el-dialog v-model="visible" width="800px" :close-on-click-modal="false" title="复制对照">
    <div class="flex items-center gap-2 mb-2">
      <el-input v-model="keyword" class="w-[260px]" placeholder="请输入项目名称/编码" clearable @change="$refs.tbl?.getList({}, true)" />
      <el-select v-model="system" class="w-[160px]" placeholder="全部系统" clearable @change="$refs.tbl?.getList({}, true)">
        <el-option v-for="opt in systemOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
      </el-select>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable
        ref="tbl"
        :columns="columns"
        :is-show-selection="true"
        :pagination-is-show="true"
        :get-list-api="getListApi"
        @handleSelectionChange="onSel"
      />
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="doCopy">复制</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue'
import ShowTable from '@/components/showTable/index.vue'

const emits = defineEmits(['copied'])

const visible = ref(false)
const tbl = ref(null)
const keyword = ref('')
const system = ref('')
const sel = ref([])

const systemOptions = [
  { label: '门诊', value: 'outpatient' },
  { label: '住院', value: 'inpatient' },
  { label: '体检', value: 'checkup' },
]

const columns = [
  { type: 'index', label: '序号', width: 70 },
  { prop: 'systemTypeLabel', label: '对接系统类型', minWidth: 140 },
  { prop: 'itemName', label: '项目名称', minWidth: 160 },
  { prop: 'itemCode', label: '项目编码', width: 120 },
]

const MOCK = Array.from({ length: 18 }).map((_, i) => {
  const sysVal = ['outpatient','inpatient','checkup'][i % 3]
  const sysLabel = systemOptions.find(o => o.value === sysVal)?.label
  return { id: i + 1, systemType: sysVal, systemTypeLabel: sysLabel, itemName: '白细胞', itemCode: '1001' }
})

const getListApi = async (params) => {
  const kw = (keyword.value || '').toLowerCase()
  let list = MOCK
  if (system.value) list = list.filter(r => r.systemType === system.value)
  if (kw) list = list.filter(r => r.itemName.toLowerCase().includes(kw) || String(r.itemCode).toLowerCase().includes(kw))
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10)
  return { code: 200, data: { records: list.slice(start, start + (params?.pageSize || 10)), total: list.length } }
}

const onSel = (rows) => (sel.value = rows || [])

const open = (payload = {}) => {
  // 可接受默认系统
  system.value = payload.system || ''
  keyword.value = ''
  visible.value = true
  // 刷新
  setTimeout(() => tbl.value?.getList({}, true))
}

const doCopy = () => {
  emits('copied', sel.value)
  visible.value = false
}

defineExpose({ open })
</script>

<style scoped></style>
