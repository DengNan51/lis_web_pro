<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import PdfViewer from "@/components/PdfViewer/index.vue";
import { getPrintConfigApi } from "@/api/server/print";
import { useSso } from "@/stores/sso.js";
import RequisitionFilters from "../lysq/RequisitionFilters.vue";
import RequisitionList from "../lysq/RequisitionList.vue";
import { getRequisitionPage, getOutboundSummary } from "@/api/server/sjgl/reagentRequisition";
import OutboundConfirmDialog from "./OutboundConfirmDialog.vue";

const confirmationRef = ref();
const previewViewerRef = ref();
const previewConfig = ref();
const previewVisible = ref(false);
const previewReady = ref(false);
const printing = ref(false);
const printViewerRef = ref();
const directPrintConfig = ref();
const preparingPrint = ref(false);
const sso = useSso();
const pendingRef = ref();
const tableRef = ref();
const query = ref({ keyword: "", profession: "", date: "" });
const summary = ref({});

// 今日出库金额先按元取整，再换算为万。
const todayAmountInWan = computed(() => Math.trunc(summary.value.todayAmount) / 10000);

// 出库页按单据展示，避免按商品流水重复显示一张领用单。
const getListApi = (params, status) => getRequisitionPage({
  ...params,
  keyword: query.value.keyword,
  profession: query.value.profession,
  startDate: query.value.date?.[0],
  endDate: query.value.date?.[1],
  outbound: status == "4",
  status
});

// 待出库与出库记录分别使用后端审批通过、已出库状态。
const getPendingListApi = (params) => getListApi(params, "2");
const getOutboundListApi = (params) => getListApi(params, "4");

// 顶部统计来自后端，不使用当前页记录推算。
const loadSummary = async () => {
  const res = await getOutboundSummary();
  summary.value = res.data;
};

// 查询或出库完成后同时刷新两张列表和统计。
const search = async () => {
  await Promise.all([pendingRef.value.getList(true), tableRef.value.getList(true), loadSummary()]);
};

// 使用列表返回的模板，报表数据按领用单查询。
const openHandoverPrint = async (row, showPreview) => {
  if (preparingPrint.value || directPrintConfig.value) return;
  const orgId = sso.ssoData?.data?.orgId;
  if (!row.printTemplateId || !row.id || !orgId) {
    ElMessage.error("缺少交接单打印模板、领用单或机构信息");
    return;
  }
  preparingPrint.value = true;
  try {
    const { serverUrl, token, projectCode } = await getPrintConfigApi();
    if (!serverUrl || !token) {
      ElMessage.error("打印平台配置不完整");
      return;
    }
    const config = { serverUrl, token, projectCode, templateId: String(row.printTemplateId), mode: "realtime", queryParams: { id: row.id, orgId } };
    if (showPreview) {
      previewReady.value = false;
      previewConfig.value = config;
      previewVisible.value = true;
    } else {
      directPrintConfig.value = config;
    }
  } catch (error) {
    ElMessage.error(`准备交接单打印失败：${error.message}`);
  } finally {
    preparingPrint.value = false;
  }
};

// 首次打印与直接补打共用报告打印服务。
const printHandover = async (fromPreview) => {
  if (printing.value) return;
  printing.value = true;
  try {
    const viewer = fromPreview ? previewViewerRef.value : printViewerRef.value;
    await viewer.printFile("lis-report");
    if (fromPreview) previewVisible.value = false;
    ElMessage.success("打印成功");
  } catch (error) {
    ElMessage.error(`打印交接单失败：${error.message}`);
  } finally {
    if (!fromPreview) directPrintConfig.value = undefined;
    printing.value = false;
  }
};

const handlePrintLoadError = (error, fromPreview) => {
  if (fromPreview) previewReady.value = false;
  else directPrintConfig.value = undefined;
  ElMessage.error(`交接单加载失败：${error.message}`);
};

// 让列表刷新和打印预览各自完成，避免刷新失败阻断交接单预览。
const handleOutboundSuccess = (row) => {
  openHandoverPrint(row, true);
  return search();
};

onMounted(loadSummary);
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] overflow-auto bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">领用出库</div>
    </div>
    <RequisitionFilters v-model="query" @search="search" />
    <div class="grid shrink-0 grid-cols-3 gap-[16px] px-[16px]">
      <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">今日出库</div><div class="mt-[4px] text-[20px] text-[#303133]">{{ summary.todayCount }}<span v-if="summary.todayCount || summary.todayCount == 0"> 笔</span></div></div>
      <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">待确认出库</div><div class="mt-[4px] text-[20px] text-[#e6a23c]">{{ summary.pendingCount }}<span v-if="summary.pendingCount || summary.pendingCount == 0"> 笔</span></div></div>
      <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">今日出库金额</div><div class="mt-[4px] text-[20px] text-[#303133]"><span v-if="summary.todayAmount || summary.todayAmount == 0">{{ todayAmountInWan }}万</span></div></div>
    </div>
    <section class="flex min-h-[260px] flex-1 flex-col gap-[8px]">
      <div class="shrink-0 px-[16px] py-[4px] text-[14px] font-bold text-[#303133]">已审批领用单（待出库）</div>
      <RequisitionList ref="pendingRef" class="flex-1" :get-list-api="getPendingListApi" outbound pending>
        <template #operation="{ row }"><el-button link type="primary" :disabled="preparingPrint || !!directPrintConfig" @click="confirmationRef.open(row)">确认出库并打印交接单</el-button></template>
      </RequisitionList>
    </section>
    <section class="flex min-h-[260px] flex-1 flex-col gap-[8px]">
      <div class="shrink-0 px-[16px] py-[4px] text-[14px] font-bold text-[#303133]">出库记录</div>
      <RequisitionList ref="tableRef" class="flex-1" :get-list-api="getOutboundListApi" outbound>
        <template #operation="{ row, toggle }">
          <el-button link type="primary" @click="toggle(row)">查看</el-button>
          <el-button link type="primary" :disabled="preparingPrint || !!directPrintConfig" @click="openHandoverPrint(row, false)">打印</el-button>
        </template>
      </RequisitionList>
    </section>
    <OutboundConfirmDialog ref="confirmationRef" @success="handleOutboundSuccess" />
    <el-dialog v-model="previewVisible" title="检验科试剂/耗材领用交接单" width="80%" append-to-body destroy-on-close
      :close-on-click-modal="false" :close-on-press-escape="!printing" :show-close="!printing">
      <div class="h-[65vh] overflow-hidden">
        <PdfViewer v-if="previewVisible" ref="previewViewerRef" v-bind="previewConfig"
          @ready="previewReady = true" @error="handlePrintLoadError($event, true)" />
      </div>
      <template #footer>
        <el-button :disabled="printing" @click="previewVisible = false">关闭</el-button>
        <el-button type="primary" :disabled="!previewReady" :loading="printing" @click="printHandover(true)">打印交接单</el-button>
      </template>
    </el-dialog>
    <div v-if="directPrintConfig" class="fixed -left-[9999px] h-[600px] w-[800px] overflow-hidden" aria-hidden="true">
      <PdfViewer ref="printViewerRef" v-bind="directPrintConfig" headless :show-toolbar="false" :enable-download="false"
        @ready="printHandover(false)" @error="handlePrintLoadError($event, false)" />
    </div>
  </div>
</template>
