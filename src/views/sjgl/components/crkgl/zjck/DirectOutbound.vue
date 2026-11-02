<script setup>
import { onMounted, ref } from "vue";
import { getDirectOutPage } from "@/api/server/sjgl/reagentAdjustment";
import ShowTable from "@/components/showTable/index.vue";
import DirectOutboundDialog from "./DirectOutboundDialog.vue";

const dialogRef = ref();
const columns = [
  { prop: "outNo", label: "出库单号", minWidth: 190 }, { prop: "outTime", label: "出库时间", minWidth: 160 },
  { prop: "warehouseName", label: "出库库房", minWidth: 120 }, { prop: "receiverName", label: "领用人", minWidth: 100 },
  { prop: "deptName", label: "使用部门", minWidth: 120 }, { prop: "detailSummary", label: "出库商品（批号）", minWidth: 240 },
  { prop: "totalQuantity", label: "数量", width: 90 },
  { prop: "totalAmount", label: "金额", width: 100 }, { prop: "statusName", label: "状态", width: 100 }
];

const tableRef = ref();
const query = ref({ keyword: "", date: "" });

// 一单一行，日期范围按接口要求包含结束当天。
const getListApi = (params) => getDirectOutPage({
  pageNum: params.pageNum, pageSize: params.pageSize, keyword: query.value.keyword,
  startDate: query.value.date ? `${query.value.date[0]} 00:00:00` : undefined,
  endDate: query.value.date ? `${query.value.date[1]} 23:59:59` : undefined
});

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
      <el-input v-model="query.keyword" placeholder="请输入出库单号/领用人" clearable class="!w-[240px]" @keyup.enter="search" />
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
        <template #statusName="{ row }">
          <el-tag v-if="row.statusName" type="success" size="small" effect="light">{{ row.statusName }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <DirectOutboundDialog ref="dialogRef" @submit="search" />
  </div>
</template>
