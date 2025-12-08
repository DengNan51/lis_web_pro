<template>
  <div class="h-full w-full flex overflow-hidden bg-white">
    <!-- 左侧区域 -->
    <div class="w-[45%] h-full flex flex-col overflow-hidden border-r border-[#e5e6eb] p-3">
      <!-- 上方：冰箱列表 -->
      <div class="flex-1 flex flex-col overflow-hidden border border-[#e5e6eb] rounded-md p-3 mb-3">
        <div class="flex justify-between items-center gap-2 mb-3">
          <el-button type="primary" @click="openSampleLocationDialog">样本位置查询</el-button>
          <el-input class="w-[200px]" v-model="query.keyword" placeholder="按生物名称/简称/简码" clearable @keyup.enter="refreshFreezerTable(true)" />
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable
            ref="freezerTableRef"
            :columns="freezerColumns"
            :highlight-current-row="true"
            :pagination-is-show="true"
            :get-list-api="getFreezerListApi"
            @handleCurrentChange="onFreezerRowClick"
          />
        </div>
      </div>

      <!-- 下方：生化冰箱试管架列表 -->
      <div class="flex-1 flex flex-col overflow-hidden border border-[#e5e6eb] rounded-md p-3">
        <div class="flex items-center gap-2 mb-3">
          <div class="flex items-center">
          <span class="font-semibold text-[14px] mr-3">生化冰箱试管架列表</span>
          <el-input class="w-[200px]" v-model="sampleQuery.keyword" placeholder="按生物名称/简称/简码" clearable @keyup.enter="refreshFreezerTable(true)" />
          </div>
          <div class="ml-auto flex gap-2">
            <el-button type="primary" @click="openSampleStoreDialog">样本存入</el-button>
            <el-button type="danger" @click="handleDestroySample">销毁</el-button>
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable
            ref="rackTableRef"
            :columns="rackColumns"
            :highlight-current-row="true"
            :pagination-is-show="true"
            :get-list-api="getRackListApi"
            @handleCurrentChange="onRackRowClick"
          />
        </div>
      </div>
    </div>

    <!-- 右侧区域 -->
    <div v-if="selectedRack" class="flex-1 h-full flex overflow-hidden p-3 pl-[0px]">
      <!-- 右侧左边：样本位置网格 -->
      <div class="w-2/5 h-full flex flex-col overflow-hidden pr-3">
        <div class="flex-1 overflow-auto border border-[#e5e6eb] rounded-md p-1.5">
          <div class="grid gap-2" :style="gridStyle">
            <div
              v-for="(item, index) in samplePositions"
              :key="index"
              class="sample-cell cursor-pointer"
              :class="getSampleCellClass(item)"
              @click="onSampleCellClick(item, index)"
            >
              {{ index + 1 }}
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧右边：操作按钮和使用情况表格 -->
      <div class="flex-1 h-full flex flex-col overflow-hidden">
        <div class="flex items-center gap-2 mb-3">
          <el-button type="primary" @click="openTakeOutDialog">取出样本</el-button>
          <el-button type="warning" @click="openReStoreDialog">再存入</el-button>
          <el-button type="info" @click="openOperationLogDialog">操作记录</el-button>
          <el-button type="danger" @click="handleDestroyRight">销毁</el-button>
        </div>
        <div class="flex-1 min-h-0 border border-[#e5e6eb] rounded-md overflow-hidden">
          <ShowTable
            ref="usageTableRef"
            :columns="usageColumns"
            :highlight-current-row="true"
            :pagination-is-show="false"
            :get-list-api="getUsageListApi"
          />
        </div>
      </div>
    </div>

    <!-- 样本位置查询弹框 -->
    <YbwzccDialog v-model="sampleLocationDialogVisible" />

    <!-- 样本存入弹框 -->
    <YbcrDialog v-model="sampleStoreDialogVisible" @confirm="handleStoreConfirm" />

    <!-- 取出样本弹框 -->
    <QcybDialog v-model="takeOutDialogVisible" @confirm="handleTakeOutConfirm" />

    <!-- 再存入弹框 -->
    <ZcrDialog v-model="reStoreDialogVisible" @confirm="handleReStoreConfirm" />

    <!-- 操作记录弹框 -->
    <CzjlDialog v-model="operationLogDialogVisible" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import ShowTable from '@/components/showTable/index.vue'
import YbwzccDialog from './components/ybwzcc_dialog.vue'
import YbcrDialog from './components/ybcr_dialog.vue'
import QcybDialog from './components/qcyb_dialog.vue'
import ZcrDialog from './components/zcr_dialog.vue'
import CzjlDialog from './components/czjl_dialog.vue'

// 查询条件
const query = reactive({ keyword: '' })
const sampleQuery = reactive({ keyword: '' })

// 表格引用
const freezerTableRef = ref()
const rackTableRef = ref()
const usageTableRef = ref()

// 选中行
const selectedFreezer = ref(null)
const selectedRack = ref(null)
const selectedSampleCell = ref(null)

// 冰箱表格列配置
const freezerColumns = [
  { prop: 'bxmc', label: '冰箱名称', minWidth: 100 },
  { prop: 'kczjs', label: '可存架子数', width: 100 },
  { prop: 'yczjs', label: '已存架子数', width: 100 },
  { prop: 'sfqy', label: '是否启用', width: 80 }
]

// 试管架表格列配置
const rackColumns = [
  { prop: 'zt', label: '状态', width: 80 },
  { prop: 'ccybsl', label: '已存标样本数量', width: 120 },
  { prop: 'sgjbm', label: '试管架编码', minWidth: 100 },
  { prop: 'sgjmc', label: '试管架名称', minWidth: 100 },
  { prop: 'jzlx', label: '架子类型', width: 100 },
  { prop: 'ccsj', label: '存储时间', width: 100 },
]

// 样本使用情况表格列配置
const usageColumns = [
  { prop: 'zt', label: '状态', width: 80 },
  { prop: 'tmbh', label: '条码号', minWidth: 100 },
  { prop: 'crrq', label: '存入日期', minWidth: 100 },
  { prop: 'ybh', label: '样本号', minWidth: 80 },
  { prop: 'jyrq', label: '检验日期', minWidth: 100 },
  { prop: 'jyxz', label: '检验小组', width: 80 }
]

// 冰箱列表API
const getFreezerListApi = async (params) => {
  // TODO: 替换为真实接口
  const mockData = [
    { xh: 1, bxmc: '生化冰箱', kczjs: 10, yczjs: 2, sfqy: '是' }
  ]
  return { code: 200, data: { records: mockData, total: mockData.length } }
}

// 试管架列表API
const getRackListApi = async (params) => {
  // TODO: 替换为真实接口
  if (!selectedFreezer.value) {
    return { code: 200, data: { records: [], total: 0 } }
  }
  const mockData = [
    { xh: 1, zt: '待存', ccybsl: 2, sgjbm: 'xx', sgjmc: '生化试管架2', jzlx: '10x10' },
    { xh: 2, zt: '存满', ccybsl: 100, sgjbm: 'xx', sgjmc: '生化试管架1', jzlx: '10x10' }
  ]
  return { code: 200, data: { records: mockData, total: mockData.length } }
}

// 样本使用情况列表API
const getUsageListApi = async (params) => {
  // TODO: 替换为真实接口
  const mockData = []
  const total = selectedRack.value ? 100 : 0
  for (let i = 1; i <= total; i++) {
    mockData.push({
      wz: i,
      zt: i <= 2 ? '在存' : '未使用',
      tmbh: '',
      crrq: '',
      ybh: '',
      jyrq: '',
      jyxz: ''
    })
  }
  return { code: 200, data: { records: mockData, total: mockData.length } }
}

// 样本位置网格数据
const samplePositions = computed(() => {
  if (!selectedRack.value || !selectedRack.value.jzlx) {
    return []
  }
  // 解析架子类型，如 "10x10" -> 100个位置
  const match = selectedRack.value.jzlx.match(/(\d+)x(\d+)/i)
  if (match) {
    const rows = parseInt(match[1])
    const cols = parseInt(match[2])
    const total = rows * cols
    const positions = []
    for (let i = 0; i < total; i++) {
      positions.push({
        index: i,
        status: i < 2 ? 'occupied' : 'empty' // 模拟前2个已占用
      })
    }
    return positions
  }
  return []
})

// 网格样式 - 固定每行5个
const gridStyle = computed(() => {
  return { gridTemplateColumns: 'repeat(5, 1fr)' }
})

// 获取样本格子样式类
const getSampleCellClass = (item) => {
  if (item.status === 'occupied') {
    return 'sample-cell-occupied'
  }
  return 'sample-cell-empty'
}

// 点击冰箱行
const onFreezerRowClick = async (row) => {
  selectedFreezer.value = row
  selectedRack.value = null
  await rackTableRef.value?.getList({}, true)
  nextTick(() => {
    const tableData = rackTableRef.value?.tableData
    if (tableData && tableData.length > 0) {
      rackTableRef.value?.elTableRef?.setCurrentRow(tableData[0])
      selectedRack.value = tableData[0]
      usageTableRef.value?.getList({}, true)
    }
  })
}

// 点击试管架行
const onRackRowClick = (row) => {
  selectedRack.value = row
  usageTableRef.value?.getList({}, true)
}

// 点击样本格子
const onSampleCellClick = (item, index) => {
  console.log(item,'itemmmm');
  selectedSampleCell.value = { ...item, index }
}

// 刷新冰箱表格
const refreshFreezerTable = (reset = false) => {
  freezerTableRef.value?.getList({ keyword: query.keyword }, reset)
}


// 刷新试管架表格
const refreshRackTable = (reset = false) => {
   rackTableRef.value?.getList({keyword:sampleQuery.keyword}, reset)
}
// 销毁样本（左下表格旁边的销毁按钮）
const handleDestroySample = () => {
  console.log('销毁样本 - 左侧下表格', selectedRack.value)
}

// 销毁样本（右侧销毁按钮）
const handleDestroyRight = () => {
  console.log('销毁样本 - 右侧', selectedSampleCell.value)
}

// ========== 样本位置查询弹框 ==========
const sampleLocationDialogVisible = ref(false)
const openSampleLocationDialog = () => {
  sampleLocationDialogVisible.value = true
}

// ========== 样本存入弹框 ==========
const sampleStoreDialogVisible = ref(false)
const openSampleStoreDialog = () => {
  sampleStoreDialogVisible.value = true
}
const handleStoreConfirm = (data) => {
  console.log('样本存入', data)
  // TODO: 实现存入逻辑
}

// ========== 取出样本弹框 ==========
const takeOutDialogVisible = ref(false)
const openTakeOutDialog = () => {
  takeOutDialogVisible.value = true
}
const handleTakeOutConfirm = (data) => {
  console.log('取出样本', data)
  // TODO: 实现取出逻辑
}

// ========== 再存入弹框 ==========
const reStoreDialogVisible = ref(false)
const openReStoreDialog = () => {
  reStoreDialogVisible.value = true
}
const handleReStoreConfirm = (data) => {
  console.log('再存入', data)
  // TODO: 实现再存入逻辑
}

// ========== 操作记录弹框 ==========
const operationLogDialogVisible = ref(false)
const openOperationLogDialog = () => {
  operationLogDialogVisible.value = true
}

onMounted(() => {
  refreshFreezerTable(true)
})
</script>

<style scoped lang="scss">
.sample-cell {
  display: flex;
  width: 44px;
  height: 44px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  user-select: none;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
  text-align: center;
}

.sample-cell-occupied {
  border: 1px solid #FFECB6;
  background: radial-gradient(32.23% 46.98% at 50.58% 9.03%, #FFF 0%, rgba(255, 255, 255, 0.00) 100%), 
              linear-gradient(315deg, rgba(255, 255, 255, 0.00) 73.79%, rgba(255, 255, 255, 0.50) 97.06%), 
              linear-gradient(77deg, rgba(255, 255, 255, 0.00) 69.8%, rgba(255, 255, 255, 0.50) 87.78%), 
              linear-gradient(3deg, #FFF9ED 2.11%, #FFD580 122.48%, #FFD580 124.31%);
  box-shadow: 0 4px 4px 0 rgba(129, 108, 0, 0.10), 0 4px 4px 0 rgba(255, 129, 18, 0.20) inset;
  color: rgba(0, 0, 0, 0.90);
}

.sample-cell-empty {
  border: 1px solid #dcdfe6;
  background: #fff;
  color: #606266;
  // &:hover {
  //   border-color: #409EFF;
  // }
}
</style>