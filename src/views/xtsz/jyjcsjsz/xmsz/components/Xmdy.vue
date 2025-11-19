<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
      <el-button type="danger" plain @click="deleteSelected">删除</el-button>
      <el-button type="primary" @click="addBlankRow">新增</el-button>
      <el-button type="primary" @click="triggerSave">保存</el-button>
    </div>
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
        <template #content="{ row }">
          <el-input v-model="row.content" :disabled="!row._editable" placeholder="请输入短语内容" />
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'
import { cloneDeep } from 'lodash'

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})
const emits = defineEmits(['save'])

const tblRef = ref(null)
const selectedRows = ref([])
const columns = [
  { type: 'index', label: '序号', width: 70 },
  { prop: 'content', label: '短语内容', minWidth: 320 },
]

const getListApi = async (params) => {
  const USE_MOCK = true
  if (USE_MOCK) {
    const MOCK = Array.from({ length: 6 }).map((_, i) => ({ id: i + 1, content: `示例短语 ${i + 1}`, _editable: false }))
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20)
    const records = MOCK.slice(start, start + (params?.pageSize || 20))
    return { code: 200, data: { records, total: MOCK.length } }
  }
  // TODO: 替换为真实接口：根据 props.selectedId 查询项目短语
  return { code: 200, data: { records: [], total: 0 } }
}

const onSelectionChange = (rows) => { selectedRows.value = rows }
const addBlankRow = () => { tblRef.value.tableData.push({ id: '', content: '', _editable: true }) }
const reset = () => { tblRef.value?.getList({}, true) }
const deleteSelected = async () => {
  if (!selectedRows.value.length) return ElMessage.error('请勾选要删除的数据！')
  try {
    await ElMessageBox.confirm('确认删除选中的数据？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    // TODO: 删除 api selectedRows.value
    ElMessage.success('删除成功')
    tblRef.value?.getList({}, true)
  } catch (e) {}
}
const triggerSave = async () => {
  const saveData = cloneDeep(tblRef.value.tableData)
  try {
    // TODO: 保存 api saveData 绑定到 props.selectedId
    ElMessage.success('保存成功')
    emits('save')
  } catch (e) {
    ElMessage.error('保存失败')
  }
}

defineExpose({ addBlankRow, triggerSave, reset })
</script>

<style scoped></style>

