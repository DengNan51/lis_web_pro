<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden p-3 gap-3">
      <!-- 左侧：列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="flex items-center gap-2 bg-[#f7f8fa] py-[10px] px-3">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="小组名称/快捷码/英文名称" clearable @change="refreshTable(true)" />
            <el-button type="primary" @click="refreshTable(true)">查询</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick" />
        </div>
      </div>

      <!-- 右侧：详情+Tabs -->
      <div class="h-full w-[42vw] border border-[#e5e6eb] rounded-md p-3 border-l-[2px] border-l-[#f2f3f5] flex flex-col">
        <div class="flex items-center pt-[6px] px-1 pb-3">
          <div class="flex-1 text-[#333] font-semibold">检验组详情</div>
        </div>

        <el-tabs v-model="activeTab" class="px-1">
          <el-tab-pane label="基本信息" name="Jbxx" />
          <el-tab-pane label="小组项目" name="Xzxm" />
          <el-tab-pane label="小组短语" name="Xzdy" />
        </el-tabs>

        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component :is="compMap[activeTab]" ref="rightComp" :selected-id="selectedRow?.id" :selected-row="selectedRow" :disabled-delete="isAdding || !selectedRow || !selectedRow.id" @save="onChildSave" />
          </template>
          <template v-else>
            <el-empty description="请选择左侧记录" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import ShowTable from '@/components/showTable/index.vue'
import Jbxx from './components/Jbxx.vue'
import Xzxm from './components/Xzxm.vue'
import Xzdy from './components/Xzdy.vue'

const compMap = { Jbxx: Jbxx, Xzxm: Xzxm, Xzdy: Xzdy }

const query = reactive({ keyword: '' })
const tableRef = ref()
const selectedRow = ref(null)
const isAdding = ref(false)
const activeTab = ref('Jbxx')
const rightComp = ref()

// mock
const USE_MOCK = true
const MOCK_DATA = Array.from({ length: 30 }).map((_, i) => ({
  id: i + 1,
  name: `生化${i + 1}组`,
  abbr: `SH${i + 1}`,
  enName: `BIO${i + 1}`,
  group: '生化',
  owner: '张三',
  showChart: i % 3 === 0,
  enabled: i % 2 === 0,
}))

const columns = [
  { type: 'index', label: '序号', width: 70 },
  { prop: 'abbr', label: '快捷码', minWidth: 90, showOverflowTooltip: true },
  { prop: 'name', label: '检验组名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'enName', label: '英文名称', minWidth: 120, showOverflowTooltip: true },
  { prop: 'group', label: '大组', width: 100 },
  { prop: 'showChart', label: '显示图形', width: 100 },
  { prop: 'owner', label: '负责人', width: 100 },
  { prop: 'enabled', label: '是否启用', width: 110 },
]

const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || '').toLowerCase()
  if (USE_MOCK) {
    const filtered = MOCK_DATA.filter(r => !keyword || r.name.toLowerCase().includes(keyword) || String(r.abbr).toLowerCase().includes(keyword) || String(r.enName).toLowerCase().includes(keyword))
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20)
    const records = filtered.slice(start, start + (params?.pageSize || 20))
    return { code: 200, data: { records, total: filtered.length } }
  }
  return { code: 200, data: { records: [], total: 0 } }
}

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword }, reset)
}

const onRowClick = (row) => {
  selectedRow.value = row
  isAdding.value = false
}

const handleAdd = () => {
  selectedRow.value = null
  isAdding.value = true
  activeTab.value = 'Jbxx'
}

const handleReset = () => {
  rightComp.value?.reset?.()
}

const onChildSave = () => {
  refreshTable()
}

const addPhraseRow = () => {
  if (activeTab.value === 'Xzdy') rightComp.value?.addBlankRow?.()
}

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return
  try {
    await ElMessageBox.confirm('确认删除当前检验组？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    ElMessage.success('删除成功（Mock）')
    refreshTable(true)
    selectedRow.value = null
    handleAdd()
  } catch (e) {}
}

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return
  selectedRow.value.enabled = enabled
  ElMessage.success('状态已更新（Mock）')
  refreshTable()
}

onMounted(() => refreshTable(true))
</script>

<style scoped></style>

