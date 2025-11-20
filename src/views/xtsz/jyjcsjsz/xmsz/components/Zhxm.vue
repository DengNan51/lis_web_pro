<template>
  <div class="h-full w-full flex flex-col">
    <!-- 顶部工具栏：搜索 + 删除 + 新增 -->
    <div class="flex items-center gap-2 mb-2">
      <el-input v-model="query.keyword" class="w-[260px]" placeholder="请输入项目名称/编码/简称" clearable @keyup.enter.native="refresh(true)" />
      <el-button @click="refresh(true)">查询</el-button>
      <div class="ml-auto flex items-center gap-2">
        <el-badge :value="selection.length || 0" :hidden="!selection.length" type="warning">
          <el-button type="danger" plain @click="batchDelete" :disabled="!selection.length">删除</el-button>
        </el-badge>
        <el-button type="primary" @click="openAdd">新增</el-button>
      </div>
    </div>

    <!-- 列表 -->
    <ShowTable
      ref="tblRef"
      :columns="columns"
      :is-show-selection="true"
      :pagination-is-show="true"
      :get-list-api="getListApi"
      @handleSelectionChange="onSelectionChange"
    />

    <!-- 弹框：添加关联项目 -->
    <Dialog_add_zhxm ref="dialogRef" @success="refresh(true)" />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'
import Dialog_add_zhxm from './Dialog_add_zhxm.vue'

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})

const tblRef = ref(null)
const dialogRef = ref(null)
const selection = ref([])

const query = reactive({ keyword: '' })

const columns = [
  { prop: 'code', label: '项目编码', width: 140 },
  { prop: 'name', label: '项目名称', minWidth: 180, showOverflowTooltip: true },
  { prop: 'en', label: '英文名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'abbr', label: '简称', width: 120 },
]

// Mock 列表
const MOCK = Array.from({ length: 32 }).map((_, i) => ({
  id: i + 1,
  code: `XM${String(i + 1).padStart(4, '0')}`,
  name: ['白细胞','隐血','尿蛋白','胆红素'][i % 4] + (i + 1),
  en: ['WBC','BLD','PRO','BIL'][i % 4],
  abbr: ['WBC','BLD','PRO','BIL'][i % 4],
}))

const getListApi = async (params) => {
  const kw = (query.keyword || '').toLowerCase()
  let list = MOCK.filter(
    r => !kw || r.name.toLowerCase().includes(kw) || r.code.toLowerCase().includes(kw) || String(r.abbr).toLowerCase().includes(kw)
  )
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10)
  return { code: 200, data: { records: list.slice(start, start + (params?.pageSize || 10)), total: list.length } }
}

const refresh = (reset = false) => tblRef.value?.getList({}, reset)
const onSelectionChange = (rows) => { selection.value = rows || [] }

const batchDelete = async () => {
  if (!selection.value.length) return
  try {
    await ElMessageBox.confirm(`确定删除选中的 ${selection.value.length} 条记录？`, '二次确认', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    // TODO: 调用删除接口
    ElMessage.success('删除成功（Mock）')
    refresh(true)
  } catch (e) {}
}

const openAdd = () => {
  dialogRef.value?.open({
    itemId: props.selectedId,
    itemName: props.selectedRow?.name,
  })
}

</script>

<style scoped></style>

