<script setup>
import { onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import OutboundConfirmDialog from "./OutboundConfirmDialog.vue";

const confirmationRef = ref();
const pendingRef = ref();
const pendingRows = ref([
  { id: "1", orderNo: "SL20261015-014", createdAt: "2026-10-15 09:36", applicant: "XX", approver: "XXX", quantity: "2盒" },
  { id: "2", orderNo: "", createdAt: "", applicant: "", approver: "", quantity: "2瓶" }
]);
const records = ref([{ id: "1", orderNo: "CK20261015-014", createdAt: "", applicant: "XXXX", status: "已出库" }]);
const pendingColumns = [
  { prop: "orderNo", label: "申领单号", minWidth: 190 },
  { prop: "createdAt", label: "申领时间", minWidth: 160 },
  { prop: "applicant", label: "申领人", width: 90 },
  { prop: "group", label: "专业组", minWidth: 110 },
  { prop: "instrument", label: "仪器", minWidth: 110 },
  { prop: "productName", label: "商品名称", minWidth: 210 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "quantity", label: "数量", width: 80 },
  { prop: "amount", label: "金额", width: 90 },
  { prop: "approver", label: "审批人", width: 90 },
  { prop: "operation", label: "操作", width: 110, fixed: "right" }
];
const columns = [
  { prop: "orderNo", label: "出库单号", minWidth: 190 },
  { prop: "createdAt", label: "出库时间", minWidth: 160 },
  { prop: "applicant", label: "申领人", minWidth: 100 },
  { prop: "group", label: "专业组", minWidth: 120 },
  { prop: "instrument", label: "仪器", minWidth: 120 },
  { prop: "productName", label: "商品名称", minWidth: 220 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "quantity", label: "数量", width: 80 },
  { prop: "amount", label: "金额", width: 100 },
  { prop: "status", label: "状态", width: 100 }
];
const tableRef = ref();
const query = ref({ keyword: "", date: "", group: "" });

// 使用现有示例模拟分页接口，分页参数由 ShowTable 提供。
const getListApi = async (params) => {
  const text = query.value.keyword.trim().toLowerCase();
  const filtered = records.value.filter((row) => {
    if (text && ![row.orderNo, row.productName, row.batchNo].filter(Boolean).join(" ").toLowerCase().includes(text)) return false;
    if (query.value.group && row.group != query.value.group) return false;
    const date = query.value.date;
    if (!date) return true;
    if (!row.createdAt) return false;
    const rowDate = row.createdAt.slice(0, 10);
    return rowDate >= date[0] && rowDate <= date[1];
  });
  const start = (params.pageNum - 1) * params.pageSize;
  return { code: 200, data: { records: filtered.slice(start, start + params.pageSize), total: filtered.length } };
};

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
};

// 待出库单据通过同一查询入口加载，不显示分页。
const getPendingListApi = async () => ({ code: 200, data: pendingRows.value });

onMounted(() => {
  search();
  pendingRef.value.getList();
});
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">领用出库</div>
    </div>
    <div class="px-[16px]">
      <div class="grid grid-cols-3 gap-[16px] mb-[12px]">
        <div class="border border-[#e5e6eb] rounded p-[12px]">
          <div class="text-[13px] text-[#909399]">今日出库</div>
          <div class="text-[20px] mt-[4px]">—</div>
        </div>
        <div class="border border-[#e5e6eb] rounded p-[12px]">
          <div class="text-[13px] text-[#909399]">待确认出库</div>
          <div class="text-[20px] text-[#e6a23c] mt-[4px]">{{ pendingRows.length }} 条</div>
        </div>
        <div class="border border-[#e5e6eb] rounded p-[12px]">
          <div class="text-[13px] text-[#909399]">今日出库金额</div>
          <div class="text-[20px] mt-[4px]">—</div>
        </div>
      </div>
      <div class="text-[14px] font-bold mb-[8px]">已审批领用单（待出库）</div>
      <div class="h-[190px]">
        <ShowTable ref="pendingRef" :columns="pendingColumns" :get-list-api="getPendingListApi" :index-type="false" :pagination-is-show="false" row-key="id">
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
        <el-date-picker v-model="query.date" type="daterange" value-format="YYYY-MM-DD" placeholder="选择日期" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="px-[16px]">
      <div class="text-[14px] font-bold py-[4px]">今日出库记录</div>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #operation="{ row }"><el-button link type="primary" @click="openConfirmation(row)">确认出库</el-button></template>
        <template #status="{ row }">
          <el-tag v-if="row.status" type="success" size="small" effect="light">{{ row.status }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <OutboundConfirmDialog ref="confirmationRef" />
  </div>
</template>
