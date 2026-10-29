<script setup>
import { onMounted, ref } from "vue";
import { getRequisitionPage, queryParams } from "@/api/server/sjgl/reagentRequisition";
import { getInstrumentList } from "@/api/server/sjgl/instrumentReagent";
import ShowTable from "@/components/showTable/index.vue";
import RequisitionDialog from "./RequisitionDialog.vue";
const instruments = ref([]);

const dialogRef = ref();
const columns = [
  { prop: "orderNo", label: "申领单号", minWidth: 190 }, { prop: "createdAt", label: "申领时间", minWidth: 160 },
  { prop: "productSummary", label: "商品", minWidth: 240 }, { prop: "amount", label: "预估金额", minWidth: 100 },
  { prop: "quantitySummary", label: "数量", width: 90 },
  { prop: "group", label: "专业组", minWidth: 140 },
  { prop: "applyUserName", label: "申领人", minWidth: 100 }, { prop: "purpose", label: "用途", minWidth: 140 },
  { prop: "status", label: "状态", width: 110 }, { prop: "operation", label: "操作", width: 110, fixed: "right" }
];

const submitRequest = () => search();
const tableRef = ref();
const query = ref({ keyword: "", date: "", group: "", instrument: "" });
const getListApi = params => getRequisitionPage(queryParams(params, query.value));

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
};

onMounted(async () => { search(); const res = await getInstrumentList({ status: 1 }); instruments.value = res.data || []; });
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">商品申领</div>
      <div class="shrink-0"><el-button type="primary" @click="dialogRef.open()">领用申请</el-button></div>
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入单号/商品名称/批号" clearable class="!w-[240px]" @keyup.enter="search" />
      <el-select v-model="query.group" placeholder="全部专业组" clearable class="!w-[150px]">
        <el-option v-for="item in ['生化组', '免疫组', '临检组']" :key="item" :label="item" :value="item" />
      </el-select>
      <el-select v-model="query.instrument" placeholder="全部仪器" clearable class="!w-[150px]">
        <el-option v-for="item in instruments" :key="item.id" :label="item.tname" :value="item.id" />
      </el-select>
      <div>
        <el-date-picker v-model="query.date" type="daterange" value-format="YYYY-MM-DD" placeholder="选择日期" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #operation="{ row }">
          <el-button link type="primary" @click="dialogRef.open(row)">再次申领</el-button>
        </template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="row.status == '已驳回' ? 'danger' : row.status == '待审批' ? 'warning' : 'success'" size="small" effect="light">{{ row.status }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <RequisitionDialog ref="dialogRef" @submit="submitRequest" />
  </div>
</template>
