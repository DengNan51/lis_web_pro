<script setup>
import { onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import TransferDialog from "./TransferDialog.vue";

const dialogRef = ref();
const rows = ref([
  { id: "1", orderNo: "YK2061012-0001", createdAt: "2026-10-12 09:05", productName: "需氧血培养瓶", quantity: "2瓶", sourceWarehouse: "检验科二级库", targetWarehouse: "微生物培养室", operator: "XXX", status: "已完成", confirmation: "已确认" },
  { id: "2", orderNo: "YK2061012-0002", createdAt: "2026-10-12 09:10", productName: "谷丙转氨酶测定试剂盒", quantity: "3盒", sourceWarehouse: "检验科二级库", targetWarehouse: "生化组", operator: "XXX", status: "未完成", confirmation: "未确认" }
]);
const columns = [
  { prop: "orderNo", label: "移库单号", minWidth: 180 }, { prop: "createdAt", label: "移库时间", minWidth: 160 },
  { prop: "productName", label: "商品", minWidth: 240 }, { prop: "batchNo", label: "批号", minWidth: 120 },
  { prop: "quantity", label: "数量", width: 80 }, { prop: "sourceWarehouse", label: "移出", minWidth: 130 },
  { prop: "targetWarehouse", label: "移入", minWidth: 130 }, { prop: "operator", label: "操作人", width: 90 },
  { prop: "status", label: "状态", width: 100 }, { prop: "confirmation", label: "确认移库", width: 100 },
  { prop: "operation", label: "操作", width: 110, fixed: "right" }
];
// 仅更新当前页面明确的移库确认状态。
const confirmTransfer = (row) => {
  row.status = "已完成";
  row.confirmation = "已确认";
  search();
};

const tableRef = ref();
const query = ref({ keyword: "", date: "" });

// 使用现有示例模拟分页接口，分页参数由 ShowTable 提供。
const getListApi = async (params) => {
  const text = query.value.keyword.trim().toLowerCase();
  const filtered = rows.value.filter((row) => {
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
      <div class="text-[14px] font-bold text-[#303133]">商品移库</div>
      <div class="shrink-0"><el-button type="primary" @click="dialogRef.open()">新建移库</el-button></div>
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入单号/商品名称/批号" clearable class="!w-[240px]" @keyup.enter="search" />
      <div>
        <el-date-picker v-model="query.date" type="daterange" value-format="YYYY-MM-DD" placeholder="选择日期" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="px-[16px]">
      <div class="text-[14px] font-bold py-[4px]">移库记录</div>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #operation="{ row }">
          <el-button link type="primary" :disabled="row.confirmation == '已确认'" @click="confirmTransfer(row)">确认移库</el-button>
        </template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="row.status == '未完成' ? 'warning' : 'success'" size="small" effect="light">{{ row.status }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <TransferDialog ref="dialogRef" />
  </div>
</template>
