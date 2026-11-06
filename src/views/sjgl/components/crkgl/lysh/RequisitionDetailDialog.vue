<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { getRequisitionDetail, reviewRequisition } from "@/api/server/sjgl/reagentRequisition";

const emit = defineEmits(["success"]);
const visible = ref(false);
const loading = ref(false);
const saving = ref(false);
const activeRow = ref({});
const remark = ref("");
let openVersion = 0;

// 打开最新单据详情，审核按钮只对待审批单据显示。
const open = async (row) => {
  const version = ++openVersion;
  loading.value = true;
  activeRow.value = {};
  remark.value = "";
  visible.value = true;
  try {
    const res = await getRequisitionDetail(row.id);
    if (version == openVersion) activeRow.value = res.data;
  } finally {
    if (version == openVersion) loading.value = false;
  }
};

// 审核接口按本单ID提交，驳回时要求填写原因。
const review = async (approved) => {
  if (saving.value || activeRow.value.status != "1") return;
  if (!approved && !remark.value.trim()) {
    ElMessage.warning("请填写驳回原因");
    return;
  }
  saving.value = true;
  try {
    await reviewRequisition({ ids: [activeRow.value.id], approved, remark: remark.value });
    ElMessage.success("审核成功");
    visible.value = false;
    emit("success");
  } finally {
    saving.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" :title="activeRow.status == '1' ? '领用审核' : '领用单详情'" width="900px" append-to-body destroy-on-close :close-on-click-modal="false" :show-close="!saving" :close-on-press-escape="!saving">
    <div v-loading="loading">
      <el-descriptions class="requisition-summary" :column="2" :label-width="90" border>
        <el-descriptions-item label="申领单号"><el-tooltip :content="String(activeRow.orderNo ?? '')" :disabled="!activeRow.orderNo" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.orderNo }}</span></el-tooltip></el-descriptions-item>
        <el-descriptions-item label="状态"><el-tooltip :content="String(activeRow.statusName ?? '')" :disabled="!activeRow.statusName" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.statusName }}</span></el-tooltip></el-descriptions-item>
        <el-descriptions-item label="申领人"><el-tooltip :content="String(activeRow.applyUserName ?? '')" :disabled="!activeRow.applyUserName" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.applyUserName }}</span></el-tooltip></el-descriptions-item>
        <el-descriptions-item label="专业组"><el-tooltip :content="String(activeRow.profession ?? '')" :disabled="!activeRow.profession" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.profession }}</span></el-tooltip></el-descriptions-item>
        <el-descriptions-item label="总金额"><el-tooltip :content="String(activeRow.amount ?? '')" :disabled="!activeRow.amount" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.amount }}</span></el-tooltip></el-descriptions-item>
        <el-descriptions-item label="用途"><el-tooltip :content="String(activeRow.purpose ?? '')" :disabled="!activeRow.purpose" placement="top" :popper-style="{ maxWidth: '500px', overflowWrap: 'anywhere' }"><span class="summary-value">{{ activeRow.purpose }}</span></el-tooltip></el-descriptions-item>
      </el-descriptions>
      <div class="my-[16px] font-bold">申领明细列表</div>
      <el-table :data="activeRow.items" border>
        <el-table-column prop="productName" label="商品名称" min-width="200" />
        <el-table-column prop="batchNo" label="批号" min-width="120" />
        <el-table-column label="申领数量" min-width="100"><template #default="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template></el-table-column>
        <el-table-column prop="expiryDate" label="效期" min-width="130" />
        <el-table-column prop="warehouseName" label="出库库房" min-width="130" />
        <el-table-column prop="specification" label="规格" min-width="100" />
      </el-table>
      <div class="mt-[16px]">
        <el-input v-if="activeRow.status == '1'" v-model="remark" type="textarea" :rows="3" maxlength="500" placeholder="审核意见（驳回时必填）" />
        <div v-else>审核意见：{{ activeRow.reviewRemark }}</div>
      </div>
    </div>
    <template #footer>
      <el-button :disabled="saving" @click="visible = false">关闭</el-button>
      <template v-if="activeRow.status == '1'">
        <el-button type="danger" :loading="saving" :disabled="loading" @click="review(false)">驳回</el-button>
        <el-button type="primary" :loading="saving" :disabled="loading" @click="review(true)">审核通过</el-button>
      </template>
    </template>
  </el-dialog>
</template>

<style scoped>
/* 固定描述列布局，长文本省略，避免撑宽弹窗或挤压标签。 */
.requisition-summary :deep(.el-descriptions__table) { table-layout: fixed; }
.requisition-summary :deep(.el-descriptions__label) { white-space: nowrap; }
.summary-value { display: block; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
</style>
