<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden p-3 gap-3">
      <!-- 左侧：规则列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0">
        <div class="flex items-center gap-2 bg-[#f7f8fa] py-[10px] px-3">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
            <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-select v-model="query.group" placeholder="检验小组" class="w-[160px]" clearable @change="refreshTable(true)">
              <el-option v-for="m in groupOptions" :key="m.value" :label="m.label" :value="m.value" />
            </el-select>
            <el-select v-model="query.scope" placeholder="全部" class="w-[120px]" clearable @change="refreshTable(true)">
              <el-option label="全部" value="all" />
              <el-option label="启用" value="enabled" />
              <el-option label="停用" value="disabled" />
            </el-select>
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="规则组/规则名称" clearable @change="refreshTable(true)" />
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

      <!-- 右侧：Tabs+详情 -->
      <div class="h-full w-[42vw] border border-[#e5e6eb] rounded-md p-3 border-l-[2px] border-l-[#f2f3f5] flex flex-col">
        <div class="flex items-center pt-[6px] px-1 pb-3">
          <div class="flex-1 text-[#333] font-semibold">审核规则</div>
        </div>

        <el-tabs v-model="activeTab" class="px-1">
          <el-tab-pane label="审核规则" name="Shgz" />
          <el-tab-pane label="审核规则明细" name="Shgzmx" />
          <el-tab-pane label="微生物审核" name="Wswsh" />
        </el-tabs>

        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component
              :is="compMap[activeTab]"
              ref="rightComp"
              :selected-id="selectedRow?.id"
              :selected-row="selectedRow"
              @save="onChildSave"
            />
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
import { ref, reactive, onMounted, defineAsyncComponent } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import ShowTable from '@/components/showTable/index.vue'

// 右侧组件（延迟加载）
const Shgz = defineAsyncComponent(() => import('./components/Shgz.vue'))
const Shgzmx = defineAsyncComponent(() => import('./components/Shgzmx.vue'))
const Wswsh = defineAsyncComponent(() => import('./components/Wswsh.vue'))

const compMap = { Shgz, Shgzmx, Wswsh }

const query = reactive({ keyword: '', group: '', scope: 'all' })
const tableRef = ref()
const selectedRow = ref(null)
const isAdding = ref(false)
const activeTab = ref('Shgz')
const rightComp = ref()

// mock
const USE_MOCK = true
const groupOptions = [
  { label: '化学发光', value: 'FIA' },
  { label: '免疫', value: 'MY' },
  { label: '微生物', value: 'WSW' },
]
const MOCK_DATA = Array.from({ length: 30 }).map((_, i) => ({
  id: i + 1,
  idx: i + 1,
  labGroup: ['化学发光', '免疫', '微生物'][i % 3],
  ruleGroup: ['乙肝五项', '血常规', '肝功'][i % 3],
  ruleName: ['大三阳', '小三阳', '一般规则'][i % 3],
  ruleDesc: 'HBSAG=阳性 or HBEAG=阳性',
  enabled: i % 2 === 0,
  group: ['FIA', 'MY', 'WSW'][i % 3],
}))

const columns = [
  { prop: 'idx', label: '序号', width: 80 },
  { prop: 'labGroup', label: '检验小组', width: 120 },
  { prop: 'ruleGroup', label: '规则组', minWidth: 120, showOverflowTooltip: true },
  { prop: 'ruleName', label: '规则名称', minWidth: 120, showOverflowTooltip: true },
  { prop: 'ruleDesc', label: '规则说明', minWidth: 220, showOverflowTooltip: true },
  { prop: 'enabled', label: '是否启用', width: 100, formatter: (row) => (row.enabled ? '是' : '否') },
]

const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || '').toLowerCase()
  const group = params?.group ?? query.group
  const scope = params?.scope ?? query.scope
  if (USE_MOCK) {
    let filtered = MOCK_DATA.filter(
      (r) =>
        !keyword ||
        String(r.ruleGroup).toLowerCase().includes(keyword) ||
        String(r.ruleName).toLowerCase().includes(keyword)
    )
    if (group) filtered = filtered.filter((r) => r.group === group)
    if (scope === 'enabled') filtered = filtered.filter((r) => r.enabled)
    if (scope === 'disabled') filtered = filtered.filter((r) => !r.enabled)
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20)
    const records = filtered.slice(start, start + (params?.pageSize || 20))
    return { code: 200, data: { records, total: filtered.length } }
  }
  return { code: 200, data: { records: [], total: 0 } }
}

const refreshTable = (reset = false) => {
  tableRef.value?.getList(
    { keyword: query.keyword, group: query.group, scope: query.scope },
    reset
  )
}

const onRowClick = (row) => {
  selectedRow.value = row
  isAdding.value = false
}

const handleAdd = () => {
  selectedRow.value = null
  isAdding.value = true
  activeTab.value = 'Shgz'
}

const onChildSave = () => {
  refreshTable()
}

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return
  try {
    await ElMessageBox.confirm('确认删除当前规则？', '提示', {
      type: 'warning',
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    })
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

