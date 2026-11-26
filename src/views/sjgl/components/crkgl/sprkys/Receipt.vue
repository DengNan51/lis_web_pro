<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import ReceiptRegisterDialog from "./ReceiptRegisterDialog.vue";
import AcceptanceDialog from "./AcceptanceDialog.vue";
import ReceiptItemsTable from "./ReceiptItemsTable.vue";
import LabelBindingDialog from "./LabelBindingDialog.vue";
import ReagentLabelPrintDialog from "./ReagentLabelPrintDialog.vue";
import { getStockInPrintLabels } from "@/api/server/sjgl/reagentBarcodeRule";
import { cancelAcceptStockIn, cancelStockIn, getReagentEnums, getStockInPage, getStockInSummary } from "@/api/server/sjgl/reagentBaseData";

const wizardRef = ref();
const acceptanceRef = ref();
const tableRef = ref();
const bindingRef = ref();
const labelPrintRef = ref();
const printingLabels = ref(false);
// 验收和补打共用批量打印入口，标签全部准备完成后只提交一次。
const printLabels = async (stockInId, detailId) => {
  if (printingLabels.value) {
    ElMessage.warning("已有标签打印任务进行中，请稍后补打标签");
    return false;
  }
  printingLabels.value = true;
  try {
    const res = await getStockInPrintLabels(stockInId, { detailId });
    if (res.code != 200 || !Array.isArray(res.data)) throw new Error("获取标签失败");
    const labels = res.data.filter((item) => detailId == null || String(item.detailId) === String(detailId));
    if (!labels.length) {
      ElMessage.warning("没有可打印的标签");
      return false;
    }
    return await labelPrintRef.value.open(labels);
  } catch (error) {
    ElMessage.error(error?.message || "获取标签失败");
    return false;
  } finally {
    printingLabels.value = false;
  }
};
const currentPage = ref(1);
const pageSize = ref(20);
const rows = ref([]);
const total = ref(0);
const loading = ref(false);
const summary = ref({ todayCount: 0, pendingCount: 0, todayAmount: 0 });
// 入库金额先按元取整，再换算为万。
const todayAmountInWan = computed(() => Math.trunc(summary.value.todayAmount) / 10000);
const typeOptions = ref([]);
const methodOptions = ref([]);
const resultOptions = ref([]);
const query = ref({ keyword: "", date: "", inMethod: "", inType: "" });
const appliedQuery = ref({ keyword: "", date: "", inMethod: "", inType: "" });
// 入库单状态编码：1-未验收，2-合格，3-部分合格，4-拒收，5-整单拒收，6-已取消
const PENDING = "1";
const CANCELLED = "6";
const dangerStatuses = ["4", "5", "6"];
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

// 顶部统计：今日入库、待验收、入库金额。
const loadSummary = async () => {
  const res = await getStockInSummary();
  summary.value = res.data || summary.value;
};

// 按已应用的条件查询当前页，入库日期为单日。
const loadPage = async () => {
  const filter = appliedQuery.value;
  loading.value = true;
  try {
    const res = await getStockInPage({
      pageNum: currentPage.value,
      pageSize: pageSize.value,
      keyword: filter.keyword,
      inMethod: filter.inMethod || "",
      inType: filter.inType || "",
      startDate: filter.date || undefined,
      endDate: filter.date || undefined
    });
    rows.value = res.data?.records || [];
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};

// 点击查询后应用条件并回到第一页。
const search = () => {
  appliedQuery.value = { ...query.value, keyword: query.value.keyword.trim() };
  currentPage.value = 1;
  loadPage();
};

// 切换分页。
const changePage = ({ page, size }) => {
  currentPage.value = page;
  pageSize.value = size;
  loadPage();
};

// 单据变化后刷新列表和统计。
const refresh = () => {
  loadPage();
  loadSummary();
};

// 新登记的单据排在最前，回到第一页查看。
const afterRegister = () => {
  currentPage.value = 1;
  refresh();
};

// 使用表格原生展开行展示整单商品，绑定入口也在明细行内。
const expandDetails = (row) => {
  tableRef.value.elTableRef.toggleRowExpansion(row);
};

// 取消验收：退回已计入的库存，库存已被使用时后端会拒绝。
const cancelAcceptance = async (row) => {
  try {
    await ElMessageBox.confirm("确定取消该单据的验收结果吗？已计入的库存将退回。", "提示", { type: "warning" });
  } catch {
    return;
  }
  await cancelAcceptStockIn(row.id);
  ElMessage.success("取消验收成功");
  refresh();
};

// 取消尚未验收的入库单。
const cancelReceipt = async (row) => {
  try {
    await ElMessageBox.confirm("确定取消该入库单吗？", "提示", { type: "warning" });
  } catch {
    return;
  }
  await cancelStockIn(row.id);
  ElMessage.success("取消成功");
  refresh();
};

onMounted(async () => {
  const enums = await getReagentEnums();
  typeOptions.value = enums.ReagentStockInTypeEnum;
  methodOptions.value = enums.ReagentStockInMethodEnum;
  // 整单拒收由整单质检决定，不作为逐行选项。
  resultOptions.value = enums.ReagentAcceptResultEnum.filter((item) => item.value != "4");
  refresh();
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
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">入库金额</div><div class="text-[20px] text-[#303133] mt-[4px]">{{ todayAmountInWan }}万</div></div>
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
    <div class="min-h-0 flex-1 flex flex-col px-[16px]" v-loading="loading">
      <ShowTable ref="tableRef" class="flex-1 min-h-0" :columns="columns" :data="rows" :pagination-is-show="false" :index-type="false" row-key="id">
        <template #details="{ row }">
          <div class="receipt-details">
            <div class="receipt-details__title"><span>商品明细</span><span class="receipt-details__count">{{ row.details?.length || 0 }} 项</span></div>
            <ReceiptItemsTable :details="row.details" :show-binding="row.status != CANCELLED" @bind="bindingRef.open($event)" @print="printLabels(row.id, $event.id)" />
          </div>
        </template>
        <template #orderNo="{ row }"><el-button link type="primary" @click="expandDetails(row)">{{ row.orderNo }}</el-button></template>
        <template #totalAmount="{ row }">{{ Number(row.totalAmount || 0).toFixed(2) }}</template>
        <template #operation="{ row }">
          <el-button v-if="row.status != PENDING && row.status != CANCELLED" link type="primary" @click="cancelAcceptance(row)">取消验收</el-button>
          <el-button v-else link type="primary" :disabled="row.status != PENDING" @click="acceptanceRef.open(row)">验收入库</el-button>
          <el-button link type="danger" :disabled="row.status != PENDING" @click="cancelReceipt(row)">取消入库</el-button>
        </template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="dangerStatuses.includes(row.status) ? 'danger' : row.status == PENDING ? 'warning' : 'success'" size="small" effect="light">{{ row.statusName }}</el-tag>
        </template>
      </ShowTable>
      <Pagination :page="currentPage" :size="pageSize" :total="total" @on-change="changePage" />
    </div>
    <ReceiptRegisterDialog ref="wizardRef" :type-options="typeOptions" @saved="afterRegister" />
    <AcceptanceDialog ref="acceptanceRef" :result-options="resultOptions" @saved="refresh" @print="printLabels($event)" />
    <LabelBindingDialog ref="bindingRef" @closed="loadPage" />
    <ReagentLabelPrintDialog ref="labelPrintRef" />
  </div>
</template>

<style scoped lang="scss">
/* 通过缩进和底色区分入库单与其商品明细。 */
.receipt-details {
  padding: 16px 24px 20px 32px;
  background: #f5f7fa;
}

.receipt-details__title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
  color: #303133;
  font-weight: 600;
}

.receipt-details__count {
  color: #909399;
  font-size: 12px;
  font-weight: 400;
}
</style>
