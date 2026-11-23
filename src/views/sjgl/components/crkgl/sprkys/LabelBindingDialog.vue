<script setup>
import { computed, nextTick, ref } from "vue";
import PdfViewer from "@/components/PdfViewer/index.vue";
import { getPrintConfigApi } from "@/api/server/print";
import { getStockInPrintLabels } from "@/api/server/sjgl/reagentBarcodeRule";
import { useSso } from "@/stores/sso.js";
import { bindLabel, getLabelProgress } from "@/api/server/sjgl/reagentBaseData";

const emit = defineEmits(["closed"]);
const visible = ref(false);
const loading = ref(false);
const scanning = ref(false);
const activeRow = ref({});
const progressData = ref({});
const barcode = ref("");
const barcodeInput = ref();
const previewLabel = ref(null);
const previewConfig = ref(null);
const previewError = ref("");
const viewerEvents = ref(null);
const orgId = computed(() => useSso().ssoData?.data?.orgId);
const percentage = computed(() => (progressData.value.total ? (progressData.value.bound / progressData.value.total) * 100 : 0));
let session = 0;
let generation = 0;

// 预览仅展示当前待绑定标签，加载失败也不影响扫码绑定。
const prepareCurrent = async () => {
  const value = progressData.value.currentBarcode;
  const current = session;
  const instance = ++generation;
  const valid = () => visible.value && session === current && generation === instance && progressData.value.currentBarcode === value;
  let dataValid = false;
  previewLabel.value = null;
  previewError.value = "";
  if (!value) return;
  try {
    const [res, config] = await Promise.all([
      getStockInPrintLabels(activeRow.value.stockInId, { detailId: activeRow.value.id, barcode: value }),
      previewConfig.value ? Promise.resolve(previewConfig.value) : getPrintConfigApi()
    ]);
    if (!valid()) return;
    if (res.code != 200 || !Array.isArray(res.data)) throw new Error("获取标签失败");
    const labels = res.data.filter((item) => String(item.detailId) === String(activeRow.value.id) && item.barcode === value);
    if (labels.length !== 1 || !labels[0].printTemplateId || !config?.serverUrl || !config?.token || !orgId.value) {
      throw new Error("标签数据或打印配置不完整");
    }
    viewerEvents.value = {
      onDataLoaded: ({ data }) => {
        if (!valid()) return;
        const datasets = Object.values(data || {}).filter(Array.isArray);
        const rows = datasets.flat().filter((row) => row && row.barcode != null);
        dataValid = datasets.every((items) => items.length <= 1) && rows.length === 1
          && String(rows[0].barcode) === value
          && String(rows[0].orgId ?? "") === String(orgId.value)
          && String(rows[0].detailId ?? "") === String(activeRow.value.id);
      },
      onReady: () => {
        if (!valid()) return;
        if (!dataValid) previewError.value = "模板数据与当前标签不匹配，请检查数据集配置";
      },
      onError: (error) => {
        if (valid()) previewError.value = error?.message || "标签加载失败";
      }
    };
    previewConfig.value = config;
    previewLabel.value = labels[0];
  } catch (error) {
    if (valid()) {
      previewError.value = error?.message || "标签加载失败";
    }
  }
};

const close = () => { session++; generation++; visible.value = false; };

// 绑定进度保存在后端，重新打开后从当前盒继续。
const open = async (row) => {
  const current = ++session;
  activeRow.value = { ...row };
  progressData.value = {};
  barcode.value = "";
  scanning.value = false;
  previewLabel.value = null;
  previewConfig.value = null;
  previewError.value = "";
  visible.value = true;
  loading.value = true;
  try {
    const res = await getLabelProgress(row.id);
    if (!visible.value || session !== current) return;
    progressData.value = res.data || {};
    prepareCurrent();
  } finally {
    if (session === current) {
      loading.value = false;
      await nextTick();
      if (visible.value && !progressData.value.complete) barcodeInput.value?.focus();
    }
  }
};

const scan = async () => {
  const value = barcode.value.trim();
  if (!value || loading.value || scanning.value || progressData.value.complete || !progressData.value.currentBarcode) return;
  const current = session;
  scanning.value = true;
  try {
    const res = await bindLabel({ detailId: activeRow.value.id, barcode: value });
    if (!visible.value || session !== current) return;
    progressData.value = res.data || {};
    prepareCurrent();
  } finally {
    if (session === current) {
      barcode.value = "";
      scanning.value = false;
      if (!progressData.value.complete) {
        await nextTick();
        barcodeInput.value?.focus();
      }
    }
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="条码绑定工作台" width="720px" append-to-body destroy-on-close :close-on-click-modal="false" :before-close="(done) => { close(); done(); }" @closed="emit('closed')">
    <div v-loading="loading">
      <div class="text-[#e6a23c] mb-[20px]">请严格按照系统顺序，将已打印的条码贴到盒子上后逐盒扫描绑定</div>
      <div class="flex justify-between mb-[12px]"><span>绑贴进度</span><span>{{ progressData.bound || 0 }}/{{ progressData.total || 0 }}</span></div>
      <el-progress :percentage="percentage" :show-text="false" class="mb-[24px]" />
      <div class="font-bold mb-[12px]">当前标签预览</div>
      <div v-if="progressData.complete" class="text-[#67c23a]">全部标签已绑定</div>
      <div v-else class="border border-[#e5e6eb] rounded p-[12px]">
        <el-alert v-if="previewError" :title="previewError" type="warning" :closable="false" show-icon />
        <div v-if="previewLabel && previewConfig" class="label-preview">
          <PdfViewer :key="previewLabel.barcode" mode="realtime" :show-toolbar="false" :enable-download="false"
            :template-id="String(previewLabel.printTemplateId)" :server-url="previewConfig.serverUrl" :token="previewConfig.token"
            :project-code="previewConfig.projectCode" :query-params="{ barcode: previewLabel.barcode, orgId, detailId: previewLabel.detailId }"
            @data-loaded="viewerEvents.onDataLoaded" @ready="viewerEvents.onReady" @error="viewerEvents.onError" />
        </div>
        <div v-else-if="!previewError">正在加载标签预览…</div>
        <div class="mt-[12px]">第 {{ progressData.currentSeq }} 盒：{{ progressData.currentBarcode }}</div>
      </div>
      <div class="mt-[24px] mb-[12px]">请将条码贴到盒子上后，扫描绑定</div>
      <el-input ref="barcodeInput" v-model="barcode" placeholder="等待扫描，回车确认" :disabled="loading || progressData.complete || scanning || !progressData.currentBarcode" @keyup.enter="scan" />
    </div>
    <template #footer>
      <el-button @click="close">取消</el-button>
      <el-button type="primary" :disabled="!progressData.complete" @click="close">绑定完成</el-button>
    </template>
  </el-dialog>
</template>

<style scoped>
.label-preview { height: 260px; }
/* 去掉预览器额外内边距，避免内部画布超出预览区域产生横纵滚动。 */
.label-preview :deep(.viewer-container) { padding: 0; }
</style>
