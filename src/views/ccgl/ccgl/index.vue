<template>
  <div class="h-full w-full flex overflow-hidden bg-white">
    <!-- 左侧区域 -->
    <div class="w-[45%] h-full flex flex-col overflow-hidden border-0 border-r-[1px] border-solid border-[#E7E7E7] py-3">
      <!-- 上方：冰箱列表 -->
      <div class="flex-1 flex flex-col overflow-hidden border border-[#e5e6eb] rounded-md p-3 mb-3">
        <div class="flex justify-between items-center gap-2 mb-3">
          <el-input class="w-[200px]" v-model="query.keyword" placeholder="冰箱名称/简称/简码" clearable @keyup.enter="refreshFreezerTable(true)" />
          <el-button type="primary" @click="openSampleLocationDialog">样本位置查询</el-button>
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
      <div class="flex-1 flex flex-col overflow-hidden border border-[#e5e6eb] rounded-md px-3">
        <div class="flex items-center gap-2 mb-3">
          <div class="flex items-center">
          <span class="font-semibold text-[14px] mr-3">{{selectedFreezer?.tname}}试管架列表</span>
          <el-input class="w-[200px]" v-model="sampleQuery.keyword" placeholder="试管架名称/简称/简码" clearable @keyup.enter="refreshRackTable(true)" />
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
    <div v-if="selectedRack" class="flex flex-1 flex-col h-full overflow-hidden p-3 pl-[0px]">
      <!-- 右侧左边：样本位置网格 -->
      <div class="flex flex-1 flex-col overflow-hidden p-3 mb-3">
        <div class="flex-1 overflow-auto border border-[#e5e6eb] rounded-md">
          <div class="grid gap-2 m-auto w-fit min-h-full place-content-center" :style="gridStyle">
            <div
              v-for="(item, index) in samplePositions"
              :key="index"
              class="sample-cell cursor-pointer"
              :class="[getSampleCellClass(item), { 'sample-cell-selected': selectedSampleCell?.index === index }]"
              @click="onSampleCellClick(item, index)"
            >
              {{ index + 1 }}
            </div>
          </div>
        </div>
      </div>

      <!-- 右侧右边：操作按钮和使用情况表格 -->
      <div class="flex-1 flex flex-col overflow-hidden p-3">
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
            :indexType="false"
            @handleCurrentChange="onUsageRowClick"
          />
        </div>
      </div>
    </div>

    <!-- 样本位置查询弹框 -->
    <YbwzccDialog v-model="sampleLocationDialogVisible" />

    <!-- 样本存入弹框 -->
    <YbcrDialog 
      v-model="sampleStoreDialogVisible" 
      :tubeRackId="selectedRack?.id" 
      :selectedRackIndex="selectedSampleCell?.rackIndex || 0"
      :detailList="rackDetailData.detailList"
      @confirm="handleStoreConfirm"
      @selectPosition="handleSelectPosition"
    />

    <!-- 取出样本弹框 -->
    <QcybDialog v-model="takeOutDialogVisible" @confirm="handleTakeOutConfirm" />

    <!-- 再存入弹框 -->
    <ZcrDialog 
      v-model="reStoreDialogVisible" 
      :tubeRackId="selectedRack?.id" 
      :selectedRackIndex="selectedSampleCell?.rackIndex || 0"
      :detailList="rackDetailData.detailList"
      @confirm="handleReStoreConfirm"
      @selectPosition="handleSelectPosition"
    />

    <!-- 操作记录弹框 -->
    <CzjlDialog 
      v-model="operationLogDialogVisible" 
      :initBarCode="selectedSampleCell?.detail?.barCode || ''"
      :fridgeId="selectedFreezer?.id"
      :tubeRackId="selectedRack?.id"
    />

    <!-- 销毁弹框 -->
    <XhDialog v-model="destroyDialogVisible" @confirm="handleDestroyConfirm" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import {
  bxwh_getTableList,//列表-左边上面的冰箱列表
  ccgl_getLbTableList,  //列表--左边下面的生化冰箱试管架列表
  ccgl_sampleLocation, //样本位置查询
  ccgl_sampleSave, //样本存入
  ccgl_sampleDisposal, //销毁
  ccgl_rackDetail, //右侧位置显示图和列表查询
  ccgl_sampleReSave, //再存入
  ccgl_takeOutSample, //取出样本
  ccgl_logPage, //分页查询操作记录
} from "@/api/server/ccgl/ccgl.js";
import ShowTable from '@/components/showTable/index.vue'
import YbwzccDialog from './components/ybwzcc_dialog.vue'
import YbcrDialog from './components/ybcr_dialog.vue'
import QcybDialog from './components/qcyb_dialog.vue'
import ZcrDialog from './components/zcr_dialog.vue'
import CzjlDialog from './components/czjl_dialog.vue'
import XhDialog from './components/xh_dialog.vue'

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

// 右侧详情数据（来自ccgl_rackDetail接口）
const rackDetailData = ref({
  rackSpec: '', // 架子类型（1-5×5, 2-10×10, 3-15×15）
  detailList: [] // 存储详情列表
})

// 冰箱表格列配置
const freezerColumns = [
  { prop: 'code', label: '编码', minWidth: 100 },
  { prop: 'tname', label: '冰箱名称', minWidth: 100 },
  { prop: 'nameShort', label: '简码', minWidth: 100 },
  { prop: 'rackCapacity', label: '可存架子数', width: 100 },
  { prop: 'storedRackCapacity', label: '已存架子数', width: 100 },
]

// 试管架表格列配置
const rackColumns = [
  { prop: 'statusName', label: '状态', width: 80 },
  { prop: 'storedCapacity', label: '已存标本数量', width: 120 },
  { prop: 'code', label: '试管架编码', minWidth: 100 },
  { prop: 'tname', label: '试管架名称', minWidth: 100 },
  { prop: 'rackSpecName', label: '架子类型', width: 100 },
  { prop: 'storedTime', label: '存储时间', width: 100 },
]

// 样本使用情况表格列配置（字段来自ccgl_rackDetail接口的detailList）
const usageColumns = [
  { prop: 'rackIndex', label: '位置', width: 60 },
  { prop: 'statusName', label: '状态', width: 80 },
  { prop: 'barCode', label: '条码号', minWidth: 100 },
  { prop: 'createTime', label: '存入日期', minWidth: 120 },
  { prop: 'testTime', label: '检验日期', minWidth: 120 },
  { prop: 'testGroupName', label: '检验小组', width: 100 }
]

// 冰箱列表API
const getFreezerListApi = async (params) => {
  try {
    const res = await bxwh_getTableList({
      pageNum: params?.pageNum || params?.currentPage || 1,
      pageSize: params?.pageSize || 20,
      offset: 0,
      status:1,
      keyword: query.keyword || ''
    })
    if (res.code === 200) {
      return {
        code: 200,
        data: {
          records: res.data?.records || [],
          total: res.data?.total || 0
        }
      }
    }
    return { code: 200, data: { records: [], total: 0 } }
  } catch (error) {
    console.error('查询冰箱列表失败:', error)
    return { code: 200, data: { records: [], total: 0 } }
  }
}

// 试管架列表API
const getRackListApi = async (params) => {
  // 未选中冰箱时返回空数据
  if (!selectedFreezer.value || !selectedFreezer.value.id) {
    return { code: 200, data: { records: [], total: 0 } }
  }
  try {
    const res = await ccgl_getLbTableList({
      pageNum: params?.pageNum || params?.currentPage || 1,
      pageSize: params?.pageSize || 20,
      offset: 0,
      keyword: sampleQuery.keyword || '',
      fridgeId: selectedFreezer.value.id // 冰箱ID
    })
    if (res.code === 200) {
      return {
        code: 200,
        data: {
          records: res.data?.records || [],
          total: res.data?.total || 0
        }
      }
    }
    return { code: 200, data: { records: [], total: 0 } }
  } catch (error) {
    console.error('查询试管架列表失败:', error)
    return { code: 200, data: { records: [], total: 0 } }
  }
}

// 样本使用情况列表API（返回已加载的rackDetailData数据）
const getUsageListApi = async () => {
  return { 
    code: 200, 
    data: { 
      records: rackDetailData.value.detailList || [], 
      total: rackDetailData.value.detailList?.length || 0 
    } 
  }
}

// 加载右侧详情数据（调用ccgl_rackDetail接口）
const loadRackDetail = async (rackId) => {
  if (!rackId) {
    rackDetailData.value = { rackSpec: '', detailList: [] }
    return
  }
  try {
    const res = await ccgl_rackDetail({ id: rackId })
    if (res.code === 200 && res.data) {
      rackDetailData.value = {
        rackSpec: res.data.rackSpec || '',
        detailList: res.data.detailList || []
      }
    } else {
      rackDetailData.value = { rackSpec: '', detailList: [] }
    }
  } catch (error) {
    console.error('查询试管架详情失败:', error)
    rackDetailData.value = { rackSpec: '', detailList: [] }
  }
}

// 样本位置网格数据（根据rackDetailData生成）
const samplePositions = computed(() => {
  if (!selectedRack.value || !rackDetailData.value.rackSpec) {
    return []
  }
  // 根据rackSpec获取架子规格（1-5×5, 2-10×10, 3-15×15）
  const rackSpec = parseInt(rackDetailData.value.rackSpec)
  let rows = 5, cols = 5
  if (rackSpec === 1) {
    rows = cols = 5
  } else if (rackSpec === 2) {
    rows = cols = 10
  } else if (rackSpec === 3) {
    rows = cols = 15
  }
  const total = rows * cols
  const positions = []
  const detailList = rackDetailData.value.detailList || []
  
  // 创建位置映射，根据rackIndex判断占用状态
  const occupiedMap = new Map()
  detailList.forEach(item => {
    if (item.rackIndex) {
      occupiedMap.set(item.rackIndex, item)
    }
  })
  
  for (let i = 0; i < total; i++) {
    const rackIndex = i + 1 // rackIndex从1开始
    const detail = occupiedMap.get(rackIndex)
    positions.push({
      index: i,
      rackIndex: rackIndex,
      // status: 0-已使用，1-未使用
      status: detail && detail.status === 0 ? 'occupied' : 'empty',
      detail: detail || null
    })
  }
  return positions
})

// 网格样式 - 根据架子类型动态计算列数（根据rackDetailData.rackSpec）
const gridStyle = computed(() => {
  if (!rackDetailData.value.rackSpec) {
    return { gridTemplateColumns: 'repeat(5, 1fr)' }
  }
  const rackSpec = parseInt(rackDetailData.value.rackSpec)
  let cols = 5
  if (rackSpec === 1) {
    cols = 5
  } else if (rackSpec === 2) {
    cols = 10
  } else if (rackSpec === 3) {
    cols = 15
  }
  return { gridTemplateColumns: `repeat(${cols}, 1fr)` }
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
  rackDetailData.value = { rackSpec: '', detailList: [] } // 清空右侧数据
  await rackTableRef.value?.getList({}, true)
  nextTick(() => {
    const tableData = rackTableRef.value?.tableData
    if (tableData && tableData.length > 0) {
      rackTableRef.value?.elTableRef?.setCurrentRow(tableData[0])
      selectedRack.value = tableData[0]
      // 加载右侧详情数据
      loadRackDetail(tableData[0].id).then(() => {
        nextTick(() => {
          usageTableRef.value?.getList({}, true)
        })
      })
    }
  })
}

// 点击试管架行
const onRackRowClick = (row) => {
  selectedRack.value = row
  selectedSampleCell.value = null // 清空选中的样本格子
  // 加载右侧详情数据
  loadRackDetail(row?.id).then(() => {
    nextTick(() => {
      usageTableRef.value?.getList({}, true)
    })
  })
}

// 点击样本格子
const onSampleCellClick = (item, index) => {
  console.log(item,'item');
  selectedSampleCell.value = { ...item, index }
  // 同步选中表格对应行（样式和选中数据都更新）
  const tableData = usageTableRef.value?.tableData
  if (tableData && tableData[index]) {
    usageTableRef.value?.elTableRef?.setCurrentRow(tableData[index])
  }
}

// 点击使用情况表格行
const onUsageRowClick = (row) => {
  if (!row) return
  // 根据表格行的位置(rackIndex字段)找到对应的网格索引
  const index = (row.rackIndex || 1) - 1
  const positions = samplePositions.value
  if (positions && positions[index]) {
    selectedSampleCell.value = { ...positions[index], index }
  }
}

// 刷新冰箱表格
const refreshFreezerTable = (reset = false) => {
  freezerTableRef.value?.getList({ keyword: query.keyword }, reset)
}

// 刷新试管架表格
const refreshRackTable = (reset = false) => {
  rackTableRef.value?.getList({keyword:sampleQuery.keyword}, reset)
}

// 销毁弹框状态变量声明
const destroyDialogVisible = ref(false)

// 销毁样本（左下表格旁边的销毁按钮）
const handleDestroySample = () => {
  destroyDialogVisible.value = true
}

// 销毁样本（右侧销毁按钮）
const handleDestroyRight = () => {
  destroyDialogVisible.value = true
}

// 销毁成功回调
const handleDestroyConfirm = (data) => {
  console.log('销毁成功', data)
  // 销毁成功后刷新试管架列表和右侧详情
  refreshRackTable(true)
  if (selectedRack.value?.id) {
    loadRackDetail(selectedRack.value.id).then(() => {
      usageTableRef.value?.getList({}, true)
    })
  }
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
// 处理弹框中自动选中位置（当没有选中位置时，自动选中第一个未使用的位置）
const handleSelectPosition = (rackIndex) => {
  const index = rackIndex - 1 // rackIndex从1开始，index从0开始
  const positions = samplePositions.value
  if (positions && positions[index]) {
    selectedSampleCell.value = { ...positions[index], index }
    // 同步选中表格对应行
    const tableData = usageTableRef.value?.tableData
    if (tableData && tableData[index]) {
      usageTableRef.value?.elTableRef?.setCurrentRow(tableData[index])
    }
  }
}
const handleStoreConfirm = (data) => {
  console.log('样本存入成功', data)
  // 存入成功后只刷新右侧数据，保持选中状态不变
  if (selectedRack.value?.id) {
    // 保存当前选中的位置信息
    const currentSelectedIndex = selectedSampleCell.value?.index
    loadRackDetail(selectedRack.value.id).then(() => {
      usageTableRef.value?.getList({}, true)
      // 刷新后恢复选中状态
      if (currentSelectedIndex !== undefined && currentSelectedIndex !== null) {
        nextTick(() => {
          const positions = samplePositions.value
          if (positions && positions[currentSelectedIndex]) {
            selectedSampleCell.value = { ...positions[currentSelectedIndex], index: currentSelectedIndex }
            // 同步选中表格对应行
            const tableData = usageTableRef.value?.tableData
            if (tableData && tableData[currentSelectedIndex]) {
              usageTableRef.value?.elTableRef?.setCurrentRow(tableData[currentSelectedIndex])
            }
          }
        })
      }
    })
  }
}

// ========== 取出样本弹框 ==========
const takeOutDialogVisible = ref(false)
const openTakeOutDialog = () => {
  takeOutDialogVisible.value = true
}
const handleTakeOutConfirm = (data) => {
  console.log('取出样本成功', data)
  // 取出成功后刷新试管架列表和右侧详情
  refreshRackTable(true)
  if (selectedRack.value?.id) {
    loadRackDetail(selectedRack.value.id).then(() => {
      usageTableRef.value?.getList({}, true)
    })
  }
}

// ========== 再存入弹框 ==========
const reStoreDialogVisible = ref(false)
const openReStoreDialog = () => {
  reStoreDialogVisible.value = true
}
const handleReStoreConfirm = (data) => {
  console.log('再存入成功', data)
  // 再存入成功后刷新右侧详情，清空选中状态
  if (selectedRack.value?.id) {
    selectedSampleCell.value = null // 清空选中状态
    loadRackDetail(selectedRack.value.id).then(() => {
      usageTableRef.value?.getList({}, true)
    })
  }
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
  width: 35px;
  height: 35px;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  border-radius: 50%;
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
}

.sample-cell-selected {
  border: 2px solid #409EFF !important;
  box-shadow: 0 0 4px rgba(64, 158, 255, 0.5);
}
</style>