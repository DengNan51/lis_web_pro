<template>
  <el-dialog v-model="visible" width="960px" :close-on-click-modal="false" title="超时类型配置">
    <div class="flex gap-4">
      <div class="flex-1 min-w-0">
        <ShowTable
          :columns="columns"
          :data="list"
          :is-show-selection="false"
          :pagination-is-show="false"
          row-key="value"
          @row-click="onRowClick"
        />
      </div>
      <div class="w-[360px] bg-white p-4 rounded">
        <el-form :model="form" label-width="90px">
          <el-form-item label="类型名称">
            <el-input v-model="form.label" disabled />
          </el-form-item>
          <el-form-item label="开始节点">
            <el-select v-model="form.startNode" placeholder="请选择">
              <el-option v-for="opt in nodeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="结束节点">
            <el-select v-model="form.endNode" placeholder="请选择">
              <el-option v-for="opt in nodeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </el-form-item>
          <el-form-item label="是否启用">
            <el-switch v-model="form.enabled" />
          </el-form-item>
        </el-form>
      </div>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import ShowTable from '@/components/showTable/index.vue'
import { ElMessage } from 'element-plus'

const emits = defineEmits(['saved'])

const visible = ref(false)
const list = ref([])

const columns = [
  { type: 'index', label: '序号', width: 70 },
  { prop: 'label', label: '类型名称', minWidth: 140 },
  { prop: 'startNodeLabel', label: '开始节点', minWidth: 120 },
  { prop: 'endNodeLabel', label: '结束节点', minWidth: 120 },
  { prop: 'enabledLabel', label: '是否启用', width: 100 },
]

const nodeOptions = [
  { label: '采样时间', value: 'collect' },
  { label: '接收时间', value: 'receive' },
  { label: '核收时间', value: 'check' },
  { label: '上机时间', value: 'onmachine' },
  { label: '审核时间', value: 'audit' },
]

const current = ref(null)
const form = reactive({ value: '', label: '', startNode: '', endNode: '', enabled: true })

const syncLabels = (row) => {
  row.startNodeLabel = nodeOptions.find(o=>o.value===row.startNode)?.label || ''
  row.endNodeLabel = nodeOptions.find(o=>o.value===row.endNode)?.label || ''
  row.enabledLabel = row.enabled ? '启用' : '停用'
}

const onRowClick = (row) => {
  current.value = row
  Object.assign(form, { value: row.value, label: row.label, startNode: row.startNode, endNode: row.endNode, enabled: !!row.enabled })
}

watch(() => ({...form}), (v) => {
  if (!current.value) return
  Object.assign(current.value, v)
  syncLabels(current.value)
})

const open = (payload = {}) => {
  const src = Array.isArray(payload.list) ? payload.list : []
  // 复制并补齐显示字段
  list.value = src.map(item => {
    const row = { value: item.value, label: item.label, startNode: item.startNode || '', endNode: item.endNode || '', enabled: item.enabled ?? true }
    syncLabels(row)
    return row
  })
  visible.value = true
  // 默认选中第一行
  setTimeout(() => {
    if (list.value.length) onRowClick(list.value[0])
  })
}

const save = () => {
  emits('saved', list.value.map(({ value, label, startNode, endNode, enabled }) => ({ value, label, startNode, endNode, enabled })))
  ElMessage.success('保存成功')
  visible.value = false
}

defineExpose({ open })
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
