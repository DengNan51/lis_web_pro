<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-18 15:14:50
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-26 14:32:37
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Xmckzwh.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col">
    <!-- 顶部筛选 + 新增 -->
    <div class="flex items-center gap-2 mb-2 whitespace-nowrap">
      <span>小组</span>
      <el-select v-model="query.group" placeholder="全部小组" class="w-[160px]" clearable @change="refresh(true)">
        <el-option v-for="g in groupOptions" :key="g.value" :label="g.label" :value="g.value" />
      </el-select>
      <span>样本类型</span>
      <el-select v-model="query.sampleType" placeholder="全部样本类型" class="w-[160px]" clearable @change="refresh(true)">
        <el-option v-for="s in sampleTypeOptions" :key="s.value" :label="s.label" :value="s.value" />
      </el-select>
      <span>仪器</span>
      <el-select v-model="query.instrument" placeholder="全部仪器" class="w-[180px]" clearable @change="refresh(true)">
        <el-option v-for="i in instrumentOptions" :key="i.value" :label="i.label" :value="i.value" />
      </el-select>
      <!-- 查询 -->
      <el-button type="primary" @click="refresh(true)">查询</el-button>
      <!-- 重置 -->
      <el-button @click="resetQuery">重置</el-button>
    </div>
    <div class="flex items-center justify-start mb-[12px] gap-2">
      <el-button type="primary" @click="openAdd">新增</el-button>
    </div>

    <ShowTable
      ref="tblRef"
      class="flex-1"
      :columns="columns"
      :pagination-is-show="true"
      :get-list-api="getListApi"
    />

    <Dialog_add_xmckzwh ref="dialogRef" :selectedId="props.selectedId" @success="refresh(true)" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import ShowTable from '@/components/showTable/index.vue'
import Dialog_add_xmckzwh from './Dialog_add_xmckzwh.vue'
import { xmsz_xmckzwh_getTableList, getFixedDictData } from '@/api/server/xtsz/jyjcsjsz/jyjcsjsz'
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) },
})

const tblRef = ref()
const dialogRef = ref()

const query = reactive({ group: '', sampleType: '', instrument: '' })

const groupOptions = ref([])
const sampleTypeOptions = ref([])
const instrumentOptions = ref([])

const columns = [
  { prop: 'sex', label: '性别', width: 80 },
  { prop: 'ageLow', label: '年龄低值', width: 100 },
  { prop: 'ageHigh', label: '年龄高值', width: 100 },
  { prop: 'refLow', label: '参考低值', width: 100 },
  { prop: 'refHigh', label: '参考高值', width: 100 },
  { prop: 'refQualitative', label: '定性参考值', width: 120 },
  { prop: 'criticalLow', label: '危急低值', width: 100 },
  { prop: 'criticalHigh', label: '危急高值', width: 100 },
  { prop: 'instrumentName', label: '仪器', minWidth: 140, showOverflowTooltip: true },
  { prop: 'sampleType', label: '样本类型', width: 120 },
  { prop: 'groupName', label: '小组', width: 120 },
]

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1
  const pageSize = params?.pageSize || 20
  const keyword = ''
  const itemId = props.selectedId
  const groupId = query.group || undefined
  const sampleType = query.sampleType || undefined
  const instrument = query.instrument || undefined
  const res = await xmsz_xmckzwh_getTableList({ pageNum, pageSize, keyword, itemId, groupId, sampleType, instrument })
  return res
}

const refresh = (reset = false) => tblRef.value?.getList({ ...query }, reset)
const openAdd = () => dialogRef.value?.open({ itemId: props.selectedId })
const resetQuery = () => {
  query.group = ''
  query.sampleType = ''
  query.instrument = ''
  refresh(true)
}

onMounted(async () => {
  try {
    const dict = await getFixedDictData(['GroupEnum','SampleTypeEnum','InstrumentEnum'])
    const d = dict?.data || {}
    groupOptions.value = (d.GroupEnum || []).map(x => ({ label: x.name, value: x.id }))
    sampleTypeOptions.value = (d.SampleTypeEnum || []).map(x => ({ label: x.name, value: x.id }))
    instrumentOptions.value = (d.InstrumentEnum || []).map(x => ({ label: x.name, value: x.id }))
  } catch (e) {}
  refresh(true)
})
</script>

<style scoped></style>

