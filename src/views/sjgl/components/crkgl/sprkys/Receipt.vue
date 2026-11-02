<script setup>
import { computed, ref } from "vue";
import { ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import ReceiptRegisterDialog from "./ReceiptRegisterDialog.vue";
import AcceptanceDialog from "./AcceptanceDialog.vue";
import ReceiptItemsTable from "./ReceiptItemsTable.vue";
import LabelBindingDialog from "./LabelBindingDialog.vue";
import { typeOptions, methodOptions, initialReceipts } from "./prototypeData";

const wizardRef = ref();
const acceptanceRef = ref();
const tableRef = ref();
const bindingRef = ref();
const currentPage = ref(1);
const pageSize = ref(20);
const receipts = ref(initialReceipts.map((item) => ({
  ...item,
  details: item.details.map((detail) => ({ ...detail })),
  itemCount: item.details.length,
  totalQuantity: item.details.reduce((sum, detail) => sum + detail.quantity, 0),
  totalAmount: item.details.reduce((sum, detail) => sum + detail.amount, 0)
})));
const query = ref({ keyword: "", date: "", inMethod: "", inType: "" });
const appliedQuery = ref({ keyword: "", date: "", inMethod: "", inType: "" });
let previewId = receipts.value.length;
const columns = [
  { type: "expand", prop: "details", width: 50 },
  { prop: "status", label: "验收状态", width: 140 },
  { prop: "orderNo", label: "入库单号", minWidth: 190 },
  { prop: "createTime", label: "入库时间", minWidth: 160 },
  { prop: "inTypeName", label: "入库类型", minWidth: 120 },
  { prop: "inMethodName", label: "入库方式", minWidth: 110 },
  { prop: "warehouseName", label: "入库仓库", minWidth: 130 },
  { prop: "itemCount", label: "品项数", width: 90 },
  { prop: "totalQuantity", label: "总数量", width: 90 },
  { prop: "totalAmount", label: "总金额", width: 110 },
  { prop: "keeperName", label: "库房负责人", minWidth: 110 },
  { prop: "operation", label: "操作", width: 290, fixed: "right" }
];

// 统计仅来自本次页面预览，与后端实际库存和金额无关。
const summary = computed(() => {
  const today = dayjs().format("YYYY-MM-DD");
  const todayRows = receipts.value.filter((item) => item.createTime.startsWith(today) && item.status != "cancelled");
  return {
    todayCount: todayRows.length,
    pendingCount: receipts.value.filter((item) => item.status == "pending").length,
    todayAmount: todayRows.reduce((sum, item) => sum + item.totalAmount, 0)
  };
});

// 只筛选当前页面草稿，不调用或模拟后端分页接口。
const filteredRows = computed(() => receipts.value.filter((item) => {
  const filter = appliedQuery.value;
  if (filter.date && !item.createTime.startsWith(filter.date)) return false;
  if (filter.inType && item.inType != filter.inType) return false;
  if (filter.inMethod && item.inMethod != filter.inMethod) return false;
  return !filter.keyword || item.orderNo.includes(filter.keyword) || item.details.some((detail) => detail.productName.includes(filter.keyword) || detail.batchNo.includes(filter.keyword));
}));
// 本地分页保持与现有通用表格相同的交互。
const pageRows = computed(() => filteredRows.value.slice((currentPage.value - 1) * pageSize.value, currentPage.value * pageSize.value));

// 点击查询后应用条件并回到第一页。
const search = () => {
  appliedQuery.value = { ...query.value, keyword: query.value.keyword.trim() };
  currentPage.value = 1;
};

// 切换分页不访问入库接口。
const changePage = ({ page, size }) => {
  currentPage.value = page;
  pageSize.value = size;
};

// 使用表格原生展开行展示整单商品，绑定入口也在明细行内。
const expandDetails = (row) => {
  tableRef.value.elTableRef.toggleRowExpansion(row);
};

// 预览单据不生成正式单号，不写入服务端或浏览器持久存储。
const addReceipt = (draft) => {
  receipts.value.unshift({
    ...draft,
    id: ++previewId,
    orderNo: "待后端生成",
    createTime: dayjs().format("YYYY-MM-DD HH:mm:ss"),
    inMethod: "手工入库",
    inMethodName: "手工入库",
    itemCount: draft.details.length,
    status: "pending",
    statusName: "未验收"
  });
  search();
};

// 验收只写回本页草稿，不调用旧版整单合格布尔值接口。
const saveAcceptance = (result) => {
  const row = receipts.value.find((item) => item.id == result.id);
  Object.assign(row, result, { status: "accepted", statusName: "已验收" });
  if (result.wholeRejected) row.statusName = "整单拒收";
  if (!result.wholeRejected && result.details.every((item) => item.result == "qualified")) row.statusName = "合格";
  if (!result.wholeRejected && result.details.every((item) => item.result != "qualified")) row.statusName = "拒收";
};

// 撤回当前预览的验收，返回待验收状态，不撤销真实库存。
const cancelAcceptance = async (row) => {
  try {
    await ElMessageBox.confirm("确定取消该单据的验收结果吗？", "提示", { type: "warning" });
  } catch {
    return;
  }
  row.status = "pending";
  row.statusName = "未验收";
  row.checks = [];
  row.acceptRemark = "";
  row.wholeRejected = false;
  row.details.forEach((item) => { item.result = ""; });
};

// 取消只更新当前页面预览；保留未验收状态限制。
const cancelReceipt = async (row) => {
  try {
    await ElMessageBox.confirm("确定取消该入库单吗？", "提示", { type: "warning" });
  } catch {
    return;
  }
  row.status = "cancelled";
  row.statusName = "已取消";
};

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
    <div class="min-h-0 flex-1 flex flex-col px-[16px]">
      <ShowTable ref="tableRef" class="flex-1 min-h-0" :columns="columns" :data="pageRows" :pagination-is-show="false" :index-type="false" row-key="id">
        <template #details="{ row }">
          <div class="px-[24px] py-[16px]">
            <div class="font-bold mb-[12px]">商品明细列表</div>
            <ReceiptItemsTable :details="row.details" :show-binding="row.status != 'cancelled'" @bind="bindingRef.open($event)" />
          </div>
        </template>
        <template #orderNo="{ row }"><el-button link type="primary" @click="expandDetails(row)">{{ row.orderNo }}</el-button></template>
        <template #totalAmount="{ row }">{{ row.totalAmount.toFixed(2) }}</template>
        <template #operation="{ row }">
          <el-button v-if="row.status == 'accepted'" link type="primary" @click="cancelAcceptance(row)">取消验收</el-button>
          <el-button v-else link type="primary" :disabled="row.status != 'pending'" @click="acceptanceRef.open(row)">验收入库</el-button>
          <el-button link type="danger" :disabled="row.status != 'pending'" @click="cancelReceipt(row)">取消入库</el-button>
        </template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="['整单拒收', '拒收', '已取消'].includes(row.statusName) ? 'danger' : row.status == 'pending' ? 'warning' : 'success'" size="small" effect="light">{{ row.statusName }}</el-tag>
        </template>
      </ShowTable>
      <Pagination :page="currentPage" :size="pageSize" :total="filteredRows.length" @on-change="changePage" />
    </div>
    <ReceiptRegisterDialog ref="wizardRef" :type-options="typeOptions" @saved="addReceipt" />
    <AcceptanceDialog ref="acceptanceRef" @saved="saveAcceptance" />
    <LabelBindingDialog ref="bindingRef" />
  </div>
</template>
