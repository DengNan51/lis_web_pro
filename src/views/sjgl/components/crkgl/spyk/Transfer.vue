<script setup>
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import TransferDialog from "./TransferDialog.vue";
import { cancelTransfer, confirmTransfer, getTransferPage } from "@/api/server/sjgl/reagentBaseData";
import { getBusinessPermissionByCode } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";

const dialogRef = ref();
const detailVisible = ref(false);
const selectedOrder = ref();
const columns = [
  { prop: "orderNo", label: "移库单号", minWidth: 180 }, { prop: "createTime", label: "移库时间", minWidth: 160 },
  { prop: "details", label: "商品明细", minWidth: 160 }, { prop: "sourceWarehouseName", label: "源仓库", minWidth: 130 },
  { prop: "operatorName", label: "操作人", width: 90 }, { prop: "remark", label: "移库备注", minWidth: 120 },
  { prop: "status", label: "状态", width: 100 }, { prop: "confirmation", label: "确认移库", width: 100 },
  { prop: "operation", label: "操作", width: 140, fixed: "right" }
];
// 当前页已包含明细，查看时直接展示该单所有商品和库位。
const showDetails = (row) => {
  selectedOrder.value = row;
  detailVisible.value = true;
};

// 点击时读取系统参数，由参数决定是否弹出二次确认。
const confirmRow = async (row) => {
  const res = await getBusinessPermissionByCode(["sjgl_002"]);
  const paramValue = res.data.sjgl_002?.paramValue;
  if (paramValue != "0" && paramValue != "1") {
    ElMessage.error("移库二次确认参数未配置或无效");
    return;
  }
  if (paramValue == "1") {
    try {
      await ElMessageBox.confirm(`确认移库单 ${row.orderNo} 的全部商品已移入各目标库位吗？`, "提示", { type: "warning" });
    } catch (e) {
      return;
    }
  }
  await confirmTransfer(row.id);
  ElMessage.success("确认成功");
  refresh();
};

// 撤销未完成单据后库存退回移出库位。
const cancelRow = async (row) => {
  try {
    await ElMessageBox.confirm(`确定撤销移库单 ${row.orderNo} 吗？库存将退回 ${row.sourceWarehouseName}`, "提示", { type: "warning" });
  } catch (e) {
    return;
  }
  await cancelTransfer(row.id);
  ElMessage.success("撤销成功");
  refresh();
};

const tableRef = ref();
const query = ref({ keyword: "", date: "" });

// 分页参数由 ShowTable 提供，日期按区间查询。
const getListApi = (params) => {
  return getTransferPage({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: query.value.keyword.trim(),
    startDate: query.value.date?.[0],
    endDate: query.value.date?.[1]
  });
};

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
};

// 确认、撤销后保留当前页刷新。
const refresh = () => {
  tableRef.value.getList();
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
          <el-button link type="primary" :disabled="row.status != '1'" @click="confirmRow(row)">确认移库</el-button>
          <el-button link type="danger" :disabled="row.status != '1'" @click="cancelRow(row)">撤销</el-button>
        </template>
        <template #status="{ row }">
          <el-tag v-if="row.status" :type="row.status == '1' ? 'warning' : row.status == '3' ? 'danger' : 'success'" size="small" effect="light">{{ row.statusName }}</el-tag>
        </template>
        <template #details="{ row }">
          <el-button link type="primary" @click="showDetails(row)">查看 {{ row.details?.length }} 条明细</el-button>
        </template>
        <template #confirmation="{ row }">{{ row.status == '2' ? '已确认' : row.status == '1' ? '未确认' : '—' }}</template>
      </ShowTable>
    </div>
    <TransferDialog ref="dialogRef" @saved="search" />
    <el-dialog v-model="detailVisible" :title="'移库明细 · ' + selectedOrder?.orderNo" width="min(940px, 94vw)" append-to-body destroy-on-close>
      <el-table v-if="selectedOrder" :data="selectedOrder.details" row-key="id" border max-height="420">
        <el-table-column prop="productName" label="商品" min-width="180" show-overflow-tooltip />
        <el-table-column prop="batchNo" label="批号" min-width="100" show-overflow-tooltip />
        <el-table-column prop="expiryDate" label="效期" width="110" />
        <el-table-column label="移库数量" width="90">
          <template #default="{ row }">{{ row.quantity }}{{ row.packageUnit }}</template>
        </el-table-column>
        <el-table-column label="源库位" min-width="130" show-overflow-tooltip>
          <template #default="{ row }">{{ selectedOrder.sourceWarehouseName }}{{ row.sourceInstrumentName ? " / " + row.sourceInstrumentName : "" }}</template>
        </el-table-column>
        <el-table-column label="目标库位" min-width="130" show-overflow-tooltip>
          <template #default="{ row }">{{ row.targetWarehouseName }}{{ row.targetInstrumentName ? " / " + row.targetInstrumentName : "" }}</template>
        </el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>
