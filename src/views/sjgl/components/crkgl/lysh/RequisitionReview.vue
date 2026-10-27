<script setup>
import { computed, onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { requestRecords } from "../requestRecords";
import RequisitionDetailDialog from "./RequisitionDetailDialog.vue";

const tab = ref("pending");
const detailRef = ref();
const columns = [
  { prop: "orderNo", label: "申领单号", minWidth: 190 },
  { prop: "createdAt", label: "申领时间", minWidth: 160 },
  { prop: "productName", label: "商品", minWidth: 240 },
  { prop: "quantity", label: "数量", width: 90 },
  { prop: "amount", label: "预估金额", width: 100 },
  { prop: "group", label: "专业组", minWidth: 130 },
  { prop: "instrument", label: "仪器", minWidth: 110 },
  { prop: "applicant", label: "申领人", width: 100 },
  { prop: "purpose", label: "用途", minWidth: 140 },
  { prop: "status", label: "状态", width: 110 },
  { prop: "operation", label: "操作", width: 140, fixed: "right" }
];

// 原型的待审核和全部申请分别展示，审批入口不补充未定义流程。
const rows = computed(() => (tab.value == "pending" ? requestRecords.value.filter((item) => item.status == "待审批") : requestRecords.value));

const tableRef = ref();
const query = ref({ keyword: "", date: "", group: "" });

// 使用现有示例模拟分页接口，分页参数由 ShowTable 提供。
const getListApi = async (params) => {
  const text = query.value.keyword.trim().toLowerCase();
  const filtered = rows.value.filter((row) => {
    if (text && ![row.orderNo, row.applicant, row.group].filter(Boolean).join(" ").toLowerCase().includes(text)) return false;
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

onMounted(search);
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">领用审批</div>
      <div class="shrink-0"><el-button type="primary" disabled>全部审批</el-button></div>
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入申请人/专业组/单号" clearable class="!w-[240px]" @keyup.enter="search" />
      <el-select v-model="query.group" placeholder="全部专业组" clearable class="!w-[150px]">
        <el-option v-for="item in ['生化组', '免疫组', '临检组']" :key="item" :label="item" :value="item" />
      </el-select>
      <div>
        <el-date-picker v-model="query.date" type="daterange" value-format="YYYY-MM-DD" placeholder="选择日期" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="px-[16px]">
      <el-tabs v-model="tab" @tab-change="search">
        <el-tab-pane label="待审核" name="pending" />
        <el-tab-pane label="全部申请" name="all" />
      </el-tabs>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #operation="{ row }">
          <el-button link type="primary" disabled>审批</el-button>
          <el-button link type="primary" @click="detailRef.open(row)">查看</el-button>
        </template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="row.status == '已驳回' ? 'danger' : row.status == '待审批' ? 'warning' : 'success'" size="small" effect="light">{{ row.status }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <RequisitionDetailDialog ref="detailRef" :columns="columns" />
  </div>
</template>
