<script setup>
import { computed, onMounted, ref } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import DocumentWizard from "./DocumentWizard.vue";

const props = defineProps({ outbound: { type: Boolean, default: false } });
const wizardRef = ref();
const rows = ref(props.outbound ? [
  { id: "1", orderNo: "PS20261014-0001", type: "破损出库", reason: "耗材退回", status: "已审批" },
  { id: "2", orderNo: "PK20261014-0001", type: "盘亏出库", reason: "盘亏", status: "已驳回" }
] : [
  { id: "1", orderNo: "TK20261014-0001", type: "退库入库", reason: "耗材退回", status: "已审批" },
  { id: "2", orderNo: "PY20261014-0001", type: "盘盈入库", reason: "盘盈", status: "已驳回" }
]);
const columns = [
  { prop: "orderNo", label: "单据号", minWidth: 190 }, { prop: "createdAt", label: "时间", minWidth: 160 },
  { prop: "type", label: "类型", minWidth: 110 }, { prop: "productName", label: "商品", minWidth: 220 },
  { prop: "batchNo", label: "批号", minWidth: 120 }, { prop: "quantity", label: "数量", width: 80 },
  { prop: "reason", label: "原因", minWidth: 140 }, { prop: "operator", label: "操作人", width: 90 },
  { prop: "status", label: "状态", width: 100 }, { prop: "operation", label: "操作", width: 140, fixed: "right" }
];

// 两类调整单据按各自原型保留不同标题和单据类型。
const types = computed(() => props.outbound ? ["破损出库", "盘亏出库"] : ["退库入库", "盘盈入库"]);

// 提交只生成页面内单据，原型未定义的审批流程不自动流转。
const submitDocument = (form) => {
  rows.value.push({ ...form, id: crypto.randomUUID(), orderNo: "", createdAt: dayjs().format("YYYY-MM-DD HH:mm"), operator: form.keeper, status: "" });
  search();
};

const tableRef = ref();
const query = ref({ keyword: "", date: "", type: "" });

// 使用现有示例模拟分页接口，分页参数由 ShowTable 提供。
const getListApi = async (params) => {
  const text = query.value.keyword.trim().toLowerCase();
  const filtered = rows.value.filter((row) => {
    if (text && ![row.orderNo, row.productName, row.batchNo, row.reason].filter(Boolean).join(" ").toLowerCase().includes(text)) return false;
    if (query.value.type && row.type != query.value.type) return false;
    const date = query.value.date;
    if (!date) return true;
    if (!row.createdAt) return false;
    const rowDate = row.createdAt.slice(0, 10);
    return rowDate == date;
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
      <div class="text-[14px] font-bold text-[#303133]">{{ outbound ? '破损出库 / 盘亏出库' : '退库入库 / 盘盈入库' }}</div>
      <div class="shrink-0"><el-button type="primary" @click="wizardRef.open()">新建单据</el-button></div>
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入单号/商品名称/批号" clearable class="!w-[240px]" @keyup.enter="search" />
      <el-select v-model="query.type" placeholder="全部类型" clearable class="!w-[150px]">
        <el-option v-for="item in types" :key="item" :label="item" :value="item" />
      </el-select>
      <div>
        <el-date-picker v-model="query.date" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #operation>
          <el-button link type="primary" disabled>审批</el-button><el-button link type="danger" disabled>驳回</el-button>
        </template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="row.status == '已驳回' ? 'danger' : 'success'" size="small" effect="light">{{ row.status }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <DocumentWizard ref="wizardRef" title="新建单据" :direction="outbound ? '出库' : '入库'" :types="types" :reasons="outbound ? ['破损', '过期', '停用', '变质'] : []" @submit="submitDocument" />
  </div>
</template>
