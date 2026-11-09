<script setup>
import { computed, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import PdfViewer from "@/components/PdfViewer/index.vue";
import { getPrintConfigApi } from "@/api/server/print";
import { useSso } from "@/stores/sso.js";

const visible = ref(false);
const silent = ref(false);
const loading = ref(false);
const error = ref("");
const rows = ref([]);
const index = ref(0);
const config = ref(null);
const viewer = ref();
const generation = ref(0);
const readyData = ref(false);
const printing = ref(false);
const current = computed(() => rows.value[index.value]);
const orgId = computed(() => useSso().ssoData?.data?.orgId);
const viewerEvents = ref(null);
let taskId = 0;
let resolveTask = null;

const finish = (success) => {
  taskId++;
  generation.value++;
  visible.value = false;
  const resolve = resolveTask;
  resolveTask = null;
  resolve?.(success);
};

watch(error, (message) => {
  if (message && silent.value && visible.value) {
    ElMessage.error(message);
    finish(false);
  }
}, { flush: "sync" });

const open = async (labels, options = {}) => {
  if (visible.value || printing.value) throw new Error("已有标签打印任务进行中");
  if (!Array.isArray(labels) || !labels.length) throw new Error("没有可打印的标签");
  silent.value = !!options.silent;
  if (options.batch) {
    const first = labels[0];
    const barcodes = labels.map((item) => String(item.barcode ?? ""));
    if (barcodes.some((barcode) => !barcode || barcode.includes(",")) || new Set(barcodes).size !== barcodes.length) {
      throw new Error("批量打印的条码不能为空、重复或包含英文逗号");
    }
    if (labels.some((item) => String(item.detailId) !== String(first.detailId) || String(item.printTemplateId) !== String(first.printTemplateId))) {
      throw new Error("批量打印的标签必须属于同一商品明细和模板");
    }
    rows.value = [{ ...first, barcode: barcodes.join(","), expectedBarcodes: barcodes }];
  } else {
    rows.value = labels.map((item) => ({ ...item, expectedBarcodes: [String(item.barcode ?? "")] }));
  }
  index.value = 0;
  error.value = "";
  config.value = null;
  visible.value = true;
  loading.value = true;
  const task = ++taskId;
  const completion = new Promise((resolve) => { resolveTask = resolve; });
  try {
    const result = await getPrintConfigApi();
    if (task !== taskId) return completion;
    if (!result?.serverUrl || !result?.token || !orgId.value) throw new Error("打印平台或机构配置不完整");
    config.value = result;
    loadCurrent();
  } catch (e) {
    if (task === taskId) error.value = e?.message || "获取打印配置失败";
  } finally {
    if (task === taskId) loading.value = false;
  }
  return completion;
};

const loadCurrent = () => {
  readyData.value = false;
  error.value = "";
  if (!current.value?.barcode || !current.value?.printTemplateId) {
    error.value = "标签条码或打印模板未配置";
    return;
  }
  const task = taskId;
  const instance = ++generation.value;
  const valid = () => task === taskId && instance === generation.value && visible.value;
  viewerEvents.value = {
    onDataLoaded: (payload) => { if (valid()) onDataLoaded(payload); },
    onReady: () => { if (valid()) onReady(valid); },
    onError: (e) => { if (valid()) error.value = e?.message || "标签加载失败"; }
  };
};

const onDataLoaded = ({ data }) => {
  const datasets = Object.values(data || {}).filter(Array.isArray);
  const barcodeRows = datasets.flat().filter((row) => row && row.barcode != null);
  const expected = current.value?.expectedBarcodes || [];
  const actual = barcodeRows.map((row) => String(row.barcode));
  const expectedSet = new Set(expected);
  readyData.value = expected.length > 0 && barcodeRows.length === expected.length
    && new Set(actual).size === expected.length
    && actual.every((barcode) => expectedSet.has(barcode))
    && barcodeRows.every((row) => String(row.orgId ?? "") === String(orgId.value)
      && String(row.detailId ?? "") === String(current.value?.detailId ?? ""))
    && datasets.filter((items) => items.length > 1).length <= 1
    && datasets.every((items) => items.length <= 1 || items.every((row) => row && row.barcode != null));
};

const onReady = async (valid) => {
  if (printing.value || error.value) return;
  if (!readyData.value) {
    error.value = "模板数据与当前标签不匹配，请检查数据集是否按机构、明细和条码查询并返回这些字段";
    return;
  }
  printing.value = true;
  try {
    const result = await viewer.value.printAuto("lis-barcode");
    if (result === false || result?.success === false) throw new Error(result?.message || "打印失败");
    if (!valid()) return;
    index.value++;
    if (index.value >= rows.value.length) {
      finish(true);
    } else {
      loadCurrent();
    }
  } catch (e) {
    if (valid()) error.value = (e?.message || "打印失败") + "；重试前请检查打印机是否已经出纸";
  } finally {
    printing.value = false;
  }
};

const retry = async () => {
  if (!config.value) {
    loading.value = true;
    const task = taskId;
    try {
      const result = await getPrintConfigApi();
      if (task !== taskId) return;
      if (!result?.serverUrl || !result?.token || !orgId.value) throw new Error("打印平台或机构配置不完整");
      config.value = result;
      loadCurrent();
    } catch (e) {
      if (task === taskId) error.value = e?.message || "获取打印配置失败";
    } finally {
      if (task === taskId) loading.value = false;
    }
  } else {
    loadCurrent();
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-if="!silent" v-model="visible" title="标签打印" width="520px" append-to-body :close-on-click-modal="false" :show-close="false" :close-on-press-escape="false">
    <div v-loading="loading || printing">
      <p>打印进度：{{ index }} / {{ rows.length }}</p>
      <p v-if="current">当前条码：{{ current.barcode }}</p>
      <el-alert v-if="error" :title="error" type="error" :closable="false" show-icon />
      <div v-if="visible && config && current && !error" class="print-viewer">
        <PdfViewer :key="generation" ref="viewer" mode="realtime" :headless="true" :show-toolbar="false" :enable-download="false"
          :template-id="current.printTemplateId" :server-url="config.serverUrl" :token="config.token"
          :project-code="config.projectCode" :query-params="{ barcode: current.barcode, orgId, detailId: current.detailId }"
          @data-loaded="viewerEvents.onDataLoaded" @ready="viewerEvents.onReady" @error="viewerEvents.onError" />
      </div>
    </div>
    <template #footer>
      <el-button :disabled="printing" @click="finish(false)">关闭</el-button>
      <el-button v-if="error" type="primary" :disabled="printing || loading" @click="retry">重试当前标签</el-button>
    </template>
  </el-dialog>
  <div v-if="silent && visible && config && current && !error" class="print-viewer">
    <PdfViewer :key="generation" ref="viewer" mode="realtime" :headless="true" :show-toolbar="false" :enable-download="false"
      :template-id="current.printTemplateId" :server-url="config.serverUrl" :token="config.token"
      :project-code="config.projectCode" :query-params="{ barcode: current.barcode, orgId, detailId: current.detailId }"
      @data-loaded="viewerEvents.onDataLoaded" @ready="viewerEvents.onReady" @error="viewerEvents.onError" />
  </div>
</template>

<style scoped>
.print-viewer { position: absolute; left: -9999px; width: 800px; height: 600px; overflow: hidden; }
</style>
