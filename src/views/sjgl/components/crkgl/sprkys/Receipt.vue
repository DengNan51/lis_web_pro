<script setup>
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import ReceiptRegisterDialog from "./ReceiptRegisterDialog.vue";
import AcceptanceDialog from "./AcceptanceDialog.vue";
import LabelBindingDialog from "./LabelBindingDialog.vue";
import { cancelStockIn, getReagentEnums, getStockInPage, getStockInSummary } from "@/api/server/sjgl/reagentBaseData";

const wizardRef = ref();
const acceptanceRef = ref();
const bindingRef = ref();
const summary = ref({ todayCount: 0, pendingCount: 0, todayAmount: 0 });
const typeOptions = ref([]);
const methodOptions = ref([]);
const rejectActionOptions = ref([]);
const columns = [
  { prop: "status", label: "验收状态", width: 100 },
  { prop: "orderNo", label: "入库单号", minWidth: 200 },
  { prop: "createTime", label: "入库时间", minWidth: 160 },
  { prop: "inTypeName", label: "入库类型", minWidth: 120 },
  { prop: "inMethodName", label: "入库方式", minWidth: 110 },
  { prop: "warehouseName", label: "入库仓库", minWidth: 130 },
  { prop: "productName", label: "商品名称", minWidth: 220 },
  { prop: "batchNo", label: "批号", minWidth: 120 },
  { prop: "expiryDate", label: "有效期", minWidth: 120 },
  { prop: "quantity", label: "数量", width: 80 },
  { prop: "amount", label: "金额", width: 100 },
  { prop: "keeperName", label: "库房负责人", minWidth: 110 },
  { prop: "operation", label: "操作", width: 250, fixed: "right" }
];

// 获取今日入库、待验收及今日入库金额。
const loadSummary = async () => {
  const res = await getStockInSummary();
  summary.value = res.data;
};

// 取消未验收单据后刷新列表和统计。
const cancelReceipt = async (row) => {
  try {
    await ElMessageBox.confirm(`确定取消入库单 ${row.orderNo} 吗？`, "提示", { type: "warning" });
  } catch (e) {
    return;
  }
  await cancelStockIn(row.id);
  ElMessage.success("取消成功");
  refresh();
};

const tableRef = ref();
const query = ref({ keyword: "", date: "", inMethod: "", inType: "" });

// 分页参数由 ShowTable 提供，入库日期按单日查询。
const getListApi = (params) => {
  return getStockInPage({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: query.value.keyword.trim(),
    inMethod: query.value.inMethod,
    inType: query.value.inType,
    startDate: query.value.date || undefined,
    endDate: query.value.date || undefined
  });
};

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
};

// 登记、验收及取消成功后按当前页刷新。
const refresh = () => {
  tableRef.value.getList();
  loadSummary();
};

onMounted(async () => {
  search();
  loadSummary();
  const enums = await getReagentEnums();
  typeOptions.value = enums.ReagentStockInTypeEnum;
  methodOptions.value = enums.ReagentStockInMethodEnum;
  rejectActionOptions.value = enums.ReagentRejectActionEnum;
});
</script>

<template>
  <div class="h-full flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">商品入库-验收</div>
      <div class="shrink-0"><el-button type="primary" @click="wizardRef.open()">手工登记入库</el-button></div>
    </div>
    <div class="px-[16px]">
      <div class="grid grid-cols-3 gap-[16px]">
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">今日入库</div><div class="text-[20px] text-[#303133] mt-[4px]">{{ summary.todayCount }} 笔</div></div>
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">待验收</div><div class="text-[20px] text-[#e6a23c] mt-[4px]">{{ summary.pendingCount }} 笔</div></div>
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">入库金额</div><div class="text-[20px] text-[#303133] mt-[4px]">{{ Number(summary.todayAmount).toFixed(2) }}</div></div>
      </div>
    </div>
    <div class="flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入单号/商品名称/批号" clearable class="!w-[240px]" @keyup.enter="search" />
      <el-select v-model="query.inMethod" placeholder="全部入库方式" clearable class="!w-[150px]">
        <el-option v-for="item in methodOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <el-select v-model="query.inType" placeholder="全部入库类型" clearable class="!w-[150px]">
        <el-option v-for="item in typeOptions" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <div>
        <el-date-picker v-model="query.date" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #operation="{ row }">
          <el-button link type="primary" @click="bindingRef.open(row)">绑定标签</el-button>
          <el-button link type="primary" :disabled="row.status != '1'" @click="acceptanceRef.open(row)">验收入库</el-button>
          <el-button link type="danger" :disabled="row.status != '1'" @click="cancelReceipt(row)">取消入库</el-button>
        </template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="['不合格', '已取消'].includes(row.statusName) ? 'danger' : row.status == '1' ? 'warning' : 'success'" size="small" effect="light">{{ row.statusName }}</el-tag>
        </template>
        <template #quantity="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template>
      </ShowTable>
    </div>
    <ReceiptRegisterDialog ref="wizardRef" :type-options="typeOptions" @saved="refresh" />
    <AcceptanceDialog ref="acceptanceRef" :reject-action-options="rejectActionOptions" @saved="refresh" />
    <LabelBindingDialog ref="bindingRef" />
  </div>
</template>
