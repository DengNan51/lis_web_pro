<script setup>
import { computed, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getCrossMatchingSampleInfo, getCrossMatchingSampleRelInfo, refuseCrossMatchingSample, relCrossMatchingSample } from "@/api/server/xkgl/bloodCrossMatching";

const emits = defineEmits(["sample-received", "sample-updated"]);
const visible = ref(false);
const mode = ref("receive");
const bloodApplyId = ref("");
const barCode = ref("");
const sampleInfo = ref({});
const queryLoading = ref(false);
const actionLoading = ref(false);

// 根据弹窗模式显示接收或样本信息标题。
const dialogTitle = computed(() => (mode.value == "receive" ? "样本接收" : "样本信息"));

// 已拒收样本不允许再次发起拒收操作。
const rejectDisabled = computed(() => sampleInfo.value.relSampleStatus == "2" || sampleInfo.value.isRefuseSample == 1);

// 将样本接收状态编码转换为弹窗显示文本。
const sampleStatusName = computed(() => {
  if (sampleInfo.value.relSampleStatus == "0") return "未接收";
  if (sampleInfo.value.relSampleStatus == "1") return "已接收";
  if (sampleInfo.value.relSampleStatus == "2") return "已拒收";
  return sampleInfo.value.relSampleStatusName;
});

// 查询当前弹窗对应的样本信息。
const loadSampleInfo = async () => {
  if (!visible.value) {
    sampleInfo.value = {};
    return;
  }
  if (!bloodApplyId.value || !barCode.value || queryLoading.value) return;

  queryLoading.value = true;
  try {
    const queryApi = mode.value == "receive" ? getCrossMatchingSampleRelInfo : getCrossMatchingSampleInfo;
    const res = await queryApi({ bloodApplyId: bloodApplyId.value, barCode: barCode.value });
    if (!res.data) {
      ElMessage.warning(mode.value == "receive" ? "未查询到条码对应的样本" : "暂无样本信息");
      closeDialog();
      return;
    }
    sampleInfo.value = res.data;
  } catch {
    closeDialog();
  } finally {
    queryLoading.value = false;
  }
};

// 关闭当前样本弹窗。
const closeDialog = () => {
  visible.value = false;
};

// 打开样本弹窗并查询对应条码信息。
const open = (options) => {
  mode.value = options.mode;
  bloodApplyId.value = options.bloodApplyId;
  barCode.value = options.barCode;
  sampleInfo.value = {};
  visible.value = true;
  loadSampleInfo();
};

defineExpose({ open, close: closeDialog });

// 确认接收当前样本。
const handleConfirmReceive = async () => {
  if (queryLoading.value || actionLoading.value || !bloodApplyId.value || !sampleInfo.value.barCode) return;
  actionLoading.value = true;
  try {
    await relCrossMatchingSample({ bloodApplyId: bloodApplyId.value, barCode: sampleInfo.value.barCode });
    closeDialog();
    ElMessage.success("样本接收成功");
    emits("sample-received");
  } catch {
    closeDialog();
  } finally {
    actionLoading.value = false;
  }
};

// 拒收当前样本，拒收前必须二次确认。
const handleReject = async () => {
  if (queryLoading.value || actionLoading.value || rejectDisabled.value || !bloodApplyId.value || !sampleInfo.value.barCode) return;

  const confirmed = await ElMessageBox.confirm("请确认是否拒收?", "拒收确认", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).catch(() => false);
  if (confirmed == false) return;

  actionLoading.value = true;
  try {
    await refuseCrossMatchingSample({ bloodApplyId: bloodApplyId.value, barCode: sampleInfo.value.barCode });
    sampleInfo.value = {
      ...sampleInfo.value,
      isRefuseSample: 1,
      relSampleStatus: "2",
      relSampleStatusName: "已拒收"
    };
    ElMessage.success("样本拒收成功");
    emits("sample-updated");
  } finally {
    actionLoading.value = false;
  }
};
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="dialogTitle"
    width="960px"
    destroy-on-close
    class="sample-dialog"
  >
    <div v-loading="queryLoading" class="sample-dialog-content">
      <div class="sample-patient-card">
      <div class="sample-patient-name">
          {{ sampleInfo.patientName }} · {{ sampleInfo.genderName }} · {{ sampleInfo.age }}岁
        </div>
        <div class="sample-patient-item">住院号：{{ sampleInfo.inpatientNo }}</div>
        <div class="sample-patient-item">床号：{{ sampleInfo.bedNo }}</div>
        <div class="sample-patient-item">科室：{{ sampleInfo.deptName }}</div>
        <div class="sample-patient-item">病区：{{ sampleInfo.wardName }}</div>
      </div>

      <div class="sample-info-table">
      <div class="sample-info-row">
        <div class="sample-info-label">医嘱项目：</div>
          <div class="sample-info-value">{{ sampleInfo.orderItemNames }}</div>
      </div>
      <div class="sample-info-row">
        <div class="sample-info-label">条码号：</div>
          <div class="sample-info-value">{{ sampleInfo.barCode }}</div>
      </div>
      <div class="sample-info-row">
        <div class="sample-info-label">采样人：</div>
          <div class="sample-info-value">{{ sampleInfo.sampleUserName }}</div>
      </div>
      <div class="sample-info-row">
        <div class="sample-info-label">采样时间：</div>
          <div class="sample-info-value">{{ sampleInfo.sampleTime }}</div>
      </div>
      <div class="sample-info-row">
        <div class="sample-info-label">当前状态：</div>
          <div class="sample-info-value" :class="{ 'is-received': sampleInfo.relSampleStatus == '1', 'is-rejected': rejectDisabled }">{{ sampleStatusName }}</div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="sample-dialog-footer">
        <el-button @click="closeDialog">取消</el-button>
        <el-button type="danger" plain :disabled="rejectDisabled || queryLoading || actionLoading" @click="handleReject">拒收</el-button>
        <el-button v-if="mode == 'receive'" type="primary" :loading="actionLoading" :disabled="queryLoading" @click="handleConfirmReceive">确认接收</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.sample-dialog :deep(.el-dialog__body) {
  padding: 8px 24px 24px;
}

.sample-patient-card {
  display: flex;
  align-items: center;
  gap: 26px;
  min-height: 52px;
  padding: 0 14px;
  border-radius: 8px;
  background: #eef4ff;
  color: #303133;
  font-size: 14px;
}

.sample-patient-name {
  flex: 1;
  min-width: 220px;
  color: #1f2937;
  font-size: 16px;
  font-weight: 600;
}

.sample-patient-item {
  white-space: nowrap;
}

.sample-info-table {
  margin-top: 16px;
  border-top: 1px solid #dcdfe6;
  border-left: 1px solid #dcdfe6;
}

.sample-info-row {
  display: flex;
  min-height: 42px;
  border-bottom: 1px solid #dcdfe6;
}

.sample-info-label {
  display: flex;
  width: 150px;
  flex-shrink: 0;
  align-items: center;
  padding: 0 14px;
  border-right: 1px solid #dcdfe6;
  background: #fafafa;
  color: #303133;
}

.sample-info-value {
  display: flex;
  flex: 1;
  align-items: center;
  min-width: 0;
  padding: 0 14px;
  border-right: 1px solid #dcdfe6;
  color: #303133;
  word-break: break-all;
}

.sample-info-value.is-rejected {
  color: #d54941;
}

.sample-info-value.is-received {
  color: #67c23a;
}

.sample-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
