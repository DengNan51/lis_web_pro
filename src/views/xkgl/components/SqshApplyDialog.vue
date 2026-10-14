<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getBloodApplyPage } from '@/api/server/xkgl/bloodApply'

const visible = ref(false)
const apply = ref({})
const loading = ref(false)
let requestId = 0

// 按申请单号查询完整申请，核对申请 ID 后展示；重复打开时只使用最新请求。
const open = async (id, applyNo) => {
  const currentRequestId = ++requestId
  apply.value = {}
  visible.value = true
  loading.value = true
  try {
    const res = await getBloodApplyPage({ pageNum: 1, pageSize: 9999, keyword: applyNo })
    if (currentRequestId != requestId) return
    const record = res.data.records.find((item) => item.id == id)
    if (!record) {
      visible.value = false
      ElMessage.warning('未查询到当前申请信息')
      return
    }
    apply.value = record
  } finally {
    if (currentRequestId == requestId) loading.value = false
  }
}

defineExpose({ open })
</script>

<template>
  <el-dialog
    v-model="visible"
    title="查看申请"
    width="min(1300px, 90vw)"
    top="8vh"
    :close-on-click-modal="false"
    destroy-on-close
  >
    <div v-loading="loading" class="apply-dialog-content">
      <!-- 患者信息和诊断占据弹窗顶部。 -->
      <div class="patient-summary">
        <div class="patient-main">
          <strong>{{ apply.bedNoName }} {{ apply.patientName }} {{ apply.genderName }} {{ apply.age }}</strong>
          <span>民族：{{ apply.nationName }}</span>
          <span>科室：{{ apply.applyDeptName }}</span>
          <span>住院号：{{ apply.inpatientNo }}</span>
          <span>入院日期：{{ apply.admissionTime }}</span>
        </div>
        <div class="patient-diagnosis">临床诊断：{{ apply.clinicalDiagnosisName }}</div>
      </div>

      <section class="apply-section">
        <div class="section-title">既往史</div>
        <div class="history-grid">
          <div>输血史：{{ apply.transfusionHistoryFlagName }}</div>
          <div>最近输血日期：{{ apply.lastTransfusionDate }}</div>
          <div>不良反应：{{ apply.adverseReactionFlagName }}</div>
          <div>不良反应说明：{{ apply.adverseReactionDescription }}</div>
          <div>孕产史：{{ apply.pregnancyHistoryFlagName }}</div>
          <!-- 孕次和产次共用一列，保持后续字段按四列对齐。 -->
          <div class="history-counts">
            <span>孕次：{{ apply.pregnancyCount }}</span>
            <span>产次：{{ apply.parityCount }}</span>
          </div>
          <div>特殊药物：{{ apply.specialDrugFlagName }}</div>
          <div>详细说明：{{ apply.specialDrugDescription }}</div>
          <div>骨髓移植：{{ apply.boneMarrowTransplantFlagName }}</div>
          <div>骨髓供者血型：{{ apply.boneMarrowDonorBloodTypeName }}</div>
          <div>器官移植：{{ apply.organTransplantFlagName }}</div>
          <div>器官供者血型：{{ apply.organDonorBloodTypeName }}</div>
        </div>
      </section>

      <section class="apply-section">
        <div class="section-heading">
          <div class="section-title">申请信息</div>
          <!-- 申请标识展示当前申请行的接口名称字段。 -->
          <span>抗筛标识：{{ apply.antibodyScreenFlagName }}</span>
          <span>大量用血：{{ apply.massiveTransfusionFlagName }}</span>
          <span>预定输血时间：{{ apply.plannedTransfusionTime }}</span>
          <!-- 患者血型取申请主表名称字段，与下方明细中的申请血型区分展示。 -->
          <span>是否加急：{{ apply.isUrgentName }}</span>
          <span>患者ABO血型：{{ apply.patientBloodTypeName }}</span>
          <span>患者RH血型：{{ apply.patientRhBloodTypeName }}</span>
        </div>
        <el-table :data="apply.detailList" border class="apply-detail-table">
          <el-table-column type="index" label="序号" width="60" />
          <el-table-column prop="aboName" label="申请血型" min-width="130" />
          <el-table-column prop="rhDName" label="RH" min-width="100" />
          <el-table-column prop="transfusionPurpose" label="输血目的" min-width="150" />
          <el-table-column prop="bloodProductName" label="申请血产品" min-width="160" />
          <el-table-column prop="applyAmount" label="申请量" min-width="110" />
          <el-table-column prop="unit" label="单位" min-width="100" />
          <el-table-column prop="bloodProductDescription" label="血产品说明" min-width="200" />
        </el-table>
      </section>

      <section class="apply-section">
        <div class="section-title">检验指标</div>
        <el-input :model-value="apply.labIndicators" type="textarea" :rows="5" readonly />
      </section>
    </div>
  </el-dialog>
</template>

<style scoped lang="scss">
.apply-dialog-content {
  max-height: 72vh;
  overflow-y: auto;
  padding: 8px 2px 2px;
}

.patient-summary {
  padding: 12px;
  border-radius: 8px;
  background: #f0f3ff;
  color: #4a4f5b;
}

.patient-main {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  padding-bottom: 12px;
  border-bottom: 1px solid #dde3f3;
}

.patient-main strong {
  color: #4277df;
  font-size: 16px;
}

.patient-diagnosis {
  padding-top: 12px;
}

.apply-section {
  margin-top: 20px;
}

.section-heading {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 20px;
  white-space: nowrap;
}

.section-title {
  width: 140px;
  margin-bottom: 8px;
  padding: 5px 10px;
  background: linear-gradient(90deg, #edf2ff, #fff);
  color: #4d5668;
  font-weight: 600;
}

.section-heading span {
  color: #606266;
}

.history-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  border-top: 1px solid #ebeef5;
  border-left: 1px solid #ebeef5;
}

.history-grid > div {
  min-height: 36px;
  padding: 8px 10px;
  border-right: 1px solid #ebeef5;
  border-bottom: 1px solid #ebeef5;
}

.history-grid > .history-counts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  padding: 0;
}

.history-counts > span {
  padding: 8px 10px;
}

.history-counts > span + span {
  border-left: 1px solid #ebeef5;
}

.apply-detail-table {
  width: 100%;
}

@media (max-width: 900px) {
  .history-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
