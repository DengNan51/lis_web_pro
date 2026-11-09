<script setup>
import { onBeforeUnmount, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import HttpSelect from "@/components/httpSelect/httpSelect.vue";
import PdfViewer from "@/components/PdfViewer/index.vue";

const props = defineProps({
  result: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  error: { type: String, default: "" },
  disabled: { type: Boolean, default: false },
  selectionDisabled: { type: Boolean, default: false },
  barcode: { type: String, default: "" },
  recordsKey: { type: String, required: true },
  httpFn: { type: Function, required: true },
  recordsError: { type: String, default: "" }
});
defineEmits(["refresh", "update:barcode"]);
const viewerRef = ref();
const viewerConfig = ref(null);
const viewerLoading = ref(false);
const viewerReady = ref(false);
const viewerError = ref("");
const printing = ref(false);
let generation = 0;

// 重建预览时忽略旧请求的回调，避免切换条码后显示过期数据。
watch(() => props.result, (result) => {
  const current = ++generation;
  viewerConfig.value = null;
  viewerLoading.value = false;
  viewerReady.value = false;
  viewerError.value = "";
  if (!result) return;
  viewerLoading.value = true;
  let dataLoaded = false;
  viewerConfig.value = {
    key: current,
    onDataLoaded: ({ data }) => {
      if (current != generation) return;
      // 只允许打印当前机构选中的单条条码，防止模板数据集返回多条记录。
      const datasets = Object.values(data || {}).filter(Array.isArray);
      const barcodeRows = datasets.flat().filter((row) => row && row.barcode != null);
      dataLoaded = datasets.every((rows) => rows.length <= 1) && barcodeRows.length == 1
        && String(barcodeRows[0].barcode) == result.barcode
        && String(barcodeRows[0].orgId ?? "") == String(result.queryParams.orgId)
        && (result.queryParams.detailId == null || String(barcodeRows[0].detailId ?? "") == String(result.queryParams.detailId));
    },
    onReady: () => {
      if (current != generation || viewerError.value) return;
      viewerLoading.value = false;
      if (!dataLoaded) {
        viewerError.value = "模板数据与所选条码或机构不匹配，请检查数据集配置";
        return;
      }
      viewerReady.value = true;
    },
    onError: (error) => {
      if (current != generation) return;
      viewerLoading.value = false;
      viewerReady.value = false;
      viewerError.value = error?.message || "标签模板加载失败，请重新预览";
    }
  };
}, { immediate: true, flush: "sync" });

// 与样本条码复用同一打印服务，生成 Base64 PDF 后打印，不依赖模板直渲能力。
const handlePrint = async () => {
  if (!viewerReady.value || !viewerRef.value || props.disabled || props.loading || printing.value) return;
  printing.value = true;
  try {
    await viewerRef.value.printFile("lis-barcode");
    ElMessage.success("预览标签打印成功");
  } catch (error) {
    ElMessage.error(error?.message || "预览标签打印失败");
  } finally {
    printing.value = false;
  }
};

onBeforeUnmount(() => generation++);
</script>

<template>
  <section class="label-preview">
    <div class="preview-heading">
      <h3 class="section-title">入库标签预览</h3>
      <div class="shrink-0">
        <el-button :disabled="disabled || loading || viewerLoading || printing" @click="$emit('refresh')">重新预览</el-button>
        <el-button type="primary" :disabled="disabled || loading || !viewerReady" :loading="printing" @click="handlePrint">打印预览</el-button>
      </div>
    </div>
    <div v-loading="loading || viewerLoading" class="preview-content">
      <HttpSelect
        :key="recordsKey"
        :model-value="barcode"
        :disabled="selectionDisabled"
        :http-fn="httpFn"
        label="label"
        value="selection"
        clearable
        reserve-keyword
        placeholder="查询并选择条码"
        class="barcode-select"
        @update:model-value="$emit('update:barcode', $event || '')"
      />
      <el-alert v-if="recordsError" :title="recordsError" type="warning" show-icon :closable="false" />
      <el-alert v-if="error || viewerError" :title="error || viewerError" type="warning" show-icon :closable="false" />
      <template v-else-if="viewerConfig && result">
        <div class="barcode-value">条码号：{{ result.barcode }}</div>
        <PdfViewer
          :key="viewerConfig.key"
          ref="viewerRef"
          mode="realtime"
          :show-toolbar="false"
          :enable-download="false"
          :template-id="result.printTemplateId"
          :server-url="result.printConfig.serverUrl"
          :token="result.printConfig.token"
          :project-code="result.printConfig.projectCode"
          :query-params="result.queryParams"
          class="preview-viewer"
          @data-loaded="viewerConfig.onDataLoaded"
          @ready="viewerConfig.onReady"
          @error="viewerConfig.onError"
        />
      </template>
      <el-empty v-else :description="loading ? '正在准备标签预览' : '请选择条码'" :image-size="80" />
    </div>
  </section>
</template>

<style scoped lang="scss">
.label-preview { display: flex; flex-direction: column; min-width: 0; min-height: 0; padding: 16px 24px 40px; background: #f2f2f2; color: #000; }
.preview-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
.section-title { margin: 0; font-size: 16px; font-weight: 700; line-height: 24px; }
/* 预览仅占剩余高度，避免公共组件的百分比高度撑高页面。 */
.preview-content { display: flex; flex: 1; flex-direction: column; min-height: 0; }
.barcode-select { width: 100%; margin-bottom: 16px; }
.barcode-value { margin-bottom: 12px; line-height: 22px; overflow-wrap: anywhere; }
.preview-viewer { flex: 1; width: 100%; min-width: 0; height: 0; min-height: 0; overflow: hidden; }
/* 容器宽度包含内边距，预览画布占满可用宽度。 */
.preview-viewer :deep(.viewer-container) { box-sizing: border-box; width: 100%; min-width: 0; min-height: 0; padding: 0; overflow-x: hidden; }
</style>
