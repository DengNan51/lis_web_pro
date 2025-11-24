<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden p-3 gap-3">
      <div class="w-[36%] min-w-[420px] flex flex-col overflow-hidden border border-[#e5e6eb] rounded-md">
        <div class="p-2">
          <el-input v-model="query.keyword" placeholder="仪器名称/简称/编码" clearable @change="refreshLeft(true)" />
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable
            ref="leftRef"
            class="h-full"
            :columns="leftColumns"
            :get-list-api="getLeftList"
            :pagination-is-show="true"
            @row-click="handleRowClick"
          />
        </div>
      </div>

      <div class="flex-1 min-w-0 flex flex-col overflow-hidden border border-[#e5e6eb] rounded-md">
        <div class="px-3 pt-2 flex items-center gap-2 bg-[#f7f8fa]">
          <el-tabs v-model="activeName" type="card" class="flex-1">
            <el-tab-pane label="仪器微生物" name="Yqwsw" />
            <el-tab-pane label="仪器抗生素" name="Yqkss" />
            <el-tab-pane label="仪器药敏结果" name="Yqymjg" />
            <el-tab-pane label="仪器培养基" name="Yqpyj" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0 p-2">
          <component :is="compMap[activeName]" v-if="isAdding || (selectedRow && selectedRow.id)" :left-table-item="selectedRow" class="h-full" />
          <div v-else class="h-full flex items-center justify-center text-[#999]">请选择左侧仪器或点击新增</div>
        </div>
      </div>
    </div>

    <div class="p-3 pt-0 flex items-center gap-2">
      <el-button type="primary" @click="handleAdd">新增</el-button>
      <el-button type="primary" @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
      <el-button @click="refreshLeft()">刷新</el-button>
    </div>
  </div>
  
</template>

<script setup>
import { reactive, ref, defineAsyncComponent } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'

const query = reactive({ keyword: '' })
const leftColumns = [
  { type: 'index', label: '序号', width: 60 },
  { prop: 'name', label: '仪器名称', minWidth: 160 },
  { prop: 'code', label: '仪器编码', minWidth: 120 },
  { prop: 'group', label: '仪器小组', minWidth: 120 },
]

const leftData = reactive([
  { id: 1, name: '微生物分析仪 A', code: 'INS-A', group: '一组' },
  { id: 2, name: '微生物分析仪 B', code: 'INS-B', group: '二组' },
  { id: 3, name: '微生物分析仪 C', code: 'INS-C', group: '一组' },
])

const getLeftList = async (params) => {
  const page = params?.currentPage || params?.pageIndex || 1
  const size = params?.pageSize || 20
  const start = (page - 1) * size
  const end = start + size
  const keyword = (params?.keyword ?? query.keyword ?? '').trim()
  const filtered = keyword
    ? leftData.filter((i) => i.name.includes(keyword) || i.code.includes(keyword) || i.group.includes(keyword))
    : leftData
  const records = filtered.slice(start, end)
  return { code: 200, data: { records, total: filtered.length } }
}

const leftRef = ref()
const selectedRow = ref({})
const isAdding = ref(false)

const handleRowClick = (row) => {
  selectedRow.value = row
  isAdding.value = false
}

const refreshLeft = (reset = false) => leftRef.value?.getList({ keyword: query.keyword }, reset)

const handleAdd = () => {
  selectedRow.value = { id: undefined, name: '', code: '', group: '' }
  isAdding.value = true
}

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return
  try {
    await ElMessageBox.confirm('确认删除当前仪器及其对照配置吗？', '提示', { type: 'warning' })
    const idx = leftData.findIndex((i) => i.id === selectedRow.value.id)
    if (idx > -1) leftData.splice(idx, 1)
    selectedRow.value = {}
    ElMessage.success('删除成功（Mock）')
    refreshLeft(true)
  } catch (e) {}
}

const activeName = ref('Yqwsw')
const compMap = {
  Yqwsw: defineAsyncComponent(() => import('./components/Yqwsw.vue')),
  Yqkss: defineAsyncComponent(() => import('./components/Yqkss.vue')),
  Yqymjg: defineAsyncComponent(() => import('./components/Yqymjg.vue')),
  Yqpyj: defineAsyncComponent(() => import('./components/Yqpyj.vue')),
}
</script>

<style scoped>
:deep(.el-tabs__content) { display: none; }
</style>

