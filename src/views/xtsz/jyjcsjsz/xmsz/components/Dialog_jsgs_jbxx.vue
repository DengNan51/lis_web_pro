<template>
  <el-dialog :model-value="visible" title="计算公式" width="1500px" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左侧：项目列表 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <el-input class="w-[260px]" v-model="keyword" placeholder="名称/编码/快捷码搜索" clearable @change="leftTbl?.getList({keyword: keyword.value}, true)" />
          <el-button type="primary" @click="leftTbl?.getList({keyword: keyword}, true)">查询</el-button>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable
            ref="leftTbl"
            class="flex-1"
            :columns="leftColumns"
            :pagination-is-show="true"
            :get-list-api="leftApi"
            :highlight-current-row="true"
          />
        </div>
      </div>

      <!-- 右侧：公式编辑区 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="text-[#666] mb-2">请在计算符号前后填写项目编码</div>
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig">
          <template #calcExpr>
            <el-input
              ref="exprInput"
              v-model="form.calcExpr"
              type="textarea"
              :rows="10"
              placeholder="(示例) EXP(2.38*ln([52301])+0.0626*ln([52800])-12)*100/(1+EXP(2.38*ln([52301])+0.0626*ln([52800])-12))"
              @click="rememberCaret"
              @keyup.native="rememberCaret"
            />
          </template>
        </CustomForm>
        <div class="mt-3">
          <div class="text-[#666] mb-2">快捷公式</div>
          <div class="flex gap-2 flex-wrap">
            <el-button v-for="q in quickList" :key="q.value" @click="applyQuick(q.value)">{{ q.name }}</el-button>
          </div>
        </div>
        <div class="mt-auto pt-3 text-right">
          <el-button type="primary" @click="handleConfirm">保存</el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick,onMounted } from 'vue'
import ShowTable from '@/components/showTable/index.vue'
import CustomForm from '@/components/CustomForm/index.vue'
import { ElMessage } from 'element-plus'
import { xmsz_getTableList,getFixedDictData } from '@/api/server/xtsz/jyjcsjsz/jyjcsjsz'

const emits = defineEmits(['save'])

const visible = ref(false)
const keyword = ref('')
const leftTbl = ref()
const formRef = ref()
const exprInput = ref()
let caretPos = 0

const form = reactive({ calcExpr: '' })
const formConfig = computed(() => [
  { type: 'slot', label: '公式', prop: 'calcExpr', span: 24 }
])

const leftColumns = [
  { prop: 'code', label: '项目编码', width: 120 },
  { prop: 'quickCode', label: '快捷码', width: 120,attrs: {valueKey: "value",labelKey: 'name'}},
  { prop: 'tname', label: '项目名称', minWidth: 160, showOverflowTooltip: true },
]

const quickList = ref([])

const leftApi = async (params) => {
  const pageNum = params?.currentPage || 1
  const pageSize = params?.pageSize || 10
  const res = await xmsz_getTableList({ pageNum, pageSize, keyword: keyword.value })
  return res
}

const rememberCaret = () => {
  const el = exprInput.value?.textarea
  if (!el) return
  caretPos = el.selectionStart || 0
}

const insertAtCaret = (text) => {
  const el = exprInput.value?.textarea
  if (!el) {
    form.calcExpr = (form.calcExpr || '') + text
    return
  }
  const start = el.selectionStart
  const end = el.selectionEnd
  const value = form.calcExpr || ''
  form.calcExpr = value.slice(0, start) + text + value.slice(end)
  nextTick(() => {
    const pos = start + text.length
    el.setSelectionRange(pos, pos)
    el.focus()
  })
}



const applyQuick = (expr) => {
  form.calcExpr = expr
}

const handleConfirm = () => {
    console.log('123',form.calcExpr)
  emits('save', form.calcExpr)
  ElMessage.success('已填入计算公式')
  visible.value = false
}

const open = (initialExpr = '') => {
  form.calcExpr = initialExpr || ''
  keyword.value = ''
  visible.value = true
  nextTick(() => leftTbl.value?.getList({keyword: keyword.value}, true))
}
const onClose = () => { visible.value = false }

const getDictData = async () => {
  const res = await getFixedDictData(['RomaFormulaEnum'])
  quickList.value = res.data.RomaFormulaEnum
}

onMounted(() => {
  leftTbl.value?.getList({keyword: keyword.value}, true)
  getDictData()
})
defineExpose({ open })
</script>

<style scoped>
:deep(.el-dialog__body){
  overflow: hidden;
}
</style>
