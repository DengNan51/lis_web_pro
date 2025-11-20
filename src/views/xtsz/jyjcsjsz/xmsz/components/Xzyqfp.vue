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
        @handleSelectionChange="rows => (selGroups = rows || [])"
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
        @handleSelectionChange="rows => (selDevices = rows || [])"
      />
    </div>

    <Dialog_add_xzyqfp_xz ref="dlgGroup" @success="refreshGroups(true)" />
    <Dialog_add_xzyqfp_yq ref="dlgDevice" @success="refreshDevices(true)" />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'
import Dialog_add_xzyqfp_xz from './Dialog_add_xzyqfp_xz.vue'
import Dialog_add_xzyqfp_yq from './Dialog_add_xzyqfp_yq.vue'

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
  { prop: 'isDefaultDesc', label: '是否缺省', width: 120 },
  { prop: 'defaultValue', label: '缺省值', width: 120 },
  { prop: 'assignTime', label: '分配时间', minWidth: 160 },
]

const deviceColumns = [
  { type: 'index', label: '序号', width: 70 },
  { prop: 'deviceName', label: '仪器名称', minWidth: 160 },
  { prop: 'channel', label: '通道号', minWidth: 120 },
  { prop: 'workGroup', label: '工作小组', minWidth: 120 },
  { prop: 'assignTime', label: '分配时间', minWidth: 160 },
]

// Mock 数据
const GROUPS = Array.from({ length: 8 }).map((_, i) => ({
  id: i + 1,
  groupName: ['化学发光','生化','免疫'][i % 3],
  isDefault: i % 2 === 0,
  isDefaultDesc: i % 2 === 0 ? '是' : '否',
  defaultValue: i % 2 === 0 ? '默认值' : '',
  assignTime: '2025-11-19 10:00:00',
}))
const DEVICES = Array.from({ length: 8 }).map((_, i) => ({
  id: i + 1,
  deviceName: ['罗氏cobas','迈瑞BS'][i % 2],
  channel: i % 2 === 0 ? '白细胞' : 'Hb',
  workGroup: ['WBC','BIO'][i % 2],
  assignTime: '2025-11-19 10:00:00',
}))

const groupApi = async (params) => {
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10)
  return { code: 200, data: { records: GROUPS.slice(start, start + (params?.pageSize || 10)), total: GROUPS.length } }
}
const deviceApi = async (params) => {
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10)
  return { code: 200, data: { records: DEVICES.slice(start, start + (params?.pageSize || 10)), total: DEVICES.length } }
}

const refreshGroups = (reset=false) => groupTbl.value?.getList({}, reset)
const refreshDevices = (reset=false) => deviceTbl.value?.getList({}, reset)

const cancelGroup = async () => {
  if (!selGroups.value.length) return
  try {
    await ElMessageBox.confirm(`确定取消分配选中的 ${selGroups.value.length} 个小组？`, '二次确认', { type: 'warning' })
    // TODO: 调用删除接口
    ElMessage.success('已取消分配（Mock）')
    refreshGroups(true)
  } catch (e) {}
}
const cancelDevice = async () => {
  if (!selDevices.value.length) return
  try {
    await ElMessageBox.confirm(`确定取消分配选中的 ${selDevices.value.length} 台仪器？`, '二次确认', { type: 'warning' })
    // TODO: 调用删除接口
    ElMessage.success('已取消分配（Mock）')
    refreshDevices(true)
  } catch (e) {}
}

const openGroupDialog = () => dlgGroup.value?.open({ itemId: props.selectedId })
const openDeviceDialog = () => dlgDevice.value?.open({ itemId: props.selectedId })

</script>

<style scoped></style>

