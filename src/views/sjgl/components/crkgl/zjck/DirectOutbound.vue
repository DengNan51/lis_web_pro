<script setup>
import { onMounted, ref } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import DirectOutboundDialog from "./DirectOutboundDialog.vue";

const dialogRef = ref();
const records = ref([
  { id: "1", orderNo: "CK20261015-014", createdAt: "2026-10-15 09:36", applicant: "XX", quantity: "2盒", status: "已出库" },
  { id: "2", orderNo: "", createdAt: "", quantity: "2瓶", status: "已出库" }
]);
const columns = [
  { prop: "orderNo", label: "出库单号", minWidth: 190 }, { prop: "createdAt", label: "出库时间", minWidth: 160 },
  { prop: "warehouse", label: "出库库房", minWidth: 120 }, { prop: "applicant", label: "领用人", minWidth: 100 },
  { prop: "group", label: "专业组", minWidth: 120 }, { prop: "productName", label: "出库商品", minWidth: 240 },
  { prop: "batchNo", label: "批号", minWidth: 110 }, { prop: "quantity", label: "数量", width: 90 },
  { prop: "amount", label: "金额", width: 100 }, { prop: "status", label: "状态", width: 100 }
];

// 每个选中的批号形成一条页面内记录，不编造单号、单价或金额。
const submitOutbound = (form) => {
  const createdAt = dayjs().format("YYYY-MM-DD HH:mm");
  records.value.push(...form.items.map((item) => ({ ...form, ...item, id: crypto.randomUUID(), orderNo: "", createdAt, quantity: `${item.quantity}${item.unit}`, status: "已出库" })));
  search();
};

const tableRef = ref();
const query = ref({ keyword: "", date: "" });

// 使用现有示例模拟分页接口，分页参数由 ShowTable 提供。
const getListApi = async (params) => {
  const text = query.value.keyword.trim().toLowerCase();
  const filtered = records.value.filter((row) => {
    if (text && ![row.orderNo, row.productName, row.batchNo].filter(Boolean).join(" ").toLowerCase().includes(text)) return false;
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

onMounted(search);
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">直接出库</div>
      <div class="shrink-0"><el-button type="primary" @click="dialogRef.open()">新增出库</el-button></div>
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入单号/商品名称/批号" clearable class="!w-[240px]" @keyup.enter="search" />
      <div>
        <el-date-picker v-model="query.date" type="daterange" value-format="YYYY-MM-DD" placeholder="选择日期" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="px-[16px]">
      <div class="text-[14px] font-bold py-[4px]">直接出库记录</div>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #status="{ row }">
          <el-tag v-if="row.status" type="success" size="small" effect="light">{{ row.status }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <DirectOutboundDialog ref="dialogRef" @submit="submitOutbound" />
  </div>
</template>
