<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-17 14:28:47
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-18 11:40:57
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\cyzwh\components\Cyzxm.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex items-center gap-2 pb-2">
      <el-input class="w-[320px]" v-model="keyword" placeholder="请输入你需要搜搜的项目名称" clearable @change="$refs.tbl?.getList({}, true)" />
      <el-button type="primary" @click="$refs.tbl?.getList({}, true)">查询</el-button>
      <div class="ml-auto flex">
        <!-- 删除下面表格勾选行的数据 -->
        <el-button type="danger" plain @click="deleteSelectedRows">删除</el-button>
        <el-button type="primary" @click="openDialog">关联项目</el-button>
      </div>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tbl" class="flex-1" :columns="columns" :pagination-is-show="true" :is-show-selection="true" :get-list-api="getListApi" @handleSelectionChange="onSelectionChange" />
    </div>
    <DialogGlxm ref="dialogRef_glxm" :group-id="props.selectedId" :group-name="props.leftTableItem?.name"  @success="tbl?.getList({}, true)"/>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import ShowTable from '@/components/showTable/index.vue'
import DialogGlxm from './Dialog_glxm.vue'
import { ElMessageBox } from 'element-plus'
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  leftTableItem: { type: Object, default: () => ({}) },
})

const keyword = ref('')
const selectedRow = ref(null)
const columns = [
  { prop: 'itemName', label: '项目名称', minWidth: 160, showOverflowTooltip: true },
  { prop: 'enName', label: '英文名称', minWidth: 120, showOverflowTooltip: true },
  { prop: 'abbr', label: '简称', width: 100 },
  { prop: 'unique', label: '采样组唯一', width: 120 }
]
const tbl = ref(null)
const dialogRef_glxm = ref(null)
const getListApi = async (params) => {
  const USE_MOCK = true
  const MOCK = Array.from({ length: 23 }).map((_, i) => ({ id: i + 1, itemName: `项目${i + 1}`, enName: `EN${i + 1}`, abbr: `AB${i + 1}`, unique: i % 2 ? '是' : '否' }))
  if (USE_MOCK) {
    const kw = (keyword.value || '').toLowerCase()
    const filtered = MOCK.filter(r => !kw || r.itemName.toLowerCase().includes(kw) || r.enName.toLowerCase().includes(kw))
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20)
    const records = filtered.slice(start, start + (params?.pageSize || 20))
    return { code: 200, data: { records, total: filtered.length } }
  }
  // TODO: 替换为真实接口，基于 props.selectedId 查询该组已关联项目
  return { code: 200, data: { records: [], total: 0 } }
}
const openDialog = () => {
  dialogRef_glxm.value?.open()
}
const onSelectionChange = (rows) => {
  selectedRow.value = rows?.[0]
}
const handleSave_glxm = (payload) => {
  // 弹窗返回（groupId, items），一并上抛
}
const deleteSelectedRows = () => {
  //二次确认
  ElMessageBox.confirm('确定删除选中的数据吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    //调接口删除 
    //selectedRow.value
    //删除成功后刷新列表
    tbl.value?.getList({}, true)
  }).catch(() => {
    //catch error
  })
}
</script>

<style scoped>
</style>
