<template>
  <div class="h-full w-full flex flex-col overflow-hidden min-h-0">
    <!-- 顶部：微生物列表 -->
    <div class="flex items-center justify-between pb-2">
      <el-input v-model="microbeQuery.keyword" placeholder="请输入你需要搜索的微生物名称" clearable @change="refreshMicrobe(true)" class="w-[360px]" />
      <div class="flex gap-2">
        <el-button type="primary" @click="relateMicrobe">关联微生物</el-button>
      </div>
    </div>
    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable
        ref="microbeRef"
        :columns="microbeColumns"
        :get-list-api="getMicrobeList"
        :pagination-is-show="true"
      />
    </div>

    <!-- 分页间距 -->
    <div class="py-3" />

    <!-- 下部：参考范围维护 -->
    <div class="flex items-center justify-between pb-2">
      <div class="flex gap-2 items-center">
        <el-input v-model="refQuery.keyword" placeholder="请输入你需要搜索微生物、抗生素" clearable @change="refreshRef(true)" class="w-[280px]" />
        <el-select v-model="refQuery.expType" class="w-[120px]" placeholder="MIC" @change="refreshRef(true)">
          <el-option label="MIC" value="MIC" />
          <el-option label="KB" value="KB" />
        </el-select>
        <el-select v-model="refQuery.sampleType" class="w-[140px]" placeholder="全部样本类型" clearable @change="refreshRef(true)">
          <el-option v-for="s in sampleTypeOptions" :key="s.value" :label="s.label" :value="s.value" />
        </el-select>
      </div>
      <div class="flex gap-2">
        <el-button @click="toggleEdit">{{ editable ? '收起编辑' : '展开编辑' }}</el-button>
        <el-button type="primary" @click="saveRef">保存</el-button>
        <el-button type="primary" @click="relateAtb">关联抗生素</el-button>
      </div>
    </div>

    <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
      <ShowTable
        ref="refRef"
        class="h-full"
        :columns="refColumns"
        :get-list-api="getRefList"
        :pagination-is-show="true"
      >
        <template #expType="{ row }">
          <el-select v-model="row.expType" class="w-full">
            <el-option label="MIC" value="MIC" />
            <el-option label="KB" value="KB" />
          </el-select>
        </template>
        <template #sampleType="{ row }">
          <el-select v-model="row.sampleType" class="w-full" clearable>
            <el-option v-for="s in sampleTypeOptions" :key="s.value" :label="s.label" :value="s.value" />
          </el-select>
        </template>
        <template #unit="{ row }">
          <el-input v-model="row.unit" />
        </template>
        <template #groupAbcu="{ row }">
          <el-input v-model="row.groupAbcu" />
        </template>
        <template #atbName="{ row }">
          <el-link type="primary">{{ row.atbName }}</el-link>
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'

const props = defineProps({ leftTableItem: { type: Object, default: () => ({}) } })

// 顶部微生物表
const microbeQuery = reactive({ keyword: '' })
const microbeColumns = [
  { type: 'index', label: '序号', width: 60 },
  { prop: 'name', label: '微生物名称', minWidth: 160 },
  { prop: 'abbr', label: '简称', width: 100 },
  { prop: 'genus', label: '菌属', width: 120 },
  { prop: 'gram', label: '革兰氏染色类型', minWidth: 140 },
  { prop: 'instrumentCode', label: '仪器代码', width: 120 },
  { prop: 'whonet', label: 'Whonet代码', width: 140 },
]

const microbesDB = reactive(
  Array.from({ length: 80 }).map((_, i) => ({
    id: i + 1,
    name: `微生物-${i + 1}`,
    abbr: `WSW${i + 1}`,
    genus: ['链球菌', '葡萄球菌', '埃希菌'][i % 3],
    gram: i % 2 === 0 ? '阳性' : '阴性',
    instrumentCode: `INS-${100 + i}`,
    whonet: `W-${1000 + i}`,
  }))
)

const microbeRef = ref()
const getMicrobeList = async (params) => {
  const page = params?.currentPage || 1
  const size = params?.pageSize || 20
  const kw = (params?.keyword ?? microbeQuery.keyword ?? '').trim().toLowerCase()
  const filtered = kw
    ? microbesDB.filter((r) => `${r.name}|${r.abbr}|${r.genus}|${r.gram}`.toLowerCase().includes(kw))
    : microbesDB
  const start = (page - 1) * size
  const records = filtered.slice(start, start + size)
  return { code: 200, data: { records, total: filtered.length } }
}
const refreshMicrobe = (reset = false) => microbeRef.value?.getList({ keyword: microbeQuery.keyword }, reset)

// 参考范围表
const sampleTypeOptions = [
  { label: '全部样本类型', value: '' },
  { label: '血液', value: '血液' },
  { label: '尿液', value: '尿液' },
  { label: '痰液', value: '痰液' },
]
const refQuery = reactive({ keyword: '', expType: 'MIC', sampleType: '' })
const editable = ref(true)

const refColumns = [
  { type: 'index', label: '序号', width: 60 },
  { prop: 'microbeName', label: '微生物名称', minWidth: 160 },
  { prop: 'expType', label: '药敏实验型', width: 120 },
  { prop: 'atbName', label: '抗生素名称', minWidth: 160 },
  { prop: 'atbType', label: '抗生素类别', width: 140 },
  { prop: 'sampleType', label: '样本类型', width: 140 },
  { prop: 'unit', label: '结果单位', width: 120 },
  { prop: 'groupAbcu', label: '报告组ABCU', width: 140 },
]

const refDB = reactive(
  Array.from({ length: 80 }).map((_, i) => ({
    id: i + 1,
    microbeName: ['大肠埃希菌', '肺炎克雷伯菌', '金黄色葡萄球菌'][i % 3],
    expType: 'MIC',
    atbName: ['阿莫西林', '头孢噻肟', '左氧氟沙星'][i % 3],
    atbType: ['β-内酰胺', '头孢菌素', '喹诺酮'][i % 3],
    sampleType: ['血液', '尿液', '痰液'][i % 3],
    unit: i % 2 === 0 ? 'mg/L' : 'μg/mL',
    groupAbcu: '',
  }))
)

const refRef = ref()
const getRefList = async (params) => {
  const page = params?.currentPage || 1
  const size = params?.pageSize || 20
  const kw = (params?.keyword ?? refQuery.keyword ?? '').trim().toLowerCase()
  const expType = params?.expType ?? refQuery.expType
  const sampleType = params?.sampleType ?? refQuery.sampleType
  let filtered = refDB.filter(
    (r) =>
      (!kw || `${r.microbeName}|${r.atbName}|${r.atbType}`.toLowerCase().includes(kw)) &&
      (!expType || r.expType === expType) &&
      (!sampleType || r.sampleType === sampleType)
  )
  const start = (page - 1) * size
  const records = filtered.slice(start, start + size)
  return { code: 200, data: { records, total: filtered.length } }
}
const refreshRef = (reset = false) => refRef.value?.getList({ keyword: refQuery.keyword, expType: refQuery.expType, sampleType: refQuery.sampleType }, reset)

// actions
const relateMicrobe = () => ElMessage.info('关联微生物（Mock）')
const relateAtb = () => ElMessage.info('关联抗生素（Mock）')
const toggleEdit = () => (editable.value = !editable.value)
const saveRef = () => {
  const payload = JSON.parse(JSON.stringify(refDB))
  console.debug('save CKFW payload:', payload)
  ElMessage.success('保存成功（Mock）')
  refreshRef()
}

// 切换左侧记录时刷新
watch(
  () => props.leftTableItem,
  () => {
    microbeQuery.keyword = ''
    refQuery.keyword = ''
    refreshMicrobe(true)
    refreshRef(true)
  },
  { deep: true }
)
</script>

<style scoped></style>

