<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 16:41:38
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-19 16:50:04
 * @FilePath: \lis_web\src\views\xtsz\jyjcsjsz\xmsz\components\Dialog_add_zhxm.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog :model-value="visible" title="添加关联项目" width="80%" :close-on-click-modal="false" @close="onClose">
    <div class="h-[60vh] flex gap-3 min-w-0 overflow-hidden">
      <!-- 左：已关联项目 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 min-w-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="text-[#666]">{{ leftTitle }}</div>
          <div class="ml-auto flex items-center gap-2">
            <el-button @click="resetLeft">重置</el-button>
            <el-button type="primary" @click="saveLeft">保存</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable
            ref="leftTbl"
            class="flex-1"
            :columns="leftColumns"
            :is-show-selection="true"
            :pagination-is-show="true"
            :get-list-api="leftApi"
            @handleSelectionChange="onLeftSelection"
          />
        </div>
      </div>

      <!-- 中间按钮 -->
      <div class="w-[80px] flex flex-col items-center justify-center gap-3">
        <el-button type="primary" @click="moveToLeft" :disabled="!rightSel.length">< 加入</el-button>
        <el-button type="primary" @click="moveToRight" :disabled="!leftSel.length" style="margin-left: 0;">移除 ></el-button>
      </div>

      <!-- 右：全部项目 -->
      <div class="flex-1 h-full border border-[#e5e6eb] rounded-md p-3 min-h-0 flex flex-col">
        <div class="flex items-center gap-2 mb-2">
          <div class="ml-auto flex items-center gap-2">
            <el-input class="w-[280px]" v-model="rightKeyword" placeholder="项目名称/编码/英文名称" clearable @change="$refs.rightTbl?.getList({}, true)" />
            <el-button type="primary" @click="$refs.rightTbl?.getList({}, true)">查询</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0 overflow-auto">
          <ShowTable
            ref="rightTbl"
            class="flex-1"
            :columns="rightColumns"
            :is-show-selection="true"
            :pagination-is-show="true"
            :get-list-api="rightApi"
            @handleSelectionChange="onRightSelection"
          />
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, nextTick, computed } from 'vue'
import { ElMessage } from 'element-plus'
import ShowTable from '@/components/showTable/index.vue'

const props = defineProps({
  itemId: { type: [String, Number], default: null },
  itemName: { type: String, default: '' },
})
const emits = defineEmits(['success'])

const visible = ref(false)
const leftTbl = ref(null)
const rightTbl = ref(null)

const leftTitle = computed(() => (props.itemName ? `${props.itemName} 关联项目` : '已关联项目'))

// 搜索
const leftKeyword = ref('')
const rightKeyword = ref('')

// 列配置
const leftColumns = [
  { prop: 'code', label: '项目编码', width: 120 },
  { prop: 'name', label: '项目名称', minWidth: 160 },
  { prop: 'en', label: '英文名称', minWidth: 120 },
  { prop: 'abbr', label: '简称', width: 100 },
]
const rightColumns = [
  { prop: 'code', label: '项目编码', width: 120 },
  { prop: 'name', label: '项目名称', minWidth: 160 },
  { prop: 'en', label: '英文名称', minWidth: 120 },
  { prop: 'abbr', label: '简称', width: 100 },
]

// 数据源（Mock）
const leftData = ref([])
const leftBackup = ref([])
const rightData = ref([])

const leftApi = async (params) => {
  const kw = (leftKeyword.value || '').toLowerCase()
  const filtered = leftData.value.filter(r => !kw || r.name.toLowerCase().includes(kw) || r.en.toLowerCase().includes(kw) || r.code.toLowerCase().includes(kw))
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10)
  return { code: 200, data: { records: filtered.slice(start, start + (params?.pageSize || 10)), total: filtered.length } }
}
const rightApi = async (params) => {
  const kw = (rightKeyword.value || '').toLowerCase()
  const filtered = rightData.value.filter(r => !kw || r.name.toLowerCase().includes(kw) || r.en.toLowerCase().includes(kw) || r.code.toLowerCase().includes(kw))
  const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10)
  return { code: 200, data: { records: filtered.slice(start, start + (params?.pageSize || 10)), total: filtered.length } }
}

// 勾选
const leftSel = ref([])
const rightSel = ref([])
const onLeftSelection = (rows) => (leftSel.value = rows || [])
const onRightSelection = (rows) => (rightSel.value = rows || [])

// 转移
const moveToLeft = () => {
  if (!rightSel.value.length) return
  const ids = new Set(rightSel.value.map(r => r.id))
  const moved = rightData.value.filter(r => ids.has(r.id))
  rightData.value = rightData.value.filter(r => !ids.has(r.id))
  leftData.value = [...leftData.value, ...moved]
  rightSel.value = []
  nextTick(() => {
    rightTbl.value?.getList({}, true)
    leftTbl.value?.getList({}, true)
  })
}
const moveToRight = () => {
  if (!leftSel.value.length) return
  const ids = new Set(leftSel.value.map(r => r.id))
  const moved = leftData.value.filter(r => ids.has(r.id))
  leftData.value = leftData.value.filter(r => !ids.has(r.id))
  rightData.value = [...rightData.value, ...moved]
  leftSel.value = []
  nextTick(() => {
    rightTbl.value?.getList({}, true)
    leftTbl.value?.getList({}, true)
  })
}

// 重置与保存
const resetLeft = () => {
  leftData.value = [...leftBackup.value]
  nextTick(() => leftTbl.value?.getList({}, true))
}
const saveLeft = async () => {
  // TODO: 保存 leftData.value 作为组合项目的子项
  leftBackup.value = [...leftData.value]
  ElMessage.success('保存成功（Mock）')
  emits('success')
}

// 打开
const open = () => {
  // mock: 左侧已关联若干，右侧可选若干
  leftData.value = Array.from({ length: 5 }).map((_, i) => ({ id: i + 100, code: `AL${String(i + 1).padStart(4, '0')}`, name: `已关联项目${i + 1}`, en: `LE${i + 1}`, abbr: `AB${i + 1}` }))
  leftBackup.value = [...leftData.value]
  rightData.value = Array.from({ length: 30 }).map((_, i) => ({ id: i + 1, code: `BH${String(i + 1).padStart(4, '0')}`, name: `项目${i + 1}`, en: `EN${i + 1}`, abbr: `AB${i + 1}` }))
  visible.value = true
  nextTick(() => {
    leftTbl.value?.getList({}, true)
    rightTbl.value?.getList({}, true)
  })
}
const onClose = () => { visible.value = false }

defineExpose({ open })
</script>

<style scoped>
:deep(.el-dialog__body) { overflow: hidden; }
</style>

