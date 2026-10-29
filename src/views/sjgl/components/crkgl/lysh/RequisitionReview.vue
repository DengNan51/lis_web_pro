<script setup>
import { onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getRequisitionPage, reviewRequisition, reviewAllRequisitions, queryParams } from "@/api/server/sjgl/reagentRequisition";
const selected = ref([]);
// 全部审批明确限定为当前筛选条件，不扩大到其他专业组或日期。
const approveAll = async () => {
  try { await ElMessageBox.confirm("确认审批通过当前筛选范围内全部待审批申请？", "全部审批"); }
  catch { return; }
  reviewing.value = true;
  try {
    await reviewAllRequisitions(queryParams({}, query.value));
    ElMessage.success("审批成功");
    search();
  } finally { reviewing.value = false; }
};
const reviewing = ref(false);
const approve = async (ids, approved = true) => {
  let remark = "";
  try {
    if (approved) await ElMessageBox.confirm(`确认审批通过所选 ${ids.length} 张领用单？`, "领用审批");
    else remark = (await ElMessageBox.prompt("请输入驳回原因", "驳回申请", { inputValidator: value => !!value?.trim() || "请填写原因" })).value;
  } catch { return; }
  reviewing.value = true;
  try { await reviewRequisition({ ids, approved, remark }); ElMessage.success("审批成功"); selected.value = []; search(); }
  finally { reviewing.value = false; }
};
import RequisitionDetailDialog from "./RequisitionDetailDialog.vue";

const tab = ref("pending");
const detailRef = ref();
const columns = [
  { prop: "orderNo", label: "申领单号", minWidth: 190 },
  { prop: "createdAt", label: "申领时间", minWidth: 160 },
  { prop: "productSummary", label: "商品", minWidth: 240 },
  { prop: "amount", label: "预估金额", minWidth: 100 },
  { prop: "quantitySummary", label: "数量", width: 90 },
  { prop: "group", label: "专业组", minWidth: 130 },
  { prop: "instrumentNameSummary", label: "仪器", minWidth: 110 },
  { prop: "applyUserName", label: "申领人", width: 100 },
  { prop: "purpose", label: "用途", minWidth: 140 },
  { prop: "status", label: "状态", width: 110 },
  { prop: "operation", label: "操作", width: 140, fixed: "right" }
];

const tableRef = ref();
const query = ref({ keyword: "", date: "", group: "" });
const getListApi = params => getRequisitionPage({ ...queryParams(params, query.value), status: tab.value === "pending" ? "1" : null });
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
      <div class="shrink-0"><el-button type="primary" :loading="reviewing" @click="approveAll">全部审批</el-button><el-button type="primary" :disabled="!selected.length" :loading="reviewing" @click="approve(selected.map(row => row.id))">审批所选</el-button></div>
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
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id" :is-show-selection="true" :selectable="row => row.statusCode === '1'" @handle-selection-change="rows => selected = rows">
        <template #operation="{ row }">
          <el-button v-if="row.statusCode === '1'" link type="primary" :disabled="reviewing" @click="approve([row.id])">通过</el-button><el-button v-if="row.statusCode === '1'" link type="danger" :disabled="reviewing" @click="approve([row.id], false)">驳回</el-button>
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
