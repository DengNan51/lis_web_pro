<script setup>
import { computed, onMounted, ref } from "vue";
import RequisitionFilters from "../lysq/RequisitionFilters.vue";
import RequisitionList from "../lysq/RequisitionList.vue";
import { getRequisitionPage, getOutboundSummary } from "@/api/server/sjgl/reagentRequisition";
import OutboundConfirmDialog from "./OutboundConfirmDialog.vue";

const confirmationRef = ref();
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
        <template #operation="{ row }"><el-button link type="primary" @click="confirmationRef.open(row)">确认出库</el-button></template>
      </RequisitionList>
    </section>
    <section class="flex min-h-[260px] flex-1 flex-col gap-[8px]">
      <div class="shrink-0 px-[16px] py-[4px] text-[14px] font-bold text-[#303133]">出库记录</div>
      <RequisitionList ref="tableRef" class="flex-1" :get-list-api="getOutboundListApi" outbound>
        <template #operation="{ row, toggle }"><el-button link type="primary" @click="toggle(row)">查看</el-button></template>
      </RequisitionList>
    </section>
    <OutboundConfirmDialog ref="confirmationRef" @success="search" />
  </div>
</template>
