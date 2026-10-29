<script setup>
import { onMounted, ref } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import { getRequisitionPage, getOutboundPage, getOutboundSummary } from "@/api/server/sjgl/reagentRequisition";
import OutboundConfirmDialog from "./OutboundConfirmDialog.vue";

const confirmationRef = ref();
const pendingRef = ref();
const pendingColumns = [
  { prop: "orderNo", label: "申领单号", minWidth: 190 },
  { prop: "createTime", label: "申领时间", minWidth: 160 },
  { prop: "applyUserName", label: "申领人", width: 90 },
  { prop: "profession", label: "专业组", minWidth: 110 },
  { prop: "instrumentNameSummary", label: "仪器", minWidth: 110 },
  { prop: "productSummary", label: "商品名称", minWidth: 210 },
  { prop: "batchNoSummary", label: "批号", minWidth: 100 },
  { prop: "quantitySummary", label: "数量", width: 80 },
  { prop: "amount", label: "金额", width: 90 },
  { prop: "reviewUserName", label: "审批人", width: 90 },
  { prop: "operation", label: "操作", width: 110, fixed: "right" }
];
const columns = [
  { prop: "orderNo", label: "出库单号", minWidth: 190 },
  { prop: "outboundTime", label: "出库时间", minWidth: 160 },
  { prop: "applyUserName", label: "申领人", minWidth: 100 },
  { prop: "profession", label: "专业组", minWidth: 120 },
  { prop: "instrumentName", label: "仪器", minWidth: 120 },
  { prop: "productName", label: "商品名称", minWidth: 220 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "quantity", label: "数量", width: 80 },
  { prop: "status", label: "状态", width: 100 },
  { prop: "operation", label: "操作", width: 90, fixed: "right" }
];
const tableRef = ref();
const query = ref({ keyword: "", date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")], group: "" });

// 默认展示今天的出库记录；日期筛选仍可查询历史记录。
const summary = ref({ todayCount: 0, pendingCount: 0, todayAmount: null });
// 出库流水直接使用后端字段，筛选条件与页面控件对应。
const getListApi = (params) => {
  return getOutboundPage({
    ...params,
    keyword: query.value.keyword,
    profession: query.value.group || null,
    startDate: query.value.date?.[0],
    endDate: query.value.date?.[1]
  });
};
// 待出库列表只查询已审批通过的领用单。
const getPendingListApi = (params) => {
  return getRequisitionPage({ ...params, status: "2" });
};

// 顶部统计由后端按单据计数，避免多条商品明细重复计数。
const loadSummary = async () => {
  const res = await getOutboundSummary();
  summary.value = res.data;
};

// 查询或确认出库后刷新两张列表及顶部统计。
const search = async () => {
  tableRef.value.getList({}, true);
  pendingRef.value.getList({}, true);
  await loadSummary();
};

onMounted(search);
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">领用出库</div>
    </div>
    <div class="px-[16px]">
      <div class="grid grid-cols-3 gap-[16px] mb-[12px]">
        <div class="border rounded p-[12px]">
          今日出库
          <div class="text-[20px]">{{ summary.todayCount }} 笔</div>
        </div>
        <div class="border rounded p-[12px]">
          待确认出库
          <div class="text-[20px]">{{ summary.pendingCount }} 笔</div>
        </div>
        <div class="border rounded p-[12px]">
          今日出库金额
          <div class="text-[20px]">{{ summary.todayAmount == null ? "" : `¥${summary.todayAmount}` }}</div>
        </div>
      </div>
      <div class="text-[14px] font-bold mb-[8px]">已审批领用单（待出库）</div>
      <div class="h-[190px]">
        <ShowTable ref="pendingRef" :columns="pendingColumns" :get-list-api="getPendingListApi" :index-type="false" row-key="id">
          <!-- 待出库为空时仅显示文字，不显示空状态图标。 -->
          <template #empty><span>暂无数据</span></template>
          <template #operation="{ row }">
            <el-button link type="primary" @click="confirmationRef.open(row)">确认出库</el-button>
          </template>
        </ShowTable>
      </div>
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入单号/商品名称/批号" clearable class="!w-[240px]" @keyup.enter="search" />
      <el-select v-model="query.group" placeholder="全部专业组" clearable class="!w-[150px]">
        <el-option v-for="item in ['生化组', '免疫组', '临检组']" :key="item" :label="item" :value="item" />
      </el-select>
      <div>
        <el-date-picker
          v-model="query.date"
          type="daterange"
          value-format="YYYY-MM-DD"
          placeholder="选择日期"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-[260px]"
        />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="px-[16px]">
      <div class="text-[14px] font-bold py-[4px]">出库记录</div>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #operation><el-button link type="primary" disabled>打印</el-button></template>
        <template #quantity="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template>
        <template #status="{ row }">
          <el-tag v-if="row.status" type="success" size="small" effect="light">{{ row.statusName }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <OutboundConfirmDialog ref="confirmationRef" @success="search" />
  </div>
</template>
