<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-21 11:07:19
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-28 11:33:28
 * @FilePath: \lis_web\src\views\wsw\wswjcsjsz\wswjygc\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧列表 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="检验过程名称/编码" clearable @change="refreshTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #status="{ row }">
             <el-tag :type="row.status === 1 ? 'success' : 'danger'">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧详情 -->
      <div class="h-full w-[50vw] border border-[#e5e6eb] border-solid p-[12px] pt-[6px] border-l-[2px] border-l-[#f2f3f5] flex flex-col min-h-0">
        <div class="flex items-center px-1 pb-3">
          <el-tabs v-model="activeTab" class="flex-1">
            <el-tab-pane label="检验过程基本信息" name="Jbxx" />
            <el-tab-pane label="默认项" name="Mrx" />
            <el-tab-pane label="常用项默认值" name="Cyxmrz" />
          </el-tabs>
        </div>
        <div class="flex-1 min-h-0">
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <component :is="compMap[activeTab]" :key="activeTab" :leftTableItem="selectedRow" :selectedId="selectedRow.id" ref="rightRef" @save="refreshTable"/>
          </template>
          <template v-else>
            <el-empty description="请选择左侧记录" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import ShowTable from '@/components/showTable/index.vue'
import Jbxx from './components/Jbxx.vue'
import Mrx from './components/Mrx.vue'
import Cyxmrz from './components/Cyxmrz.vue'
import {wswjygc_getTableList}from '@/api/server/wsw/wswjcsz/wswjcsz.js'
// 父级可传入树id
const props = defineProps({ typeId: { type: [String, Number], default: '' } })
const currentTypeId = ref(props.typeId)

const query = reactive({ keyword: '' })
const tableRef = ref()
const selectedRow = ref(null)
const isAdding = ref(false)
const activeTab = ref('Jbxx')
const rightRef = ref()

const compMap = { Jbxx, Mrx, Cyxmrz }

// 列定义
const columns = [
  { prop: 'process', label: '微生物检验过程', minWidth: 140, showOverflowTooltip: true },
  { prop: 'code', label: '编码', width: 120 },
  { prop: 'tname', label: '显示名称', minWidth: 140, showOverflowTooltip: true },
  { prop: 'prevProcessName', label: '上检验过程', width: 120 },
  { prop: 'tsort', label: '显示顺序', width: 100 },
  { prop: 'status', label: '是否启用', width: 100,},
]

// 调用真实接口
const getListApi = async (params) => {
  const res = await wswjygc_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: params?.keyword || query.keyword || ''
  })
 
    return res
 
}

const refreshTable = (reset = false) => tableRef.value?.getList({ keyword: query.keyword, typeId: currentTypeId.value }, reset)

const onRowClick = (row) => {
  selectedRow.value = row
  isAdding.value = false
}
onMounted(() => refreshTable(true))
</script>

<style scoped>
</style>

