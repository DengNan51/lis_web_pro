<template>
 <div class="h-full w-full sqsh-page flex flex-col bg-gray-50">
    <!-- ========== 顶部：按钮 + 查询筛选 同一行左右布局 ========== -->
    <div class="top-btn-group flex items-start">
      <!-- 左侧：操作按钮 -->
      <div class="btn-left flex items-center flex-wrap flex-shrink-0">
        <el-button type="primary" @click="handleAuditPass">审核通过</el-button>
        <el-button type="danger" plain @click="handleAuditReject">申请驳回</el-button>
        <el-button type="danger" plain @click="handleCancelAudit">取消审核</el-button>
        <el-button @click="handleViewApply">查看申请</el-button>
        <el-button @click="handleRefresh">刷新</el-button>

        <!-- 右侧统计信息，放在按钮组后面 -->
        <div class="statistics-info flex items-center gap-3 text-sm text-gray-600 flex-shrink-0">
          <div class="medium">
            本次申请：<span class="text-blue-600 font-medium">{{ statistics.applyTotal }}/400mL</span>
          <span>
            库存量：<span class="text-blue-600 font-medium">{{ statistics.stockCurrent }}</span>
            <span class="text-gray-400">/{{ statistics.stockTotal }}</span>
          </span>
          </div>
        </div>
      </div>

      <!-- 右侧：查询筛选表单，和按钮同一行 -->
      <div class="search-right ml-auto">
        <el-form :model="queryForm" inline size="default">
          <el-form-item>
      <el-checkbox v-model="queryForm.emergency" @change="handleSearch">紧急</el-checkbox>
    </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="queryForm.status"
              placeholder="全部"
              clearable
              style="width: 100px"
            >
              <el-option label="全部" value="" />
              <el-option label="待审核" value="0" />
              <el-option label="已审核" value="1" />
              <el-option label="已退回" value="2" />
              <el-option label="取消审核" value="3" />
            </el-select>
          </el-form-item>

          <el-form-item label="申请时间">
            <el-date-picker
              v-model="queryForm.dateRange"
              type="daterange"
              range-separator=" - "
              start-placeholder="开始"
              end-placeholder="结束"
              format="YYYY/MM/DD"
              value-format="YYYY/MM/DD"
              style="width: 250px"
              :default-value="defaultDateRange"
            />
          </el-form-item>

          <el-form-item>
  <el-input
    v-model="queryForm.keyword"
    placeholder="请输入姓名/住院号/申请单号"
    clearable
    style="width: 260px"
    @keyup.enter="handleSearch"
    @clear="handleReset"
  >
    <template #suffix>
      <el-icon class="search-icon" @click="handleSearch"><Search /></el-icon>
    </template>
  </el-input>
</el-form-item>
            
        </el-form>
      </div>
    </div>

    <!-- ========== 主表格（新增列 + 水平滚动） ========== -->
    <div class="main-table-wrap flex-1 flex flex-col">
      <!-- 添加一个外层滚动容器，确保水平滚动 -->
      <div class="table-scroll-wrapper  flex-1 overflow-auto">
        <el-table
          :data="tableData"
          border
          stripe
          v-loading="loading"
          @selection-change="handleSelectionChange"
          style="width: 100%; min-width: 2600px;"
          height="100%"
          size="default"
        >
          <el-table-column type="selection" width="50" align="center" fixed="left" />
          <el-table-column prop="seq" label="序号" width="65" align="center" fixed="left" />
          <el-table-column prop="statusText" label="状态" width="80" align="center" fixed="left">
            <template #default="{ row }">
              <el-tag :type="row.statusTag" size="small">{{ row.statusText }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="姓名" width="90" />
          <el-table-column prop="sex" label="性别" width="55" align="center" />
          <el-table-column prop="age" label="年龄" width="55" align="center" />
          <el-table-column prop="applyType" label="申请类型" width="80" align="center" />
          <el-table-column prop="bloodName" label="血液名称" min-width="220" show-overflow-tooltip />
          <el-table-column prop="abo" label="ABO血型" width="85" align="center" />
          <el-table-column prop="rhd" label="RhD血型" width="80" align="center" />
          <el-table-column prop="antibody" label="抗筛" width="70" align="center" />
          <el-table-column prop="largeAmount" label="是否大量用血" width="100" align="center" />
          <el-table-column prop="useTime" label="拟用血时间" width="160" />
          <el-table-column prop="applyUser" label="申请医生" width="90" />
          <el-table-column prop="applyDept" label="申请科室" width="100" />
          <el-table-column prop="inhospitalNo" label="住院号" width="120" />
          <el-table-column prop="applyNo" label="申请单号" width="130" />
          <el-table-column prop="transfusionPurpose" label="输血目的" width="120" show-overflow-tooltip />
          <el-table-column prop="clinicalDiagnosis" label="临床诊断" width="150" show-overflow-tooltip />
          <el-table-column prop="applyTime" label="申请时间" width="160" />
          <el-table-column prop="auditTime" label="审核时间" width="160" />
          <el-table-column prop="retrieveTime" label="驳回时间" width="160" />
          <el-table-column prop="rejectReason" label="驳回原因" width="150"/>
        </el-table>
      </div>

      <!-- 分页 -->
<div class="pagination-wrap flex items-center justify-between pt-3">
  <span class="text-gray-500 text-sm">共 {{ page.total }} 项数据</span>
  <el-pagination
    v-model:current-page="page.pageNum"
    v-model:page-size="page.pageSize"
    :page-sizes="[10, 20, 50, 100]"
    :total="page.total"
    layout="sizes, prev, pager, next, jumper"
    @size-change="handleSearch"
    @current-change="handleSearch"
  />
</div>
    </div>

    <!-- ========== Tab切换：项目明细 / 历史申请明细 ========== -->
    <div class="bottom-tabs-wrap">
      <el-tabs v-model="activeTab" class="bottom-tabs" @tab-change="handleTabChange">
        <el-tab-pane label="项目明细" name="item" />
        <el-tab-pane label="历史申请明细" name="history" />
      </el-tabs>

      <!-- Tab内表格 -->
      <div class="tab-table-wrap">
        <el-table
          :data="tabTableData"
          border
          stripe
          v-loading="tabLoading"
          style="width: 100%"
          max-height="100%"
        >
          <el-table-column prop="applyTime" label="申请时间"  />
          <el-table-column prop="bloodKind" label="血液品种" />
          <el-table-column prop="applyABO" label="申请ABO" align="center" />
          <el-table-column prop="applyRh" label="申请Rh" align="center" />
          <el-table-column prop="applyCount" label="申请量" align="center" />
          <el-table-column prop="unit" label="单位" align="center" />
          <el-table-column prop="applyNo" label="申请单号" />
          <el-table-column prop="auditTime" label="审核时间" />
        </el-table>
      </div>
    </div>

    <!-- ========== 右下角悬浮通知弹窗 ========== -->
    <Transition name="fade">
      <div class="float-notice" v-if="showFloatWin && floatData">
        <div class="float-header">
          <span>📋 新的输血申请</span>
          <el-icon class="float-close" @click="showFloatWin = false"><Close /></el-icon>
        </div>
        <div class="float-body">
          <div class="float-row"><strong>{{ floatData.name }}</strong> / {{ floatData.sex }} / {{ floatData.age }}岁</div>
          <div class="float-row">ABO血型：{{ floatData.abo }} &nbsp; RhD血型：{{ floatData.rhd }}</div>
          <div class="float-row">申请科室：{{ floatData.applyDept }}</div>
          <div class="float-row blood-name">血液名称：{{ floatData.bloodName }}</div>
          <div class="float-row">拟用血时间：{{ floatData.useTime }}</div>
          <div class="float-footer">
            <el-button link type="primary" @click="handleGoProcess">去处理 →</el-button>
          </div>
        </div>
      </div>
    </Transition>
  </div>
</template>


<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Close, Refresh, Search } from '@element-plus/icons-vue'

// ============================================================
//  1. 状态定义
// ============================================================
const loading = ref(false)
const tabLoading = ref(false)
const showFloatWin = ref(true)
const activeTab = ref('item')
const multipleSelection = ref([])

const queryForm = reactive({
  status: '',
  dateRange: [],
  keyword: ''
})

const page = reactive({
  pageNum: 1,
  pageSize: 20,
  total: 0
})

// ============================================================
//  2. 统计信息
// ============================================================
const statistics = reactive({
  applyTotal: '2U',
  stockCurrent: '100U',
  stockTotal: '100000ML',
  isLargeAmount: false
})

// ============================================================
//  3. 默认日期范围
// ============================================================
const getDefaultDateRange = () => {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), 1)
  const end = new Date(now.getFullYear(), now.getMonth(), 15)
  const format = (d) => {
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${year}/${month}/${day}`
  }
  return [format(start), format(end)]
}

const defaultDateRange = ref(getDefaultDateRange())
queryForm.dateRange = getDefaultDateRange()

// ============================================================
//  4. Mock 数据（含新增字段）
// ============================================================
const allMockData = [
  {
    seq: 1,
    status: '1',
    statusTag: 'success',
    statusText: '已审核',
    name: '王丽',
    sex: '女',
    age: 22,
    applyType: '常规',
    bloodName: '去白细胞悬浮红细胞2U；病毒灭活冰冻血浆400ML',
    abo: 'AB型',
    rhd: '阳性',
    antibody: '阴性',
    largeAmount: '否',
    useTime: '2026-8-12 10:00:00',
    applyUser: '张晓梅',
    applyDept: '重症科',
    inhospitalNo: 'H20260101',
    applyNo: 'SZ50422004',
    transfusionPurpose: '纠正贫血',
    clinicalDiagnosis: '重症肺炎',
    applyTime: '2026-04-03 13:01',
    auditTime: '2026-04-03 14:20',
    retrieveTime: '',
    rejectReason: '',
    crossMatch: '配合'
  },
  {
    seq: 2,
    status: '1',
    statusTag: 'success',
    statusText: '已审核',
    name: '李强',
    sex: '男',
    age: 45,
    applyType: '紧急',
    bloodName: '去白细胞悬浮红细胞4U',
    abo: 'A型',
    rhd: '阳性',
    antibody: '阴性',
    largeAmount: '是',
    useTime: '2026-8-11 14:30:00',
    applyUser: '刘志刚',
    applyDept: '急诊科',
    inhospitalNo: 'H20260102',
    applyNo: 'SZ50422005',
    transfusionPurpose: '失血性休克',
    clinicalDiagnosis: '车祸外伤',
    applyTime: '2026-04-03 12:30',
    auditTime: '2026-04-03 13:10',
    retrieveTime: '',
    rejectReason: '',
    crossMatch: '配合'
  },
  {
    seq: 3,
    status: '0',
    statusTag: 'warning',
    statusText: '待审核',
    name: '张芳',
    sex: '女',
    age: 31,
    applyType: '常规',
    bloodName: '病毒灭活冰冻血浆200ML',
    abo: 'B型',
    rhd: '阴性',
    antibody: '阳性',
    largeAmount: '否',
    useTime: '2026-8-13 09:00:00',
    applyUser: '王建平',
    applyDept: '心内科',
    inhospitalNo: 'H20260103',
    applyNo: 'SZ50422006',
    transfusionPurpose: '补充凝血因子',
    clinicalDiagnosis: '冠心病',
    applyTime: '2026-04-03 11:20',
    auditTime: '',
    retrieveTime: '',
    rejectReason: '',
    crossMatch: '待配'
  },
  {
    seq: 4,
    status: '0',
    statusTag: 'warning',
    statusText: '待审核',
    name: '赵敏',
    sex: '女',
    age: 28,
    applyType: '常规',
    bloodName: '去白细胞悬浮红细胞2U；病毒灭活冰冻血浆400ML',
    abo: 'O型',
    rhd: '阳性',
    antibody: '阴性',
    largeAmount: '否',
    useTime: '2026-8-14 11:00:00',
    applyUser: '陈丽华',
    applyDept: '妇产科',
    inhospitalNo: 'H20260104',
    applyNo: 'SZ50422007',
    transfusionPurpose: '产后出血',
    clinicalDiagnosis: '前置胎盘',
    applyTime: '2026-04-03 10:45',
    auditTime: '',
    retrieveTime: '',
    rejectReason: '',
    crossMatch: '待配'
  },
  {
    seq: 5,
    status: '0',
    statusTag: 'warning',
    statusText: '待审核',
    name: '刘洋',
    sex: '男',
    age: 55,
    applyType: '紧急',
    bloodName: '去白细胞悬浮红细胞6U；病毒灭活冰冻血浆600ML',
    abo: 'AB型',
    rhd: '阳性',
    antibody: '阴性',
    largeAmount: '是',
    useTime: '2026-8-10 08:30:00',
    applyUser: '周明',
    applyDept: '普外科',
    inhospitalNo: 'H20260105',
    applyNo: 'SZ50422008',
    transfusionPurpose: '术中输血',
    clinicalDiagnosis: '胃癌根治术',
    applyTime: '2026-04-03 09:15',
    auditTime: '',
    retrieveTime: '',
    rejectReason: '',
    crossMatch: '配合'
  },
  {
    seq: 6,
    status: '2',
    statusTag: 'danger',
    statusText: '已退回',
    name: '陈晨',
    sex: '女',
    age: 19,
    applyType: '常规',
    bloodName: '去白细胞悬浮红细胞1U',
    abo: 'A型',
    rhd: '阴性',
    antibody: '阳性',
    largeAmount: '否',
    useTime: '2026-8-15 14:00:00',
    applyUser: '吴晓红',
    applyDept: '儿科',
    inhospitalNo: 'H20260106',
    applyNo: 'SZ50422009',
    transfusionPurpose: '贫血',
    clinicalDiagnosis: '再生障碍性贫血',
    applyTime: '2026-04-02 16:30',
    auditTime: '2026-04-02 17:20',
    retrieveTime: '',
    rejectReason: '血型不符',
    crossMatch: '不合'
  },
  {
    seq: 7,
    status: '3',
    statusTag: 'info',
    statusText: '取消审核',
    name: '孙浩',
    sex: '男',
    age: 38,
    applyType: '常规',
    bloodName: '病毒灭活冰冻血浆400ML',
    abo: 'B型',
    rhd: '阳性',
    antibody: '阴性',
    largeAmount: '否',
    useTime: '2026-8-16 10:30:00',
    applyUser: '李志强',
    applyDept: '呼吸科',
    inhospitalNo: 'H20260107',
    applyNo: 'SZ50422010',
    transfusionPurpose: '补充蛋白',
    clinicalDiagnosis: '低蛋白血症',
    applyTime: '2026-04-02 14:00',
    auditTime: '2026-04-02 15:00',
    retrieveTime: '2026-04-03 08:30',
    rejectReason: '',
    crossMatch: '配合'
  },
  {
    seq: 8,
    status: '1',
    statusTag: 'success',
    statusText: '已审核',
    name: '周婷',
    sex: '女',
    age: 42,
    applyType: '常规',
    bloodName: '去白细胞悬浮红细胞3U',
    abo: 'O型',
    rhd: '阳性',
    antibody: '阴性',
    largeAmount: '否',
    useTime: '2026-8-17 09:00:00',
    applyUser: '王芳',
    applyDept: '血液科',
    inhospitalNo: 'H20260108',
    applyNo: 'SZ50422011',
    transfusionPurpose: '化疗后贫血',
    clinicalDiagnosis: '白血病',
    applyTime: '2026-04-02 11:20',
    auditTime: '2026-04-02 12:10',
    retrieveTime: '',
    rejectReason: '',
    crossMatch: '配合'
  },
  {
    seq: 9,
    status: '0',
    statusTag: 'warning',
    statusText: '待审核',
    name: '吴刚',
    sex: '男',
    age: 50,
    applyType: '紧急',
    bloodName: '去白细胞悬浮红细胞8U；病毒灭活冰冻血浆800ML',
    abo: 'A型',
    rhd: '阳性',
    antibody: '阴性',
    largeAmount: '是',
    useTime: '2026-8-18 07:00:00',
    applyUser: '张伟',
    applyDept: 'ICU',
    inhospitalNo: 'H20260109',
    applyNo: 'SZ50422012',
    transfusionPurpose: '失血性休克',
    clinicalDiagnosis: '多发伤',
    applyTime: '2026-04-02 08:50',
    auditTime: '',
    retrieveTime: '',
    rejectReason: '',
    crossMatch: '待配'
  },
  {
    seq: 10,
    status: '2',
    statusTag: 'danger',
    statusText: '已退回',
    name: '郑秀',
    sex: '女',
    age: 65,
    applyType: '常规',
    bloodName: '病毒灭活冰冻血浆200ML',
    abo: 'AB型',
    rhd: '阴性',
    antibody: '阳性',
    largeAmount: '否',
    useTime: '2026-8-19 15:00:00',
    applyUser: '林慧',
    applyDept: '骨科',
    inhospitalNo: 'H20260110',
    applyNo: 'SZ50422013',
    transfusionPurpose: '术后补充',
    clinicalDiagnosis: '髋关节置换',
    applyTime: '2026-04-01 16:20',
    auditTime: '2026-04-01 17:05',
    retrieveTime: '2026-04-02 09:00',
    rejectReason: '抗体阳性',
    crossMatch: '不合'
  }
]

// Tab 表格 Mock 数据
const tabMockData = {
  item: [
    { applyTime: '2026-04-03 13:01', bloodKind: '去白细胞悬浮红细胞', applyABO: 'B型', applyRh: '阳', applyCount: 2, unit: 'U', applyNo: 'SZ50422001', auditTime: '' },
    { applyTime: '2026-04-03 13:01', bloodKind: '病毒灭活冰冻血浆', applyABO: 'B型', applyRh: '阳', applyCount: 400, unit: 'ML', applyNo: 'SZ50422001', auditTime: '' },
    { applyTime: '2026-04-03 09:20', bloodKind: '去白细胞悬浮红细胞', applyABO: 'A型', applyRh: '阳', applyCount: 4, unit: 'U', applyNo: 'SZ50422002', auditTime: '2026-04-03 10:00' }
  ],
  history: [
    { applyTime: '2026-04-01 08:30', bloodKind: '去白细胞悬浮红细胞', applyABO: 'O型', applyRh: '阳', applyCount: 2, unit: 'U', applyNo: 'SZ50421901', auditTime: '2026-04-01 09:00' },
    { applyTime: '2026-04-02 14:15', bloodKind: '病毒灭活冰冻血浆', applyABO: 'A型', applyRh: '阴', applyCount: 400, unit: 'ML', applyNo: 'SZ50421902', auditTime: '2026-04-02 15:30' },
    { applyTime: '2026-04-03 10:00', bloodKind: '去白细胞悬浮红细胞', applyABO: 'B型', applyRh: '阳', applyCount: 3, unit: 'U', applyNo: 'SZ50421903', auditTime: '2026-04-03 11:20' }
  ]
}

// ============================================================
//  5. 表格数据
// ============================================================
const tableData = ref([])
const tabTableData = ref([])

// 获取主列表数据（包含新增字段的过滤）
const getList = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 300))

    let filtered = [...allMockData]

    if (queryForm.status !== '' && queryForm.status !== null && queryForm.status !== undefined) {
      filtered = filtered.filter(item => item.status === queryForm.status)
    }

    if (queryForm.keyword) {
      const kw = queryForm.keyword.trim().toLowerCase()
      filtered = filtered.filter(item =>
        item.name.includes(kw) ||
        item.inhospitalNo.toLowerCase().includes(kw) ||
        item.applyNo.toLowerCase().includes(kw)
      )
    }

    // 日期范围过滤
    if (queryForm.dateRange && queryForm.dateRange.length === 2) {
      const [start, end] = queryForm.dateRange
      filtered = filtered.filter(item => {
        const date = item.applyTime.split(' ')[0].replace(/-/g, '/') // 使用申请时间
        return date >= start && date <= end
      })
    }

    const start = (page.pageNum - 1) * page.pageSize
    const end = start + page.pageSize
    page.total = filtered.length
    tableData.value = filtered.slice(start, end)
  } catch (error) {
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 获取 Tab 表格数据
const getTabData = () => {
  tabLoading.value = true
  setTimeout(() => {
    tabTableData.value = tabMockData[activeTab.value] || []
    tabLoading.value = false
  }, 200)
}

// ============================================================
//  6. 事件处理
// ============================================================
const handleSearch = () => {
  page.pageNum = 1
  getList()
}

const handleReset = () => {
  queryForm.status = ''
  queryForm.dateRange = getDefaultDateRange()
  queryForm.keyword = ''
  page.pageNum = 1
  getList()
}

const handleSelectionChange = (selection) => {
  multipleSelection.value = selection
}

const handleTabChange = () => {
  getTabData()
}

// 按钮操作
const handleAuditPass = async () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning('请先选择需要审核的申请')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确定要通过选中的 ${multipleSelection.value.length} 条申请吗？`,
      '审核通过',
      { type: 'warning' }
    )
    ElMessage.success(`已通过 ${multipleSelection.value.length} 条申请`)
    multipleSelection.value = []
    getList()
  } catch {}
}

const handleAuditReject = async () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning('请先选择需要驳回的申请')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确定要驳回选中的 ${multipleSelection.value.length} 条申请吗？`,
      '申请驳回',
      { type: 'error' }
    )
    ElMessage.success(`已驳回 ${multipleSelection.value.length} 条申请`)
    multipleSelection.value = []
    getList()
  } catch {}
}

const handleCancelAudit = async () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning('请先选择需要取消审核的申请')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确定要取消选中的 ${multipleSelection.value.length} 条申请的审核吗？`,
      '取消审核',
      { type: 'warning' }
    )
    ElMessage.success(`已取消 ${multipleSelection.value.length} 条申请的审核`)
    multipleSelection.value = []
    getList()
  } catch {}
}

const handleViewApply = () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning('请先选择一条申请')
    return
  }
  if (multipleSelection.value.length > 1) {
    ElMessage.warning('请只选择一条申请查看')
    return
  }
  ElMessage.info(`查看申请：${multipleSelection.value[0].applyNo} - ${multipleSelection.value[0].name}`)
}

const handleRefresh = () => {
  ElMessage.success('刷新成功')
  getList()
}

// 行操作
const handleEdit = (row) => {
  ElMessage.info(`编辑申请：${row.applyNo}`)
}

const handleApprove = async (row) => {
  try {
    await ElMessageBox.confirm(`确定通过 ${row.name} 的申请吗？`, '审核通过', { type: 'warning' })
    ElMessage.success(`${row.name} 申请已通过`)
    getList()
  } catch {}
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定删除 ${row.name} 的申请吗？`, '删除确认', { type: 'error' })
    ElMessage.success(`已删除 ${row.name} 的申请`)
    getList()
  } catch {}
}

// 悬浮窗
const handleGoProcess = () => {
  showFloatWin.value = false
  ElMessage.info('跳转到申请详情处理')
}

// ============================================================
//  7. 悬浮窗数据
// ============================================================
const floatData = ref({
  name: '张明',
  sex: '男',
  age: 35,
  abo: 'A型',
  rhd: '阳性',
  applyDept: '急诊科',
  bloodName: '去白细胞悬浮红细胞4U',
  useTime: '2026-08-21 09:30:00'
})

// ============================================================
//  8. 悬浮窗自动关闭
// ============================================================
let floatTimer = null

const startFloatTimer = () => {
  if (floatTimer) clearTimeout(floatTimer)
  floatTimer = setTimeout(() => {
    showFloatWin.value = false
  }, 8000)
}

// ============================================================
//  9. 生命周期
// ============================================================
onMounted(() => {
  getList()
  getTabData()
  startFloatTimer()
})

onBeforeUnmount(() => {
  if (floatTimer) clearTimeout(floatTimer)
})

// ============================================================
//  10. 暴露
// ============================================================
defineExpose({
  refresh: getList,
  getList
})
</script>

<style scoped lang="scss">
// ============================================================
// 全局样式
// ============================================================
.sqsh-page {
  background: #f0f2f5;
  padding: 12px;
  gap: 2px;
  height: 100%;
  display: flex;
  flex-direction: column;
}

// ============================================================
// 顶部按钮栏（按钮统计在左，查询表单在右，同一行）
// ============================================================
.top-btn-group {
  background: #fff;
  padding: 10px 16px;
  border-radius: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  flex-shrink: 0;
  /* 核心改动：禁止换行，溢出横向滚动 */
  display: flex;
  align-items: center;
  flex-wrap: nowrap !important; 
  overflow-x: auto;
  overflow-y: hidden;
  gap: 12px;

  /* 隐藏滚动条（可选，美观） */
  &::-webkit-scrollbar {
    height: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background-color: #dcdfe6;
    border-radius: 2px;
  }

  .btn-left{
    display:flex;
    align-items:center;
    /* 左侧也禁止换行，按钮不会往下掉 */
    flex-wrap: nowrap !important;
    flex-shrink: 0;
    gap: 4px;
    
    :deep(.el-button) {
      margin-right: 0 !important;
      flex-shrink: 0; /* 按钮禁止被压缩变小 */
    }
  }
  
  .statistics-info{
    flex-shrink: 0;
    margin-left: 4px;
    white-space: nowrap; /* 统计文字不换行 */
  }

  .medium {
    margin-left: 18px;
    color: #e3a41c;
    white-space: nowrap;
  }
  .font-medium {
    color: #e3a41c;
  }
  .text-gray-400 {
    color: #e3a41c;
  }

  .search-right {
    flex-shrink: 0; /* 搜索表单禁止压缩 */

    :deep(.el-form) {
      display: flex;
      flex-wrap: nowrap !important; /* 查询行也禁止换行 */
      align-items: center;
  
      .el-form-item {
        display: flex;
        align-items: center;
        margin-bottom: 0;
        margin-right: 12px;
        flex-shrink: 0; /* 每一个搜索控件都禁止压缩 */
        
        .el-form-item__label {
          display: flex;
          align-items: center;
          padding-right: 6px;
          height: auto;
          flex-shrink:0;
        }
        
        .el-form-item__content {
          display: flex;
          align-items: center;
          line-height: 1;
          flex-shrink:0;
        }
      }
    }
  }
}
.el-checkbox {
  display: flex;
  align-items: center;
  height: 32px;
  flex-shrink:0;
}
// ============================================================
// 搜索栏
// ============================================================
.search-bar {
  background: #fff;
  padding: 10px 16px;
  border-radius: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  flex-shrink: 0;

  :deep(.el-form) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0;

    .el-form-item {
      margin-bottom: 0;
      margin-right: 16px;

      &:last-child {
        margin-right: 0;
      }
    }
  }

  :deep(.el-form-item__label) {
    font-size: 13px;
    color: #fff;
    padding-right: 6px;
  }
}
// 主表格（外层滚动 + 禁用内层滚动）
.main-table-wrap {
  background: #fff;
  padding: 12px 16px 12px;
  border-radius: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  flex: 1;
  min-height: 0;  /* flex布局核心！允许子元素收缩 */
  display: flex;
  flex-direction: column;

  .table-scroll-wrapper {
    flex: 1;
    min-height: 0;
    overflow-x: auto;
    overflow-y: auto;

    :deep(.el-table) {
      font-size: 13px;
      height: 100%;
    }
  }
}

.pagination-wrap {
  flex-shrink: 0;
  padding-top: 12px;
}


// ============================================================
// 底部 Tabs
// ============================================================
.bottom-tabs-wrap {
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
  flex-shrink: 0;
  min-height: 280px;
}

.bottom-tabs {
  :deep(.el-tabs__header) {
    padding-left: 16px;
    margin-bottom: 0;
  }
  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }
}

.tab-table-wrap {
  width: 100%;
  padding: 0 16px 12px;
  :deep(.el-table) {
    font-size: 13px;
    max-height: 100%;
  }
}

// ============================================================
// 右下角悬浮通知
// ============================================================
.float-notice {
  position: fixed;
  right: 24px;
  bottom: 24px;
  width: 370px;
  border: 1px solid #e4e7ed;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  z-index: 999;
  overflow: hidden;
  transition: all 0.3s ease;

  .float-header {
    padding: 10px 16px;
    background: linear-gradient(135deg, #409eff, #337ecc);
    color: #fff;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-weight: 500;
    font-size: 14px;

    .float-close {
      cursor: pointer;
      font-size: 18px;
      transition: transform 0.2s;
      &:hover {
        transform: rotate(90deg);
      }
    }
  }

  .float-body {
    padding: 14px 16px;
    line-height: 1.9;
    font-size: 13px;
    color: #333;

    .float-row {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .blood-name {
      color: #409eff;
      font-weight: 500;
    }

    .float-footer {
      text-align: right;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid #f0f0f0;

      .el-button {
        font-size: 14px;
      }
    }
  }
}

// ============================================================
// 过渡动画
// ============================================================
.fade-enter-active,
.fade-leave-active {
  transition: all 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(30px) scale(0.95);
}

// ============================================================
// 响应式
// ============================================================
@media (max-width: 1024px) {
  .top-btn-group {
    flex-direction: column;
    align-items: stretch;
    gap: 4px;
  }

  .search-bar :deep(.el-form) {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;

    .el-form-item {
      margin-right: 0 !important;
      width: 100%;

      .el-form-item__content {
        width: 100%;
        > * {
          width: 100%;
        }
      }
    }
  }
}

@media (max-width: 768px) {
  .sqsh-page {
    padding: 8px;
  }
  .float-notice {
    right: 12px;
    bottom: 12px;
    width: calc(100% - 24px);
  }
}
</style>