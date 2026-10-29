<script setup>
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import StockPage from "./StockPage.vue";
import ReceiptRegisterDialog from "./ReceiptRegisterDialog.vue";
import { acceptStockIn, cancelStockIn, getReagentEnums, getStockInPage, getStockInSummary } from "@/api/server/sjgl/reagentBaseData";

const pageRef = ref();
const registerRef = ref();
const acceptanceVisible = ref(false);
const accepting = ref(false);
const activeRow = ref({});
const checks = ref([]);
const remark = ref("");
const rejectedAction = ref("");
const inspectionItems = ["外包装完好、无破损渗漏", "冷链温度符合 2-8℃ 要求", "合格证、说明书齐全", "注册证在效期内", "数量与入库登记一致"];
const rows = ref([]);
const total = ref(0);
const loading = ref(false);
const summary = ref({ todayCount: 0, pendingCount: 0, todayAmount: 0 });
const typeOptions = ref([]);
const methodOptions = ref([]);
const rejectActionOptions = ref([]);
// 验收状态编码：1-未验收
const PENDING = "1";

const columns = [
  { prop: "status", label: "验收状态", width: 100 },
  { prop: "orderNo", label: "入库单号", minWidth: 200 },
  { prop: "createdAt", label: "入库时间", minWidth: 160 },
  { prop: "type", label: "入库类型", minWidth: 120 },
  { prop: "method", label: "入库方式", minWidth: 110 },
  { prop: "warehouse", label: "入库仓库", minWidth: 130 },
  { prop: "productName", label: "商品名称", minWidth: 220 },
  { prop: "batchNo", label: "批号", minWidth: 120 },
  { prop: "expiryDate", label: "有效期", minWidth: 120 },
  { prop: "quantityText", label: "数量", width: 80 },
  { prop: "amount", label: "金额", width: 100 },
  { prop: "keeper", label: "库房负责人", minWidth: 110 },
  { prop: "operation", label: "操作", width: 250, fixed: "right" }
];
const filters = ref([
  { prop: "inMethod", placeholder: "全部入库方式", options: [] },
  { prop: "inType", placeholder: "全部入库类型", options: [] }
]);

// 接口字段转换为列表展示字段，状态列显示中文名称。
const toRow = (item) => ({
  ...item,
  statusCode: item.status,
  status: item.statusName,
  createdAt: item.createTime,
  type: item.inTypeName,
  method: item.inMethodName,
  warehouse: item.warehouseName,
  keeper: item.keeperName,
  quantityText: `${item.quantity}${item.packageUnit || ""}`
});

// 顶部统计：今日入库、待验收、今日入库金额。
const loadSummary = async () => {
  const res = await getStockInSummary();
  summary.value = res.data || summary.value;
};

// 按列表条件查询入库单，入库日期为单日。
const loadPage = async (query) => {
  loading.value = true;
  try {
    const res = await getStockInPage({
      pageNum: query.page,
      pageSize: query.size,
      keyword: query.keyword?.trim(),
      inMethod: query.inMethod || "",
      inType: query.inType || "",
      startDate: query.date || undefined,
      endDate: query.date || undefined
    });
    rows.value = (res.data?.records || []).map(toRow);
    total.value = res.data?.total || 0;
  } finally {
    loading.value = false;
  }
};

// 入库单变化后刷新列表和统计。
const refresh = () => {
  pageRef.value.refresh();
  loadSummary();
};

// 每次打开重新填写检查项，取消不会更改入库单状态。
const openAcceptance = (row) => {
  activeRow.value = row;
  checks.value = [];
  remark.value = "";
  rejectedAction.value = "";
  acceptanceVisible.value = true;
};

// 合格计入库存；不合格需选择处理方式。
const finishAcceptance = async (qualified) => {
  if (!qualified && !rejectedAction.value) {
    ElMessage.warning("请选择不合格处理方式");
    return;
  }
  accepting.value = true;
  try {
    await acceptStockIn({ id: activeRow.value.id, qualified, acceptItems: checks.value, acceptRemark: remark.value, rejectAction: qualified ? undefined : rejectedAction.value });
    ElMessage.success(qualified ? "验收合格，已计入库存" : "已记录验收不合格");
    acceptanceVisible.value = false;
    refresh();
  } finally {
    accepting.value = false;
  }
};

// 取消尚未验收的入库单。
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

onMounted(async () => {
  const enums = await getReagentEnums();
  typeOptions.value = enums.ReagentStockInTypeEnum;
  methodOptions.value = enums.ReagentStockInMethodEnum;
  rejectActionOptions.value = enums.ReagentRejectActionEnum;
  filters.value[0].options = methodOptions.value;
  filters.value[1].options = typeOptions.value;
  loadSummary();
});
</script>

<template>
  <StockPage ref="pageRef" title="商品入库-验收" subtitle="入库登记与验收同页完成：登记生成入库单后逐项检查，合格库存转可用" :columns="columns" :rows="rows" :filters="filters" :date-range="false" remote :total="total" :loading="loading" @query="loadPage">
    <template #actions><el-button type="primary" @click="registerRef.open()">手工登记入库</el-button></template>
    <template #summary>
      <div class="grid grid-cols-3 gap-[16px]">
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">今日入库</div><div class="text-[20px] text-[#303133] mt-[4px]">{{ summary.todayCount }} 笔</div></div>
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">待验收</div><div class="text-[20px] text-[#e6a23c] mt-[4px]">{{ summary.pendingCount }} 笔</div></div>
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">今日入库金额</div><div class="text-[20px] text-[#303133] mt-[4px]">{{ Number(summary.todayAmount || 0).toFixed(2) }}</div></div>
      </div>
    </template>
    <template #operation="{ row }">
      <el-button link type="primary" disabled>打印标签</el-button>
      <el-button link type="primary" :disabled="row.statusCode != PENDING" @click="openAcceptance(row)">验收入库</el-button>
      <el-button link type="danger" :disabled="row.statusCode != PENDING" @click="cancelReceipt(row)">取消入库</el-button>
    </template>
    <template #dialogs>
      <ReceiptRegisterDialog ref="registerRef" :type-options="typeOptions" @saved="refresh" />
      <el-dialog v-model="acceptanceVisible" :title="`验收入库 ${activeRow.orderNo}`" width="800px" append-to-body destroy-on-close :close-on-click-modal="false">
        <el-descriptions :column="2" border class="mb-[16px]">
          <el-descriptions-item label="商品">{{ activeRow.productName }}</el-descriptions-item><el-descriptions-item label="批号">{{ activeRow.batchNo }}</el-descriptions-item>
          <el-descriptions-item label="数量">{{ activeRow.quantityText }}</el-descriptions-item><el-descriptions-item label="入库单号">{{ activeRow.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="仓库">{{ activeRow.warehouse }}</el-descriptions-item><el-descriptions-item label="供应商">{{ activeRow.supplier }}</el-descriptions-item>
        </el-descriptions>
        <el-checkbox-group v-model="checks" class="flex flex-col gap-[8px] mb-[16px]">
          <el-checkbox v-for="item in inspectionItems" :key="item" :value="item">{{ item }}：合格</el-checkbox>
        </el-checkbox-group>
        <el-input v-model="remark" type="textarea" placeholder="备注" :rows="2" maxlength="500" />
        <div class="flex items-center gap-[12px] mt-[16px]">
          <span>不合格处理</span>
          <el-select v-model="rejectedAction" placeholder="请选择" class="!w-[160px]">
            <el-option v-for="item in rejectActionOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>
        <template #footer>
          <el-button @click="acceptanceVisible = false">返回</el-button>
          <el-button type="danger" plain :loading="accepting" @click="finishAcceptance(false)">验收不合格</el-button>
          <el-button type="primary" :loading="accepting" :disabled="checks.length != inspectionItems.length" @click="finishAcceptance(true)">验收合格入库</el-button>
        </template>
      </el-dialog>
    </template>
  </StockPage>
</template>
