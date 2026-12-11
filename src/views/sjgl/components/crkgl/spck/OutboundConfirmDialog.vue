<script setup>
import { computed, nextTick, ref } from "vue";
import { ElMessage } from "element-plus";
import {
  getRequisitionDetail,
  previewRequisitionIssue,
  scanRequisitionIssueBarcode,
  issueRequisition
} from "@/api/server/sjgl/reagentRequisition";

const STRATEGY_BATCH = "1";
const STRATEGY_BOX = "2";

const emit = defineEmits(["success"]);
const visible = ref(false);
const saving = ref(false);
const scanning = ref(false);
const scanCode = ref("");
const scanInputRef = ref(null);
const activeRow = ref({ items: [] });
let openVersion = 0;

const needScan = computed(() =>
  (activeRow.value.items || []).some(
    (item) => item.barcodeStrategy === STRATEGY_BATCH || item.barcodeStrategy === STRATEGY_BOX
  )
);

const fefoBatchTip = computed(() => {
  const batches = Array.from(
    new Set((activeRow.value.items || []).map((item) => item.batchNo).filter(Boolean))
  );
  return batches.length ? `遵循先到期先出原则：建议选择批号 ${batches.join(" 和 ")} 的商品` : "";
});

const allVerified = computed(() => {
  const items = activeRow.value.items || [];
  return items.length > 0 && items.every((item) => Number(item.scannedCount) === Number(item.quantity));
});

const strategyLabel = (strategy) => {
  if (strategy === STRATEGY_BATCH) return "批条码";
  if (strategy === STRATEGY_BOX) return "盒条码";
  return "-";
};

const focusScanInput = () => {
  nextTick(() => scanInputRef.value?.focus?.());
};

const onDialogOpened = () => {
  if (needScan.value) {
    focusScanInput();
  }
};

// 查询最新单据详情，忽略先前点击尚未返回的请求。
const open = async (row) => {
  if (saving.value) {
    ElMessage.warning("正在确认出库，请稍候");
    return;
  }
  const version = ++openVersion;
  const [res, preview] = await Promise.all([getRequisitionDetail(row.id), previewRequisitionIssue(row.id)]);
  if (version != openVersion) {
    return;
  }
  const estimated = res.data.items || [];
  const actual = (preview.data || []).map((item) => {
    const strategy = item.barcodeStrategy || "NONE";
    const isTracked = strategy === STRATEGY_BATCH || strategy === STRATEGY_BOX;
    return {
      ...item,
      barcodeStrategy: strategy,
      scannedCount: isTracked ? 0 : Number(item.quantity),
      barcodes: []
    };
  });
  const totals = (items) => {
    const result = {};
    items.forEach((item) => {
      const key = `${item.stockId}:${item.instrumentId || ""}`;
      result[key] = (result[key] || 0) + Number(item.quantity);
    });
    return Object.entries(result).sort(([a], [b]) => a.localeCompare(b));
  };
  if (JSON.stringify(totals(estimated)) !== JSON.stringify(totals(actual))) {
    ElMessage.warning("库存已变化，请确认本次出库批次和数量");
  }
  scanCode.value = "";
  activeRow.value = { ...res.data, printTemplateId: row.printTemplateId, items: actual };
  visible.value = true;
  if (needScan.value) {
    focusScanInput();
  }
};

// 逐件扫码核验：批条码累加数量（也可手改）；盒条码逐盒去重累加（禁止手改）。
const handleScan = async () => {
  const barcode = scanCode.value.trim();
  if (!barcode || scanning.value || saving.value) {
    return;
  }
  const items = activeRow.value.items || [];
  // 前端先防重扫同一张盒条码
  const duplicatedBox = items.some(
    (item) => item.barcodeStrategy === STRATEGY_BOX && item.barcodes.includes(barcode)
  );
  if (duplicatedBox) {
    ElMessage.warning("该盒条码已扫描，请勿重复扫描");
    scanCode.value = "";
    focusScanInput();
    return;
  }
  scanning.value = true;
  try {
    const res = await scanRequisitionIssueBarcode(activeRow.value.id, { barcode });
    const data = res.data;
    const candidates = items.filter((item) => String(item.stockId) === String(data.stockId));
    const target = candidates.find((item) => Number(item.scannedCount) < Number(item.quantity));
    if (!target) {
      ElMessage.warning(`批号【${data.batchNo}】已达应出数量，请勿多扫`);
      return;
    }
    if (data.barcodeStrategy === STRATEGY_BOX) {
      target.barcodes.push(data.barcode);
      target.scannedCount = target.barcodes.length;
    } else {
      if (!target.barcodes.includes(data.barcode)) {
        target.barcodes.push(data.barcode);
      }
      target.scannedCount = (Number(target.scannedCount) || 0) + 1;
    }
    ElMessage.success(`核验成功：${data.productName}（批号 ${data.batchNo}）`);
  } finally {
    scanning.value = false;
    scanCode.value = "";
    focusScanInput();
  }
};

const removeBoxBarcode = (row, index) => {
  row.barcodes.splice(index, 1);
  row.scannedCount = row.barcodes.length;
};

// 确认出库成功后，把单据 ID 和列表返回的模板 ID 交给打印流程。
const submit = async () => {
  if (saving.value) {
    return;
  }
  if (!allVerified.value) {
    ElMessage.warning("请先完成全部商品的扫码核验，使已扫数量等于应出数量");
    return;
  }
  // 固定本次出库对象，网络请求完成后不再读取可变的当前行。
  const requisitionId = activeRow.value.id;
  saving.value = true;
  try {
    await issueRequisition(requisitionId, {
      items: activeRow.value.items.map(({ stockId, instrumentId, quantity, barcodes }) => ({
        stockId,
        instrumentId,
        quantity,
        barcodes: barcodes?.length ? barcodes : undefined
      }))
    });
    visible.value = false;
    emit("success", { id: requisitionId, printTemplateId: activeRow.value.printTemplateId });
    ElMessage.success("出库成功");
  } finally {
    saving.value = false;
  }
};
defineExpose({ open });
</script>
<template>
  <el-dialog
    v-model="visible"
    :title="`领用单确认出库 ${activeRow.orderNo || ''}`"
    width="1020px"
    append-to-body
    :close-on-click-modal="false"
    :close-on-press-escape="!saving"
    :show-close="!saving"
    @opened="onDialogOpened"
  >
    <div class="order-info-card">
      <div class="info-cell"><span class="info-label">申领单号：</span><span class="info-val">{{ activeRow.orderNo || "-" }}</span></div>
      <div class="info-cell"><span class="info-label">申领人：</span><span class="info-val">{{ activeRow.applyUserName || "-" }}</span></div>
      <div class="info-cell"><span class="info-label">用途：</span><span class="info-val">{{ activeRow.purpose || "-" }}</span></div>
      <div class="info-cell"><span class="info-label">目标仪器：</span><span class="info-val">{{ activeRow.instrumentNameSummary || "-" }}</span></div>
      <div class="info-cell"><span class="info-label">审批人：</span><span class="info-val">{{ activeRow.reviewUserName || "-" }}</span></div>
      <div class="info-cell"><span class="info-label">审批时间：</span><span class="info-val">{{ activeRow.reviewTime || "-" }}</span></div>
    </div>

    <div v-if="fefoBatchTip" class="fefo-banner">{{ fefoBatchTip }}</div>

    <div class="verify-card">
      <div v-if="needScan" class="verify-block">
        <div class="block-title">逐件核验</div>
        <div class="scan-bar">
          <el-input
            ref="scanInputRef"
            v-model="scanCode"
            placeholder="请扫码/输入批条码或盒条码，扫码枪输入后自动回车"
            clearable
            :disabled="scanning || saving"
            @keyup.enter="handleScan"
          />
          <el-button type="primary" :loading="scanning" :disabled="saving" @click="handleScan">核验</el-button>
        </div>
      </div>

      <div class="verify-block">
        <div class="block-title">明细核验</div>
        <el-table :data="activeRow.items" border class="issue-table">
          <el-table-column show-overflow-tooltip prop="productName" label="商品" min-width="150" />
          <el-table-column show-overflow-tooltip prop="specification" label="规格" width="110" />
          <el-table-column show-overflow-tooltip prop="batchNo" label="批号" width="110" />
          <el-table-column label="条码策略" width="88" align="center">
            <template #default="{ row }">
              <el-tag v-if="row.barcodeStrategy === STRATEGY_BOX" type="warning" size="small">盒条码</el-tag>
              <el-tag v-else-if="row.barcodeStrategy === STRATEGY_BATCH" type="primary" size="small">批条码</el-tag>
              <span v-else>{{ strategyLabel(row.barcodeStrategy) }}</span>
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip label="应出数量" width="90" align="center">
            <template #default="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template>
          </el-table-column>
          <el-table-column label="已扫/已出数量" width="160" align="center">
            <template #default="{ row }">
              <template v-if="row.barcodeStrategy === STRATEGY_BATCH">
                <el-input-number
                  v-model="row.scannedCount"
                  :min="0"
                  :max="Number(row.quantity)"
                  :step="1"
                  :precision="0"
                  :value-on-clear="0"
                  size="small"
                  controls-position="right"
                  class="batch-qty-input"
                />
              </template>
              <template v-else-if="row.barcodeStrategy === STRATEGY_BOX">
                <span :class="['scan-count', Number(row.scannedCount) === Number(row.quantity) ? 'is-done' : 'is-pending']">
                  {{ row.scannedCount }} / {{ row.quantity }}
                </span>
                <el-popover v-if="row.barcodes.length" placement="left" :width="280" trigger="click">
                  <template #reference>
                    <el-button link type="primary" size="small" class="view-barcodes-btn">已扫条码</el-button>
                  </template>
                  <div class="barcode-popover-list">
                    <div v-for="(code, idx) in row.barcodes" :key="code" class="barcode-popover-item">
                      <span>{{ idx + 1 }}. {{ code }}</span>
                      <el-button link type="danger" size="small" @click="removeBoxBarcode(row, idx)">移除</el-button>
                    </div>
                  </div>
                </el-popover>
              </template>
              <template v-else>
                <span class="scan-count is-done">{{ row.quantity }}</span>
              </template>
            </template>
          </el-table-column>
          <el-table-column show-overflow-tooltip prop="warehouseName" label="出库库房" width="105" />
          <el-table-column show-overflow-tooltip prop="instrumentName" label="使用仪器" width="105" />
          <el-table-column show-overflow-tooltip prop="expiryDate" label="效期" width="105" />
        </el-table>
      </div>
    </div>
    <template #footer>
      <el-button :disabled="saving" @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="saving" :disabled="activeRow.status != '2' || !allVerified" @click="submit">
        确认出库并打印
      </el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.order-info-card {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px 16px;
  padding: 12px 16px;
  background: #f5f7fa;
  border-radius: 6px;
  font-size: 13px;
}
.info-cell { display: flex; align-items: center; min-width: 0; }
.info-label { color: #606266; white-space: nowrap; }
.info-val { color: #303133; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fefo-banner {
  margin-top: 12px;
  padding: 8px 14px;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: #c45656;
  background: #fdf2e9;
  border-radius: 6px;
}
.verify-card {
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid #dcdfe6;
  border-radius: 8px;
}
.verify-block + .verify-block { margin-top: 14px; }
.block-title { margin-bottom: 8px; font-size: 14px; font-weight: 600; color: #303133; }
.scan-bar { display: flex; align-items: center; gap: 8px; }
.issue-table { width: 100%; }
.batch-qty-input { width: 100px; }
.scan-count { font-weight: 600; }
.scan-count.is-done { color: var(--el-color-success); }
.scan-count.is-pending { color: var(--el-color-warning); }
.view-barcodes-btn { margin-left: 6px; }
.barcode-popover-list { max-height: 220px; overflow-y: auto; }
.barcode-popover-item { display: flex; align-items: center; justify-content: space-between; padding: 4px 0; font-size: 13px; border-bottom: 1px solid var(--el-border-color-lighter); }
</style>
