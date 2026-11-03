<script setup>
import { defineComponent, h, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { Viewer } from "@pdfme/ui";
import { generate } from "@pdfme/generator";
import { getPlugins } from "@/components/PdfViewer/plugins";
import { useTemplateLoader, useDataProcessor, usePrintService } from "@/components/PdfViewer/composables";

const PdfViewer = defineComponent({
  props: {
    templateId: { type: String, required: true },
    token: { type: String, required: true },
    serverUrl: { type: String, required: true },
    projectCode: { type: String, default: "" },
    queryParams: { type: Object, default: null }
  },
  emits: ["ready", "error", "template-loaded", "data-loaded"],
  setup(props, { emit, expose }) {
    const viewerElement = ref(null);
    const loader = useTemplateLoader(props, emit);
    const { handleRealtimeQuery } = useDataProcessor(props, loader, emit);
    let viewer;
    let disposed = false;
    let font;

    // 部分环境返回的字体响应长度比实际内容多，先读取字体表目录，再按实际长度请求。
    const loadFont = async () => {
      if (font) return font;
      const url = "/font/SourceHanSansSC-Medium.otf";
      const headerResponse = await fetch(url, { headers: { Range: "bytes=0-4095" } });
      if (!headerResponse.ok) throw new Error("预览字体加载失败");
      let buffer = await headerResponse.arrayBuffer();
      if (headerResponse.status == 206) {
        const header = new DataView(buffer);
        if (header.byteLength < 12 || ![0x4f54544f, 0x00010000].includes(header.getUint32(0))) throw new Error("预览字体格式不正确");
        const count = header.getUint16(4);
        if (12 + count * 16 > header.byteLength) throw new Error("预览字体目录不完整");
        // OpenType 表记录保存偏移和长度，末尾按 4 字节对齐。
        let length = 0;
        for (let i = 0; i < count; i++) {
          const offset = 12 + i * 16;
          length = Math.max(length, header.getUint32(offset + 8) + header.getUint32(offset + 12));
        }
        length = Math.ceil(length / 4) * 4;
        if (length < 12 || length > 64 * 1024 * 1024) throw new Error("预览字体长度不正确");
        const response = await fetch(url, { headers: { Range: `bytes=0-${length - 1}` } });
        if (response.status != 206) throw new Error("预览字体加载失败");
        buffer = await response.arrayBuffer();
        if (buffer.byteLength != length) throw new Error("预览字体数据不完整");
      }
      font = { SourceHanSansCN: { data: buffer, fallback: true } };
      return font;
    };

    // pdfme 使用普通对象，避免直接传入 Vue 响应式数据。
    const getViewerData = () => JSON.parse(JSON.stringify({
      template: loader.template.value,
      inputs: loader.inputs.value
    }));

    const getPdfBase64 = async () => {
      const pdf = await generate({
        ...getViewerData(),
        options: { font: await loadFont(), lang: "zh", title: "pdfme" },
        plugins: getPlugins()
      });
      let binary = "";
      for (const byte of pdf) binary += String.fromCharCode(byte);
      return btoa(binary);
    };
    const { printFile } = usePrintService(getPdfBase64);
    expose({ printFile });

    onMounted(async () => {
      try {
        if (!await loader.loadTemplateFromServer()) throw new Error("加载模板失败");
        if (props.queryParams) await handleRealtimeQuery(props.queryParams);
        const fonts = await loadFont();
        if (disposed) return;
        viewer = new Viewer({
          domContainer: viewerElement.value,
          ...getViewerData(),
          options: { font: fonts, lang: "zh", zoomLevel: 1, maxZoom: 250 },
          plugins: getPlugins()
        });
        emit("ready", viewer);
      } catch (error) {
        if (!disposed) emit("error", error);
      }
    });
    onBeforeUnmount(() => {
      disposed = true;
      viewer?.destroy();
    });
    return () => h("div", { ref: viewerElement, class: "reagent-label-viewer" });
  }
});

const props = defineProps({
  result: { type: Object, default: null },
  loading: { type: Boolean, default: false },
  error: { type: String, default: "" },
  disabled: { type: Boolean, default: false },
  selectionDisabled: { type: Boolean, default: false },
  barcode: { type: String, default: "" },
  records: { type: Array, default: () => [] },
  recordsLoading: { type: Boolean, default: false },
  recordsError: { type: String, default: "" }
});
defineEmits(["refresh", "search", "update:barcode"]);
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
      const barcodeRows = datasets.flat().filter((row) => row && (row.barcode != null || row.BARCODE != null));
      dataLoaded = datasets.every((rows) => rows.length <= 1) && barcodeRows.length == 1
        && String(barcodeRows[0].barcode ?? barcodeRows[0].BARCODE) == result.barcode
        && String(barcodeRows[0].orgId ?? barcodeRows[0].org_id ?? barcodeRows[0].ORG_ID ?? "") == String(result.queryParams.orgId);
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
      <el-select
        :model-value="barcode"
        :disabled="selectionDisabled"
        :loading="recordsLoading"
        filterable
        remote
        clearable
        reserve-keyword
        placeholder="查询并选择条码"
        :remote-method="(keyword) => $emit('search', keyword)"
        class="barcode-select"
        @visible-change="(open) => open && $emit('search', '')"
        @update:model-value="$emit('update:barcode', $event || '')"
      >
        <el-option
          v-for="record in records"
          :key="record.barcode"
          :value="record.barcode"
          :label="'条码：' + record.barcode + '　商品编码：' + (record.productCode || '—') + '　批号：' + (record.batchNo || '—')"
        />
      </el-select>
      <el-alert v-if="recordsError" :title="recordsError" type="warning" show-icon :closable="false" />
      <el-alert v-if="error || viewerError" :title="error || viewerError" type="warning" show-icon :closable="false" />
      <template v-else-if="viewerConfig && result">
        <div class="barcode-value">条码号：{{ result.barcode }}</div>
        <PdfViewer
          :key="viewerConfig.key"
          ref="viewerRef"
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
.label-preview { display: flex; flex-direction: column; min-width: 0; padding: 16px 24px 40px; background: #f2f2f2; color: #000; }
.preview-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
.section-title { margin: 0; font-size: 16px; font-weight: 700; line-height: 24px; }
.preview-content { display: flex; flex: 1; flex-direction: column; min-height: 420px; }
.barcode-select { width: 100%; margin-bottom: 16px; }
.barcode-value { margin-bottom: 12px; line-height: 22px; overflow-wrap: anywhere; }
.preview-viewer { flex: 1; min-height: 480px; overflow: auto; }
</style>
