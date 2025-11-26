<template>
  <div class="h-full w-full flex flex-col gap-6">
    <!-- 关联小组 -->
    <div class="flex flex-col flex-1 min-h-0">
      <div class="flex items-center gap-2 mb-2">
        <div class="text-[#666]">关联小组</div>
        <div class="ml-auto flex items-center gap-2">
          <el-button size="small" @click="cancelGroup" :disabled="!selGroups.length">取消分配</el-button>
          <el-button size="small" type="primary" @click="openGroupDialog">分配小组</el-button>
        </div>
      </div>
      <ShowTable
        ref="groupTbl"
        :columns="groupColumns"
        :is-show-selection="true"
        :pagination-is-show="true"
        :get-list-api="groupApi"
        @handleSelectionChange="rows => (selGroups.value = rows || [])"
      />
    </div>

    <!-- 关联仪器 -->
    <div class="flex flex-col flex-1 min-h-0">
      <div class="flex items-center gap-2 mb-2">
        <div class="text-[#666]">关联仪器</div>
        <div class="ml-auto flex items-center gap-2">
          <el-button size="small" @click="cancelDevice" :disabled="!selDevices.length">取消分配</el-button>
          <el-button size="small" type="primary" @click="openDeviceDialog">分配仪器</el-button>
        </div>
      </div>
      <ShowTable
        ref="deviceTbl"
        :columns="deviceColumns"
        :is-show-selection="true"
        :pagination-is-show="true"
        :get-list-api="deviceApi"
        @handleSelectionChange="rows => (selDevices.value = rows || [])"
      />
    </div>

    <Dialog_add_xzyqfp_xz ref="dlgGroup" @success="refreshGroups(true)" />
    <Dialog_add_xzyqfp_yq ref="dlgDevice" @success="refreshDevices(true)" />
  </div>
</template>

<script setup>
import { ref,watch } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'
import Dialog_add_xzyqfp_xz from './Dialog_add_xzyqfp_xz.vue'
import Dialog_add_xzyqfp_yq from './Dialog_add_xzyqfp_yq.vue'
import { xmsz_fpxz_getTableList, xmsz_fpxz_del, xmsz_fpyq_getTableList, xmsz_fpyq_del } from '@/api/server/xtsz/jyjcsjsz/jyjcsjsz'
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})

const groupTbl = ref(null)
const deviceTbl = ref(null)
const dlgGroup = ref(null)
const dlgDevice = ref(null)

let selGroups = ref([])
let selDevices = ref([])

const groupColumns = [
  { type: 'index', label: '序号', width: 70 },
  { prop: 'groupName', label: '小组名称', minWidth: 160 },
  { prop: 'defaultFlag', label: '是否缺省', width: 120 },
  { prop: 'defaultValue', label: '缺省值', width: 120 },
]

const deviceColumns = [
  { type: 'index', label: '序号', width: 70 },
  { prop: 'instrumentName', label: '仪器名称', minWidth: 160 },
  { prop: 'instrumentChannel', label: '通道号', minWidth: 120 },
]

const groupApi = async (params) => {
  const pageNum = params?.currentPage || 1
  const pageSize = params?.pageSize || 10
  const itemId = props.selectedId
  const keyword = ''
  const res = await xmsz_fpxz_getTableList({ pageNum, pageSize, keyword, itemId })
  return res
}
const deviceApi = async (params) => {
  const pageNum = params?.currentPage || 1
  const pageSize = params?.pageSize || 10
  const itemId = props.selectedId
  const keyword = ''
  const res = await xmsz_fpyq_getTableList({ pageNum, pageSize, keyword, itemId })
  return res
}

const refreshGroups = (reset=false) => groupTbl.value?.getList({}, reset)
const refreshDevices = (reset=false) => deviceTbl.value?.getList({}, reset)

const cancelGroup = async () => {
  if (!selGroups.value.length) return
  try {
    await ElMessageBox.confirm(`确定取消分配选中的 ${selGroups.value.length} 个小组？`, '二次确认', { type: 'warning' })
    const ids = selGroups.value.map(r => r.id)
    const res = await xmsz_fpxz_del({ ids })
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success('已取消分配')
      refreshGroups(true)
    }
  } catch (e) {}
}
const cancelDevice = async () => {
  if (!selDevices.value.length) return
  try {
    await ElMessageBox.confirm(`确定取消分配选中的 ${selDevices.value.length} 台仪器？`, '二次确认', { type: 'warning' })
    const ids = selDevices.value.map(r => r.id)
    const res = await xmsz_fpyq_del({ ids })
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success('已取消分配')
      refreshDevices(true)
    }
  } catch (e) {}
}

const openGroupDialog = () => dlgGroup.value?.open({ itemId: props.selectedId })
const openDeviceDialog = () => dlgDevice.value?.open({ itemId: props.selectedId })

watch(() => props.selectedId, () => {
  if (!props.selectedId) return
  refreshGroups()
  refreshDevices()
})
</script>

<style scoped></style>

