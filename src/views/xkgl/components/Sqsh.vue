<template>
 <div class="h-full w-full sqsh-page flex flex-col">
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
            本次申请：<span class="text-blue-600 font-medium">{{ statistics.applyTotal }}</span>
          <span class="stock-label">
            库存量：<span class="text-blue-600 font-medium">{{ statistics.stockCurrent }}</span>
          </span>
          </div>
        </div>
      </div>

      <!-- 右侧：查询筛选表单，和按钮同一行 -->
      <div class="search-right ml-auto">
        <el-form :model="queryForm" inline size="default">
          <el-form-item>
      <el-checkbox v-model="queryForm.isUrgent" :true-value="1" :false-value="null" @change="handleSearch">紧急</el-checkbox>
    </el-form-item>
          <el-form-item label="状态">
            <el-select
              v-model="queryForm.status"
              placeholder="全部"
              clearable
              style="width: 100px"
              @change="handleSearch"
            >
              <el-option label="全部" value="" />
              <el-option label="已审核" value="1" />
              <el-option label="未审核" value="0" />
              <el-option label="驳回" value="2" />
              <el-option label="取消审核" value="3" />
              <el-option label="已作废" value="4" />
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
              @change="handleSearch"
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
      <!-- 表格区域：统一使用 ShowTable 默认样式 -->
      <div class="table-scroll-wrapper flex-1 overflow-hidden" v-loading="loading">
        <ShowTable
          ref="mainTableRef"
          :columns="mainColumns"
          :data="tableData"
          :pagination-is-show="false"
          :index-type="false"
          :is-show-selection="true"
          :selection-width="40"
          :highlight-current-row="true"
          :is-loading="false"
          @handleSelectionChange="handleSelectionChange"
          @handleRowDblClick="handleCurrentChange"
        >
          <template #statusText="{ row }">
            <el-tag :type="row.statusTag" size="small" class="figma-status-tag" effect="light">{{ row.statusText }}</el-tag>
          </template>
          <template #applyType="{ row }">
            <span :style="{ color: row.applyType === '紧急' ? '#F56C6C' : '' }">{{ row.applyType }}</span>
          </template>
          <template #rhd="{ row }">
            <span :style="{ color: row.rhd === '阴性' ? '#F56C6C' : '' }">{{ row.rhd }}</span>
          </template>
        </ShowTable>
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
    @size-change="handlePageSizeChange"
    @current-change="handlePageChange"
  />
</div>
    </div>

    <!-- ========== Tab切换：项目明细 / 历史申请明细 ========== -->
    <div class="bottom-tabs-wrap">
      <el-tabs v-model="activeTab" class="bottom-tabs" @tab-change="handleTabChange">
        <el-tab-pane label="项目明细" name="item" />
        <el-tab-pane label="历史申请明细" name="history" />
      </el-tabs>

      <!-- Tab内表格：统一使用 ShowTable 默认样式 -->
      <div class="tab-table-wrap" v-loading="tabLoading">
        <div class="tab-table-inner">
          <ShowTable
            :columns="tabColumns"
            :data="tabTableData"
            :pagination-is-show="false"
            :index-type="false"
            :is-loading="false"
          />
        </div>
      </div>
    </div>

  </div>

  <!-- ========== 申请详情弹窗 ========== -->
  <el-dialog
    v-model="detailDialogVisible"
    title="申请详情"
    width="900px"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <el-descriptions v-if="detailData" :column="3" border>
      <el-descriptions-item label="申请单号">{{ detailData.applyNo }}</el-descriptions-item>
      <el-descriptions-item label="患者姓名">{{ detailData.patientName }}</el-descriptions-item>
      <el-descriptions-item label="性别">{{ detailData.genderName }}</el-descriptions-item>
      <el-descriptions-item label="年龄">{{ detailData.age }}</el-descriptions-item>
      <el-descriptions-item label="住院号">{{ detailData.inpatientNo }}</el-descriptions-item>
      <el-descriptions-item label="申请科室">{{ detailData.applyDeptName }}</el-descriptions-item>
      <el-descriptions-item label="申请医生">{{ detailData.applyDoctorName }}</el-descriptions-item>
      <el-descriptions-item label="申请类型">{{ detailData.applyType }}</el-descriptions-item>
      <el-descriptions-item label="是否紧急">{{ detailData.isUrgentName }}</el-descriptions-item>
      <el-descriptions-item label="申请时间">{{ detailData.applyTime }}</el-descriptions-item>
      <el-descriptions-item label="审核状态">{{ detailData.auditStatusName }}</el-descriptions-item>
      <el-descriptions-item label="输血目的">{{ detailData.transfusionPurpose }}</el-descriptions-item>
    </el-descriptions>

    <div class="detail-table mt-4">
      <div class="text-sm font-medium mb-2">申请明细</div>
      <el-table :data="detailData.detailList || []" border style="width: 100%">
        <el-table-column prop="bloodProductName" label="血液品种" min-width="140" show-overflow-tooltip />
        <el-table-column prop="aboType" label="ABO血型" align="center" />
        <el-table-column prop="rhType" label="Rh血型" align="center" />
        <el-table-column prop="applyAmount" label="申请量" align="center" />
        <el-table-column prop="unit" label="单位" align="center" />
        <el-table-column label="库存量" align="center">
          <template #default="{ row }">
            {{ row.inventoryTotalVolume }}{{ row.inventoryUnit }}
          </template>
        </el-table-column>
      </el-table>
    </div>
  </el-dialog>

  <!-- ========== 申请驳回弹窗 ========== -->
  <el-dialog
    v-model="rejectDialogVisible"
    width="700px"
    top="26vh"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <template #header>
      <div class="reject-dialog-header">
        <el-icon class="reject-dialog-icon" :size="18" color="#E6A23C"><WarningFilled /></el-icon>
        <span>申请驳回</span>
      </div>
    </template>
    <el-form label-position="top">
      <el-form-item label="驳回原因">
        <el-select
          v-model="rejectReason"
          placeholder="请选择驳回原因"
          filterable
          style="width: 100%"
        >
          <el-option
            v-for="item in dicts.blood_apply_reject_reason"
            :key="item.value"
            :label="item.name"
            :value="item.name"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="rejectDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="confirmReject">确定</el-button>
    </template>
  </el-dialog>
</template>


<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Search, WarningFilled } from '@element-plus/icons-vue'
import ShowTable from '@/components/showTable/index.vue'
import { useDicts } from '@/hooks/useDicts'
import {
  getBloodApplyPage,
  getBloodApplyDetail,
  auditBloodApply,
  rejectBloodApply,
  cancelBloodApply,
  getBloodApplyHistory
} from '@/api/server/xkgl/bloodApply'

// ============================================================
//  1. 状态定义
// ============================================================
const loading = ref(false)
const tabLoading = ref(false)
const activeTab = ref('item')
const multipleSelection = ref([])
const selectedRow = ref(null)
const mainTableRef = ref(null)
const detailDialogVisible = ref(false)
const detailData = ref({})
const rejectDialogVisible = ref(false)
const rejectReason = ref('')
// 驳回原因取业务字典「申请驳回原因」，提交时传字典项名称
const { dicts } = useDicts(['blood_apply_reject_reason'])

const queryForm = reactive({
  status: '',
  dateRange: [],
  keyword: '',
  isUrgent: null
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
  applyTotal: '',
  stockCurrent: '',
  stockTotal: '',
  isLargeAmount: false
})

// ============================================================
//  3. 默认日期范围
// ============================================================
const getDefaultDateRange = () => {
  const now = new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7)
  const end = now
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
    statusText: '未审核',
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
    statusText: '未审核',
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
    statusText: '未审核',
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
    statusText: '驳回',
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
    statusText: '未审核',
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
    statusText: '驳回',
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

// 主表格列配置（使用 ShowTable 默认样式，超出自动 show-overflow-tooltip）
const mainColumns = [
  { prop: 'seq', label: '序号', width: 50, align: 'center', fixed: 'left' },
  { prop: 'statusText', label: '状态', width: 86, align: 'center', fixed: 'left' },
  { prop: 'name', label: '姓名', width: 153, fixed: 'left' },
  { prop: 'sex', label: '性别', width: 72, align: 'center' },
  { prop: 'age', label: '年龄', width: 64, align: 'center' },
  { prop: 'applyType', label: '申请类型', width: 90, align: 'center' },
  { prop: 'bloodName', label: '血液名称', minWidth: 357 },
  { prop: 'abo', label: 'ABO血型', width: 69, align: 'center' },
  { prop: 'rhd', label: 'RhD血型', width: 83, align: 'center' },
  { prop: 'antibody', label: '抗筛', width: 115, align: 'center' },
  { prop: 'largeAmount', label: '是否大量用血', width: 163, align: 'center' },
  { prop: 'useTime', label: '拟用血时间', width: 108 },
  { prop: 'applyUser', label: '申请医生', width: 132 },
  { prop: 'applyDept', label: '申请科室', width: 143 },
  { prop: 'inhospitalNo', label: '住院号', width: 175 },
  { prop: 'applyNo', label: '申请单号', width: 175 },
  { prop: 'transfusionPurpose', label: '输血目的', width: 175 },
  { prop: 'clinicalDiagnosis', label: '临床诊断', width: 175 },
  { prop: 'applyTime', label: '申请时间', width: 108 },
  { prop: 'auditTime', label: '审核时间', width: 108 },
  { prop: 'retrieveTime', label: '驳回时间', width: 108 },
  { prop: 'rejectReason', label: '驳回原因', width: 175 }
]

// 底部 Tab 表格列配置
const tabColumns = [
  { prop: 'applyTime', label: '申请时间', minWidth: 130 },
  { prop: 'bloodKind', label: '血液品种', minWidth: 160 },
  { prop: 'applyABO', label: '申请ABO', minWidth: 90, align: 'center' },
  { prop: 'applyRh', label: '申请Rh', minWidth: 90, align: 'center' },
  { prop: 'applyCount', label: '申请量', minWidth: 90, align: 'center' },
  { prop: 'unit', label: '单位', minWidth: 80, align: 'center' },
  { prop: 'applyNo', label: '申请单号', minWidth: 140 },
  { prop: 'auditTime', label: '审核时间', minWidth: 130 }
]

// 状态映射（接口 auditStatus -> 前端 tag 类型）
const statusMap = {
  0: { text: '未审核', tag: 'warning' },
  1: { text: '已审核', tag: 'success' },
  2: { text: '驳回', tag: 'danger' },
  3: { text: '取消审核', tag: 'warning' },
  4: { text: '已作废', tag: 'info' }
}

// 把后端混在一起的血液品种字符串解析为 { name, amount, unit }
const parseBloodProductName = (name) => {
  if (!name) return { name: '', amount: '', unit: '' }
  const str = String(name).trim()
  const match = str.match(/^(.*?)\s+(\d+(?:\.\d+)?)\s*([A-Za-z]+)$/)
  if (match) {
    return { name: match[1].trim(), amount: match[2], unit: match[3] }
  }
  return { name: str, amount: '', unit: '' }
}

// 将 detailList 拼接为血液名称（用 / 分隔）
const formatBloodName = (row) => {
  const list = row.detailList || []
  return list.map(d => {
    const parsed = parseBloodProductName(d.bloodProductName)
    const amount = d.applyAmount || parsed.amount
    const unit = d.unit || parsed.unit
    return `${parsed.name || ''} ${d.aboType || ''}${d.rhType || ''} ${amount || ''}${unit || ''}`.trim()
  }).join(' / ') || row.bloodName || ''
}

const formatInventory = (row) => {
  const list = row.detailList || []
  return list.map(d => `${d.inventoryTotalVolume || ''}${d.inventoryUnit || ''}`).filter(Boolean).join(' / ') || ''
}

// 获取主列表数据
const getList = async () => {
  loading.value = true
  try {
    const params = {
      pageNum: page.pageNum,
      pageSize: page.pageSize,
      keyword: queryForm.keyword || undefined,
      isUrgent: queryForm.isUrgent == 1 ? 1 : queryForm.isUrgent == 0 ? 0 : undefined,
      auditStatus: queryForm.status !== '' ? Number(queryForm.status) : undefined,
      startTime: queryForm.dateRange && queryForm.dateRange[0] ? `${queryForm.dateRange[0].replace(/\//g, '-')} 00:00:00` : undefined,
      endTime: queryForm.dateRange && queryForm.dateRange[1] ? `${queryForm.dateRange[1].replace(/\//g, '-')} 23:59:59` : undefined
    }
    const res = await getBloodApplyPage(params)
    const records = res.data?.records || []
    page.total = res.data?.total || 0
    tableData.value = records.map((item, index) => {
      const status = statusMap[item.auditStatus] || { text: item.auditStatusName || '', tag: '' }
      const firstDetail = item.detailList && item.detailList[0] ? item.detailList[0] : {}
      return {
        ...item,
        seq: (page.pageNum - 1) * page.pageSize + index + 1,
        status: String(item.auditStatus),
        statusTag: status.tag,
        statusText: status.text,
        name: item.patientName,
        sex: item.genderName,
        age: item.age,
        applyType: item.applyType,
        bloodName: formatBloodName(item),
        abo: firstDetail.aboType || '',
        rhd: firstDetail.rhType || '',
        antibody: firstDetail.irregularAntibody || '',
        largeAmount: item.isLargeAmountName,
        useTime: firstDetail.useBloodTime || '',
        applyUser: item.applyDoctorName,
        applyDept: item.applyDeptName,
        inhospitalNo: item.inpatientNo,
        applyNo: item.applyNo,
        transfusionPurpose: item.transfusionPurpose,
        clinicalDiagnosis: item.clinicalDiagnosis,
        applyTime: item.applyTime,
        auditTime: item.auditTime,
        retrieveTime: item.rejectTime,
        rejectReason: item.rejectReason,
        rejectReasonName: item.rejectReasonName
      }
    })
    if (tableData.value.length > 0) {
      selectedRow.value = tableData.value[0]
      statistics.applyTotal = formatBloodName(selectedRow.value)
      statistics.stockCurrent = formatInventory(selectedRow.value)
      getTabData()
    } else {
      selectedRow.value = null
      statistics.applyTotal = ''
      statistics.stockCurrent = ''
      tabTableData.value = []
    }
  } catch (error) {
    console.error(error)
    ElMessage.error('加载数据失败')
  } finally {
    loading.value = false
  }
}

// 获取 Tab 表格数据
const getTabData = async () => {
  if (!selectedRow.value) {
    tabTableData.value = []
    return
  }
  tabLoading.value = true
  try {
    if (activeTab.value === 'item') {
      const row = selectedRow.value
      const list = row?.detailList || []
      if (list.length > 0) {
        tabTableData.value = list.map(d => {
          const parsed = parseBloodProductName(d.bloodProductName)
          return {
            applyTime: row.applyTime,
            bloodKind: parsed.name,
            applyABO: d.aboType,
            applyRh: d.rhType,
            applyCount: d.applyAmount || parsed.amount,
            unit: d.unit || parsed.unit,
            applyNo: row.applyNo,
            auditTime: row.auditTime
          }
        })
      } else {
        // 后端未返回 detailList 时的兜底：用主表 bloodName 拼一条
        const parsed = parseBloodProductName(row.bloodName)
        tabTableData.value = [{
          applyTime: row.applyTime,
          bloodKind: parsed.name,
          applyABO: row.abo || '',
          applyRh: row.rhd || '',
          applyCount: parsed.amount,
          unit: parsed.unit,
          applyNo: row.applyNo,
          auditTime: row.auditTime
        }]
      }
    } else if (activeTab.value === 'history') {
      // 汇总当前表格中所有"已审核"状态的申请明细
      const history = tableData.value.filter(r => String(r.auditStatus) === '1' || r.statusText === '已审核')
      const rows = []
      history.forEach(r => {
        const dl = r.detailList || []
        if (dl.length > 0) {
          dl.forEach(d => {
            const parsed = parseBloodProductName(d.bloodProductName)
            rows.push({
              applyTime: r.applyTime,
              bloodKind: parsed.name,
              applyABO: d.aboType,
              applyRh: d.rhType,
              applyCount: d.applyAmount || parsed.amount,
              unit: d.unit || parsed.unit,
              applyNo: r.applyNo,
              auditTime: r.auditTime
            })
          })
        } else {
          // 后端未返回 detailList 时的兜底：用主表 bloodName 拼一条
          const parsed = parseBloodProductName(r.bloodName)
          rows.push({
            applyTime: r.applyTime,
            bloodKind: parsed.name,
            applyABO: r.abo || '',
            applyRh: r.rhd || '',
            applyCount: parsed.amount,
            unit: parsed.unit,
            applyNo: r.applyNo,
            auditTime: r.auditTime
          })
        }
      })
      tabTableData.value = rows
    }
  } catch (error) {
    console.error(error)
    tabTableData.value = []
  } finally {
    tabLoading.value = false
  }
}

// ============================================================
//  6. 事件处理
// ============================================================
const handleSearch = () => {
  page.pageNum = 1
  getList()
}

// 切换页码：保留页码直接查询
const handlePageChange = () => {
  getList()
}

// 切换每页条数：回到第一页再查询
const handlePageSizeChange = () => {
  page.pageNum = 1
  getList()
}

const handleReset = () => {
  queryForm.status = ''
  queryForm.dateRange = getDefaultDateRange()
  queryForm.keyword = ''
  queryForm.isUrgent = null
  page.pageNum = 1
  getList()
}

const handleSelectionChange = (selection) => {
  multipleSelection.value = selection
}

const handleCurrentChange = (row) => {
  selectedRow.value = row
  statistics.applyTotal = row ? formatBloodName(row) : ''
  statistics.stockCurrent = row ? formatInventory(row) : ''
  getTabData()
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
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' }
    )
    for (const row of multipleSelection.value) {
      await auditBloodApply({ id: row.id })
    }
    ElMessage.success(`已通过 ${multipleSelection.value.length} 条申请`)
    multipleSelection.value = []
    getList()
  } catch {}
}

const handleAuditReject = () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning('请先选择需要驳回的申请')
    return
  }
  rejectReason.value = ''
  rejectDialogVisible.value = true
}

const confirmReject = async () => {
  if (!rejectReason.value) {
    ElMessage.warning('请选择驳回原因')
    return
  }
  try {
    for (const row of multipleSelection.value) {
      await rejectBloodApply({ id: row.id, rejectReason: rejectReason.value })
    }
    ElMessage.success(`已驳回 ${multipleSelection.value.length} 条申请`)
    multipleSelection.value = []
    rejectDialogVisible.value = false
    getList()
  } catch (error) {
    console.error(error)
  }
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
      { type: 'warning', confirmButtonText: '确定', cancelButtonText: '取消' }
    )
    for (const row of multipleSelection.value) {
      await cancelBloodApply(row.id)
    }
    ElMessage.success(`已取消 ${multipleSelection.value.length} 条申请的审核`)
    multipleSelection.value = []
    getList()
  } catch {}
}

const handleViewApply = async () => {
  if (multipleSelection.value.length === 0) {
    ElMessage.warning('请先选择一条申请')
    return
  }
  if (multipleSelection.value.length > 1) {
    ElMessage.warning('请只选择一条申请查看')
    return
  }
  try {
    const res = await getBloodApplyDetail(multipleSelection.value[0].id)
    detailData.value = res.data || {}
    detailDialogVisible.value = true
  } catch (error) {
    console.error(error)
  }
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

// ============================================================
//  7. 生命周期
// ============================================================
onMounted(() => {
  getList()
  getTabData()
})

// ============================================================
//  8. 暴露
// ============================================================
defineExpose({
  refresh: getList,
  getList
})
</script>

<style scoped lang="scss">
// ============================================================
// Figma 设计 Token（节点 #9772:9386）
// ============================================================
$brand-primary: #3562EC;
$brand-focus: #D9E1FF;
$brand-hover: #EAEFFF;
$gray-1: #F3F3F3;
$gray-2: #F7F7F7;
$gray-3: #E7E7E7;
$gray-4: #DCDCDC;
$gray-6: #999999;
$gray-9: #333333;
$success-bg: #E3F9E9;
$success-border: #C6F3D7;
$success-text: #2BA471;
$error-bg: #FFF0ED;
$error-border: #FFD8D2;
$error-text: #D54941;
$warning-bg: #FFF1E9;
$warning-border: #FFD9C2;
$warning-text: #E37318;

// ============================================================
// 全局样式
// ============================================================
.sqsh-page {
  background: #ffffff;
  padding: 12px;
  gap: 12px;
  height: 100%;
  display: flex;
  flex-direction: column;
  font-family: "PingFang SC", "Microsoft YaHei", "Helvetica Neue", Helvetica, Arial, sans-serif;
}

// ============================================================
// 顶部按钮栏（按钮统计在左，查询表单在右，同一行）
// ============================================================
.top-btn-group {
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  padding: 0;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  gap: 12px;

  &::-webkit-scrollbar {
    height: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background-color: $gray-4;
    border-radius: 2px;
  }

  .btn-left {
    display: flex;
    align-items: center;
    flex-wrap: nowrap;
    flex-shrink: 0;
    gap: 4px;

    :deep(.el-button) {
      margin-right: 0 !important;
      flex-shrink: 0;
      border-radius: 3px;
      padding: 0 16px;
      height: 32px;
      font-size: 14px;
      font-weight: 400;

      &.el-button--primary {
        background: $brand-primary;
        border-color: $brand-primary;
        color: #fff;
        &:hover {
          background: #2a4ed4;
          border-color: #2a4ed4;
        }
      }

      &.el-button--danger.is-plain {
        color: $error-text;
        background: #fff;
        border-color: $error-border;
        &:hover {
          background: $error-bg;
          border-color: $error-text;
        }
      }

      &.el-button--default {
        background: #fff;
        border-color: $gray-4;
        color: $gray-9;
        &:hover {
          color: $brand-primary;
          border-color: $brand-primary;
        }
      }
    }
  }

  .statistics-info {
    flex-shrink: 0;
    margin-left: 24px;
    white-space: nowrap;
    font-size: 14px;
    color: $gray-9;

    .medium,
    .font-medium,
    .text-gray-400 {
      color: $warning-text;
      font-weight: 500;
    }

    .stock-label {
      margin-left: 5px;
    }
  }

  .search-right {
    flex-shrink: 0;
    margin-left: auto;

    :deep(.el-form) {
      display: flex;
      flex-wrap: nowrap;
      align-items: center;
      gap: 12px;

      .el-form-item {
        display: flex;
        align-items: center;
        margin-bottom: 0;
        margin-right: 0;
        flex-shrink: 0;

        .el-form-item__label {
          display: flex;
          align-items: center;
          padding-right: 6px;
          height: auto;
          flex-shrink: 0;
          font-size: 14px;
          color: $gray-9;
        }

        .el-form-item__content {
          display: flex;
          align-items: center;
          line-height: 1;
          flex-shrink: 0;
        }
      }
    }

    :deep(.el-input__inner),
    :deep(.el-select .el-input__inner) {
      height: 32px;
      line-height: 32px;
      border-radius: 3px;
      border-color: $gray-4;
      font-size: 14px;
      color: $gray-9;
      &::placeholder {
        color: $gray-6;
      }
      &:focus {
        border-color: $brand-primary;
      }
    }

    :deep(.el-button) {
      height: 32px;
      padding: 0 16px;
      border-radius: 3px;
      font-size: 14px;
    }
  }
}

.el-checkbox {
  display: flex;
  align-items: center;
  height: 32px;
  flex-shrink: 0;
  font-size: 14px;
  color: $gray-9;
}

// ============================================================
// 搜索栏
// ============================================================
.search-bar {
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  padding: 0;
  flex-shrink: 0;

  :deep(.el-form) {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 16px;

    .el-form-item {
      margin-bottom: 0;
      margin-right: 0;

      .el-form-item__label {
        font-size: 14px;
        color: $gray-9;
        padding-right: 6px;
      }

      .el-input__inner,
      .el-select .el-input__inner {
        height: 32px;
        line-height: 32px;
        border-radius: 3px;
        border-color: $gray-4;
        font-size: 14px;
        color: $gray-9;
        &::placeholder {
          color: $gray-6;
        }
        &:focus {
          border-color: $brand-primary;
        }
      }
    }
  }
}

// ============================================================
// 主表格
// ============================================================
.main-table-wrap {
  background: #fff;
  border: 1px solid $gray-3;
  border-radius: 4px;
  padding: 0;
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;

  .table-scroll-wrapper {
    flex: 1;
    min-height: 0;
    overflow: hidden;

    :deep(.el-table) {
      font-size: 14px;
      color: $gray-9;

      // 单元格内容一律不换行，超出部分由 show-overflow-tooltip 提示
      .cell {
        white-space: nowrap;
      }

      th.el-table__cell {
        background: $gray-1;
        color: $gray-9;
        font-weight: 600;
        font-size: 14px;
        height: 40px;
        padding: 0;
        .cell {
          line-height: 40px;
          padding: 0 12px;
          white-space: nowrap;
        }
      }

      td.el-table__cell {
        height: 40px;
        padding: 0;
        .cell {
          line-height: 40px;
          padding: 0 12px;
          white-space: nowrap;
        }
      }

      .current-row > td.el-table__cell {
        background: $brand-focus !important;
      }
      tbody tr:hover > td.el-table__cell {
        background: $brand-hover !important;
      }

      th.el-table__cell.is-leaf,
      td.el-table__cell {
        border-bottom-color: $gray-3;
      }
    }
  }
}

.pagination-wrap {
  flex-shrink: 0;
  padding: 12px 16px 0;

  :deep(.el-pagination) {
    font-size: 14px;
    .el-pagination__total {
      color: $gray-9;
    }
    .el-pager li {
      min-width: 28px;
      height: 28px;
      line-height: 28px;
      border-radius: 3px;
      font-size: 14px;
      color: $gray-9;
      &.active {
        background: $brand-primary;
        color: #fff;
      }
      &:hover {
        color: $brand-primary;
      }
    }
    .btn-prev,
    .btn-next {
      min-width: 28px;
      height: 28px;
      line-height: 28px;
    }
  }
}

// ============================================================
// Figma 状态标签
// ============================================================
.figma-status-tag {
  border-radius: 4px;
  padding: 2px 8px;
  height: 22px;
  line-height: 18px;
  font-size: 12px;
  font-weight: 400;
  border-width: 1px;
  border-style: solid;

  &.el-tag--success {
    background: $success-bg;
    border-color: $success-border;
    color: $success-text;
  }
  &.el-tag--danger {
    background: $error-bg;
    border-color: $error-border;
    color: $error-text;
  }
  &.el-tag--warning {
    background: $warning-bg;
    border-color: $warning-border;
    color: $warning-text;
  }
  &.el-tag--info {
    background: $gray-1;
    border-color: $gray-3;
    color: rgba(0, 0, 0, 0.9);
  }
}

// ============================================================
// 底部 Tabs
// ============================================================
.bottom-tabs-wrap {
  background: #fff;
  border: 1px solid $gray-3;
  border-radius: 4px;
  flex-shrink: 0;
  min-height: 280px;
  overflow: hidden;
}

.bottom-tabs {
  :deep(.el-tabs__header) {
    padding-left: 16px;
    margin-bottom: 0;
    border-bottom: 1px solid $gray-3;
  }
  :deep(.el-tabs__nav-wrap::after) {
    display: none;
  }
  :deep(.el-tabs__item) {
    height: 48px;
    line-height: 48px;
    font-size: 14px;
    color: $gray-9;
    padding: 0 16px;
    &.is-active {
      color: $brand-primary;
      font-weight: 500;
    }
    &:hover {
      color: $brand-primary;
    }
  }
  :deep(.el-tabs__active-bar) {
    height: 3px;
    background: $brand-primary;
    border-radius: 2px 2px 0 0;
  }
}

.tab-table-wrap {
  width: 100%;
  padding: 12px 16px;

  .tab-table-inner {
    height: 200px;
  }

  :deep(.el-table) {
    font-size: 14px;
    color: $gray-9;

    .cell {
      white-space: nowrap;
    }

    th.el-table__cell {
      background: $gray-1;
      color: $gray-9;
      font-weight: 600;
      font-size: 14px;
      height: 40px;
      padding: 0;
      .cell {
        line-height: 40px;
        padding: 0 12px;
        white-space: nowrap;
      }
    }
    td.el-table__cell {
      height: 40px;
      padding: 0;
      .cell {
        line-height: 40px;
        padding: 0 12px;
        white-space: nowrap;
      }
    }
    tbody tr:hover > td.el-table__cell {
      background: $brand-hover !important;
    }

    th.el-table__cell.is-leaf,
    td.el-table__cell {
      border-bottom-color: $gray-3;
    }
  }
}

// ============================================================
// 申请驳回弹窗
// ============================================================
.reject-dialog-header {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  font-weight: 500;
  color: $gray-9;
}

// ============================================================
// 响应式
// ============================================================
@media (max-width: 1024px) {
  .top-btn-group {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }

  .search-bar :deep(.el-form) {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
}

@media (max-width: 768px) {
  .sqsh-page {
    padding: 8px;
  }
}
</style>
