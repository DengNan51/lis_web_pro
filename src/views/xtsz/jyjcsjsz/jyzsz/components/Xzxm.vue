<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 09:23:40
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-18 14:44:44
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\jyzsz\components\Xzxm.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <div class="flex justify-end items-center mb-2">
      <!-- 删除 表格勾选的行 二次确认 -->
      <el-button type="danger" plain @click="deleteSelected">删除</el-button>
      <!-- 添加关联项目 -->
      <el-button type="primary" @click="oppenDialog_glxm">添加关联项目</el-button>
    </div>
    <ShowTable
      ref="tblRef"
      class="flex-1"
      :columns="columns"
      :pagination-is-show="true"
      :get-list-api="getListApi"
      :is-show-selection="true"
      @handleSelectionChange="onSelectionChange"
    />
    <Dialog_glxm ref="dialogRef" :group-id="props.selectedId" :group-name="props.selectedRow?.name"  @success="tblRef?.getList({}, true)"/>
  </div>
  
</template>

<script setup>
import { ref } from 'vue'
import ShowTable from '@/components/showTable/index.vue'
import Dialog_glxm from './Dialog_glxm.vue'
import { ElMessage, ElMessageBox } from 'element-plus'
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})
const emits = defineEmits(['save'])

const tblRef = ref()
const dialogRef = ref()
const columns = [
  { type: 'index', label: '序号', width: 70 },
  { prop: 'code', label: '项目编码', width: 120 },
  { prop: 'name', label: '项目名称', minWidth: 160, showOverflowTooltip: true },
  { prop: 'en', label: '英文名称', minWidth: 120, showOverflowTooltip: true },
  { prop: 'userCode', label: '用户编码', minWidth: 120, showOverflowTooltip: true },
  { prop: 'defaultVal', label: '默认值', width: 120 },
  { prop: 'printOrder', label: '显示打印顺序', width: 140 },
]
const selectedRows = ref([])
const MOCK = Array.from({ length: 5 }).map((_, i) => ({
  id: i + 1,
  code: `BH${String(i + 1).padStart(4, '0')}`,
  name: `项目${i + 1}`,
  en: ['LEU','BLD','PRO','BIL','XXBDECJJ'][i] || `EN${i+1}`,
  userCode: i % 2 === 0 ? 'L' : '',
  defaultVal: '',
  printOrder: i + 1,
}))

const getListApi = async (params) => {
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20)
  const records = MOCK.slice(start, start + (params?.pageSize || 20))
  return { code: 200, data: { records, total: MOCK.length } }
}

const triggerSave = async () => {
  emits('save', { items: MOCK, groupId: props.selectedId })
}
const reset = () => {
  tblRef.value?.getList({}, true)
}
const onSelectionChange = (rows) => {
  selectedRows.value = rows 
}
// 删除 表格勾选的行 二次确认
const deleteSelected = async() => {
  if (!selectedRows.value.length) return ElMessage.error('请勾选要删除的数据！')
  try{
    await ElMessageBox.confirm('确认删除选中的项目？', '提示', { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' })
    // TODO: 删除 api selectedRows.value  
    ElMessage.success('删除成功')
    tblRef.value?.getList({}, true)
  }catch(e){}
}
const oppenDialog_glxm = () => {
  dialogRef.value.open()
}
defineExpose({ triggerSave, reset })
</script>

<style scoped></style>

