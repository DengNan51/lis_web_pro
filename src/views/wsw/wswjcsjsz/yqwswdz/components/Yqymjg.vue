<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <div class="flex items-center justify-between pb-2">
      <el-input v-model="query.keyword" placeholder="请输入药敏结果名称/缩写" clearable @change="refresh(true)" @keyup.enter="refresh(true)" class="w-[360px]" />
      <div class="flex gap-2">
        <el-button type="danger" plain @click="onDelete">删除</el-button>
        <el-button type="primary" @click="onRelate">关联药敏结果</el-button>
        <zy-button type="primary" @click="onSave">保存</zy-button>
      </div>
    </div>
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable ref="tableRef" class="h-full" :columns="columns" :get-list-api="getList" :pagination-is-show="true" :is-show-selection="true" @handleSelectionChange="onSelectionChange">
        <template #instrumentCodes="{ row }"><el-input v-model="row.instrumentCodes" size="small" /></template>
      </ShowTable>
    </div>
    <Dialog_glymjg ref="dialogRef" :selectedId="props.selectedId" :selectedName="props.leftTableItem.tname" @success="refresh(true)" />
  </div>
</template>

<script setup>
import { reactive, ref, watch,onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'
import Dialog_glymjg from './Dialog_glymjg.vue'
import { yqwswdz_yqymjg_getTableList, yqwswdz_yqymjg_del_gl, yqwswdz_yqymjg_update } from '@/api/server/wsw/wswjcsz/wswjcsz'

const props = defineProps({ 
  leftTableItem: { type: Object, default: () => ({}) },
  selectedId: { type: [String, Number], default: '' }
})

const query = reactive({ keyword: '' })
const dialogRef = ref()
const columns = [
  { prop: 'code', label: '药敏状态编码', minWidth: 160 },
  { prop: 'nameShort', label: '药敏状态简称', minWidth: 160 },
  { prop: 'tname', label: '药敏状态名称', minWidth: 160 },
  { prop: 'instrumentCodes', label: '对照码', width: 140 },
]

const tableRef = ref()
const selectedRows = ref([])

const getList = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } }
  }
  const res = await yqwswdz_yqymjg_getTableList({
    pageNum: params?.pageNum || params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    keyword: params?.keyword || query.keyword || '',
    id: props.selectedId
  })
  return res
}

const refresh = (reset = false) => tableRef.value?.getList({ keyword: query.keyword }, reset)

const onSelectionChange = (rows) => {
  selectedRows.value = rows || []
}

const onDelete = async () => {
  if (!selectedRows.value.length) return ElMessage.warning('请勾选需要删除的行')
  try {
    await ElMessageBox.confirm('确认删除选中的药敏结果？', '提示', { type: 'warning',cancelButtonText:'取消',confirmButtonText:'确定' })
    const ids = selectedRows.value.map((r) => r.id)
    await yqwswdz_yqymjg_del_gl({ ids })
    ElMessage.success('删除成功')
    selectedRows.value = []
    refresh(true)
  } catch (e) {}
}

const onRelate = () => {
  dialogRef.value.open()
}

const onSave = async () => {
  try {
    const tableData = tableRef.value?.tableData || []
    if (!tableData.length) {
      ElMessage.warning('没有数据可保存')
      return
    }
    await yqwswdz_yqymjg_update(tableData)
    ElMessage.success('保存成功')
    refresh(true)
  } catch (e) {
    console.error('保存失败', e)
  }
}
watch(
  () => props.selectedId,
  (v) => {
    if (v) {
      query.keyword = ''
      refresh(true)
    }
  },
  { immediate: true }
)
onMounted(() => {
  refresh(true);
});
</script>

<style scoped></style>

