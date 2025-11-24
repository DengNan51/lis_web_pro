<template>
  <el-dialog v-model="state.visible" title="设置项目与培养基关系" width="1100px" append-to-body destroy-on-close>
    <div class="flex flex-col gap-3">
      <!-- 顶部三块横向表格 -->
      <div class="grid grid-cols-12 gap-3">
        <!-- 项目名称/编码（占 4 列） -->
        <div class="col-span-4 border border-[#e5e6eb] rounded-md overflow-hidden">
          <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">项目名称/编码</div>
          <el-table
            ref="projTableRef"
            :data="projectList"
            height="350"
            border
            style="width: 100%"
            @selection-change="(rows)=> sel.projects = rows"
          >
            <el-table-column type="selection" width="46" align="center" />
            <el-table-column prop="projectName" label="项目名称" min-width="120" show-overflow-tooltip />
            <el-table-column prop="projectCode" label="项目编码" width="100" />
          </el-table>
        </div>

        <!-- 样本类型（占 3 列） -->
        <div class="col-span-3 border border-[#e5e6eb] rounded-md overflow-hidden">
          <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">样本类型名称</div>
          <el-table
            ref="sampleTableRef"
            :data="sampleTypeList"
            height="350"
            border
            style="width: 100%"
            @selection-change="(rows)=> sel.sampleTypes = rows"
          >
            <el-table-column type="selection" width="46" align="center" />
            <el-table-column prop="name" label="样本类型名称" min-width="120" />
          </el-table>
        </div>

        <!-- 培养基（占 5 列） -->
        <div class="col-span-5 border border-[#e5e6eb] rounded-md overflow-hidden">
          <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">培养基</div>
          <el-table
            ref="mediaTableRef"
            :data="mediaList"
            height="350"
            border
            style="width: 100%"
            @selection-change="(rows)=> sel.media = rows"
          >
            <el-table-column type="selection" width="46" align="center" />
            <el-table-column prop="name" label="培养基名称" min-width="120" show-overflow-tooltip />
            <el-table-column prop="type" label="培养基种类" width="110" />
            <el-table-column prop="temp" label="培养基温度" width="110" />
          </el-table>
        </div>
      </div>

      <!-- 其他设置（CustomForm） -->
      <div class="border border-[#e5e6eb] rounded-md">
        <div class="px-2 py-1 text-[13px] text-[#666] bg-[#f7f8fa]">设置其他</div>
        <div class="p-3">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="100px" />
        </div>
      </div>
    </div>

    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import CustomForm from '@/components/CustomForm/index.vue'

// 对外暴露：open(mode, row)
const state = reactive({ visible: false, mode: 'add' })
const emit = defineEmits(['success'])

// 三个表格的列表与勾选
const projTableRef = ref()
const sampleTableRef = ref()
const mediaTableRef = ref()

// mock 数据
const projectList = ref([
  { id: 1, projectName: '细菌', projectCode: '10010' },
  { id: 2, projectName: '血培养', projectCode: '20020' },
  { id: 3, projectName: '凝血', projectCode: '30030' },
])
const sampleTypeList = ref([
  { id: 'st1', name: '全血' },
  { id: 'st2', name: '血清' },
  { id: 'st3', name: '血浆' },
  { id: 'st4', name: '胸水' },
  { id: 'st5', name: '脑脊液' },
  { id: 'st6', name: '咽拭子' },
  { id: 'st7', name: '尿液' },
])
const mediaList = ref([
  { id: 'm1', name: 'cs1', type: '厌氧', temp: '35°' },
  { id: 'm2', name: 'cs2', type: '2', temp: '35°' },
  { id: 'm3', name: 'cs3', type: '好氧', temp: '37°' },
])

const sel = reactive({ projects: [], sampleTypes: [], media: [] })

// 表单
const formRef = ref()
const form = reactive({
  delayMinutes: '',
  autoReportMinutes: '60',
  isDefault: false,
  autoDesc: '',
  autoNote: ''
})

const formConfig = computed(() => [
  {
    type: 'input', label: '培养延时', prop: 'delayMinutes', span: 8,
    attrs: { placeholder: '单位（分钟）' }
  },
  { type: 'input', label: '自动报阳', prop: 'autoReportMinutes', span: 8 },
  { type: 'switch', label: '默认', prop: 'isDefault', span: 8 },
  { type: 'input', label: '自动培养描述', prop: 'autoDesc', span: 24 },
  { type: 'textarea', label: '自动培养备注', prop: 'autoNote', span: 24, attrs: { rows: 3 } }
])

const resetSelections = async () => {
  sel.projects = []
  sel.sampleTypes = []
  sel.media = []
  await nextTick()
  projTableRef.value?.clearSelection?.()
  sampleTableRef.value?.clearSelection?.()
  mediaTableRef.value?.clearSelection?.()
}

const pickByNameOrCode = (list, row, fields) => {
  // 在 list 中根据 row 的某些字段（名称/编码）进行匹配
  return list.filter((item) => fields.some((f) => {
    const a = String(item[f[0]] || '').toLowerCase()
    const b = String(row[f[1]] || '').toLowerCase()
    return a && b && a === b
  }))
}

const open = async (mode = 'add', row = {}) => {
  state.mode = mode
  state.visible = true
  // 表单
  form.delayMinutes = row.delayHours || ''
  form.autoReportMinutes = row.autoPositive ? '60' : ''
  form.isDefault = !!row.isDefault
  form.autoDesc = row.resultNote || ''
  form.autoNote = ''

  await nextTick()
  await resetSelections()

  if (mode === 'edit' && row) {
    // 预勾选：项目
    const projMatches = pickByNameOrCode(projectList.value, row, [ ['projectName','projectName'], ['projectCode','projectCode'] ])
    projMatches.forEach((r)=> projTableRef.value?.toggleRowSelection?.(r, true))

    // 预勾选：样本类型
    const stMatches = pickByNameOrCode(sampleTypeList.value, row, [ ['name','sampleType'] ])
    stMatches.forEach((r)=> sampleTableRef.value?.toggleRowSelection?.(r, true))

    // 预勾选：培养基
    const mMatches = pickByNameOrCode(mediaList.value, row, [ ['name','mediumName'] ])
    mMatches.forEach((r)=> mediaTableRef.value?.toggleRowSelection?.(r, true))
  }
}

const close = () => { state.visible = false }

const handleSave = async () => {
  await formRef.value?.validate?.()
  // 汇总数据
  const payload = {
    projects: sel.projects.map((x)=> ({ id: x.id, name: x.projectName, code: x.projectCode })),
    sampleTypes: sel.sampleTypes.map((x)=> ({ id: x.id, name: x.name })),
    media: sel.media.map((x)=> ({ id: x.id, name: x.name, type: x.type, temp: x.temp })),
    form: { ...form }
  }
  // mock 成功
  ElMessage.success('保存成功（Mock）')
  emit('success', payload)
  close()
}

defineExpose({ open })
</script>

<style scoped>
</style>

