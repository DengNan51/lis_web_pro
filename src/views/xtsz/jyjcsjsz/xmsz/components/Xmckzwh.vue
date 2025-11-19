<template>
  <div class="h-full w-full flex flex-col">
    <!-- 顶部筛选 + 新增 -->
    <div class="flex items-center gap-2 mb-2">
      <el-select v-model="query.group" placeholder="全部小组" class="w-[160px]" clearable @change="refresh(true)">
        <el-option v-for="g in groupOptions" :key="g.value" :label="g.label" :value="g.value" />
      </el-select>
      <el-select v-model="query.sampleType" placeholder="全部样本类型" class="w-[160px]" clearable @change="refresh(true)">
        <el-option v-for="s in sampleTypeOptions" :key="s.value" :label="s.label" :value="s.value" />
      </el-select>
      <el-select v-model="query.instrument" placeholder="全部仪器" class="w-[180px]" clearable @change="refresh(true)">
        <el-option v-for="i in instrumentOptions" :key="i.value" :label="i.label" :value="i.value" />
      </el-select>
      <el-button type="primary" class="ml-auto" @click="openAdd">新增</el-button>
    </div>

    <ShowTable
      ref="tblRef"
      class="flex-1"
      :columns="columns"
      :pagination-is-show="true"
      :get-list-api="getListApi"
    />

    <Dialog_add_xmckzwh ref="dialogRef" :group-options="groupOptions" :sample-type-options="sampleTypeOptions" :instrument-options="instrumentOptions" @success="refresh(true)" />
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import ShowTable from '@/components/showTable/index.vue'
import Dialog_add_xmckzwh from './Dialog_add_xmckzwh.vue'

const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})

const tblRef = ref()
const dialogRef = ref()

const query = reactive({ group: '', sampleType: '', instrument: '' })

const groupOptions = [ { label: '化学发光', value: 'chemilum' }, { label: '生化', value: 'bio' } ]
const sampleTypeOptions = [ { label: '血清', value: 'serum' }, { label: '血浆', value: 'plasma' } ]
const instrumentOptions = [ { label: '罗氏cobase400', value: 'c400' }, { label: '迈瑞BS200', value: 'bs200' } ]

const columns = [
  { type: 'index', label: '序号', width: 70 },
  { prop: 'gender', label: '性别', width: 80 },
  { prop: 'ageLow', label: '年龄低值', width: 100 },
  { prop: 'ageHigh', label: '年龄高值', width: 100 },
  { prop: 'refLow', label: '参考低值', width: 100 },
  { prop: 'refHigh', label: '参考高值', width: 100 },
  { prop: 'criticalLow', label: '危急低值', width: 100 },
  { prop: 'criticalHigh', label: '危急高值', width: 100 },
  { prop: 'instrumentName', label: '仪器', minWidth: 140, showOverflowTooltip: true },
  { prop: 'sampleTypeName', label: '样本类型', width: 120 },
  { prop: 'groupName', label: '小组', width: 120 },
]

const MOCK = Array.from({ length: 15 }).map((_, i) => ({
  id: i + 1,
  gender: i % 2 === 0 ? '男' : '女',
  ageLow: 18,
  ageHigh: 60,
  refLow: 5,
  refHigh: 10,
  criticalLow: 2,
  criticalHigh: 20,
  instrument: i % 2 === 0 ? 'c400' : 'bs200',
  instrumentName: i % 2 === 0 ? '罗氏cobase400' : '迈瑞BS200',
  sampleType: i % 2 === 0 ? 'serum' : 'plasma',
  sampleTypeName: i % 2 === 0 ? '血清' : '血浆',
  group: i % 2 === 0 ? 'chemilum' : 'bio',
  groupName: i % 2 === 0 ? '化学发光' : '生化',
}))

const getListApi = async (params) => {
  let list = MOCK
  if (query.group) list = list.filter(r => r.group === query.group)
  if (query.sampleType) list = list.filter(r => r.sampleType === query.sampleType)
  if (query.instrument) list = list.filter(r => r.instrument === query.instrument)
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20)
  const records = list.slice(start, start + (params?.pageSize || 20))
  return { code: 200, data: { records, total: list.length } }
}

const refresh = (reset = false) => tblRef.value?.getList({}, reset)
const openAdd = () => dialogRef.value?.open({ itemId: props.selectedId })
</script>

<style scoped></style>

