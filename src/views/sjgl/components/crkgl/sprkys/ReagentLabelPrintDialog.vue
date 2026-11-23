<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import PdfViewer from "@/components/PdfViewer/index.vue";
import { getPrintConfigApi } from "@/api/server/print";
import { useSso } from "@/stores/sso.js";

const visible = ref(false);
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

const fail = (message) => {
  ElMessage.error(message);
  finish(false);
};

const buildPrintRows = (labels) => {
  const groups = new Map();
  for (const item of labels) {
    const barcode = String(item.barcode ?? "");
    if (!barcode || item.detailId == null || !item.printTemplateId) {
      throw new Error("标签信息不完整，无法打印，请检查条码数据和模板设置");
    }
    if (barcode.includes(",")) {
      throw new Error("条码不能包含英文逗号（,），请检查条码内容");
    }
    const key = JSON.stringify([String(item.detailId), String(item.printTemplateId)]);
    if (!groups.has(key)) groups.set(key, { ...item, expectedBarcodes: [] });
    const group = groups.get(key);
    if (group.expectedBarcodes.includes(barcode)) throw new Error("批量打印的条码不能重复");
    group.expectedBarcodes.push(barcode);
  }
  return Array.from(groups.values(), (group) => ({ ...group, barcode: group.expectedBarcodes.join(",") }));
};

const open = async (labels) => {
  if (visible.value || printing.value) throw new Error("已有标签打印任务进行中");
  if (!Array.isArray(labels) || !labels.length) throw new Error("没有可打印的标签");
  rows.value = buildPrintRows(labels);
  index.value = 0;
  config.value = null;
  visible.value = true;
  const task = ++taskId;
  const completion = new Promise((resolve) => { resolveTask = resolve; });
  try {
    const result = await getPrintConfigApi();
    if (task !== taskId) return completion;
    if (!result?.serverUrl || !result?.token || !orgId.value) throw new Error("打印平台或机构配置不完整");
    config.value = result;
    loadCurrent();
  } catch (e) {
    if (task === taskId) fail(e?.message || "获取打印配置失败");
  }
  return completion;
};

const loadCurrent = () => {
  readyData.value = false;
  if (!current.value?.barcode || !current.value?.printTemplateId) {
    fail("标签条码或打印模板未配置");
    return;
  }
  const task = taskId;
  const instance = ++generation.value;
  const valid = () => task === taskId && instance === generation.value && visible.value;
  viewerEvents.value = {
    onDataLoaded: (payload) => { if (valid()) onDataLoaded(payload); },
    onReady: () => { if (valid()) onReady(valid); },
    onError: (e) => { if (valid()) fail(e?.message || "标签加载失败"); }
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
  if (printing.value || !visible.value) return;
  if (!readyData.value) {
    fail("模板数据与当前标签不匹配，请检查数据集是否按机构、明细和条码查询并返回这些字段");
    return;
  }
  printing.value = true;
  try {
    const result = await viewer.value.printTemplate("lis-barcode");
    if (result === false || result?.success === false) throw new Error(result?.message || "打印失败");
    if (!valid()) return;
    index.value++;
    if (index.value >= rows.value.length) {
      finish(true);
    } else {
      loadCurrent();
    }
  } catch (e) {
    if (valid()) fail((e?.message || "打印失败") + "；重试前请检查打印机是否已经出纸");
  } finally {
    printing.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <div v-if="visible && config && current" class="print-viewer">
    <PdfViewer :key="generation" ref="viewer" mode="realtime" :headless="true" :show-toolbar="false" :enable-download="false"
      :template-id="current.printTemplateId" :server-url="config.serverUrl" :token="config.token"
      :project-code="config.projectCode" :query-params="{ barcode: current.barcode, orgId, detailId: current.detailId }"
      @data-loaded="viewerEvents.onDataLoaded" @ready="viewerEvents.onReady" @error="viewerEvents.onError" />
  </div>
</template>

<style scoped>
.print-viewer { position: absolute; left: -9999px; width: 800px; height: 600px; overflow: hidden; }
</style>
