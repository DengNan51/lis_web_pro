<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import { getInOrderPage, getLossOutPage, approveInOrder, rejectInOrder, approveLossOut, rejectLossOut, invalidateInOrder, invalidateLossOut } from "@/api/server/sjgl/reagentAdjustment";
import ShowTable from "@/components/showTable/index.vue";
import { useFixedDicts } from "@/hooks/useDicts";
import InOrderDocumentDialog from "./InOrderDocumentDialog.vue";
import LossOutDocumentDialog from "./LossOutDocumentDialog.vue";

const props = defineProps({ outbound: { type: Boolean, default: false } });
const wizardRef = ref();
const reviewing = ref(false);
// 入库原因随单据展示，出库原因随商品明细展示。
const columns = computed(() => [
  { type: "expand", prop: "details", width: 40, showOverflowTooltip: false },
  { prop: props.outbound ? "outNo" : "inNo", label: "单据号", minWidth: 190 }, { prop: "createTime", label: "时间", minWidth: 160 },
  { prop: props.outbound ? "outTypeName" : "inTypeName", label: "类型", minWidth: 110 },
  { prop: "totalQuantity", label: "数量", minWidth: 100 },
  { prop: "inReasonName", label: "原因", minWidth: 140, hidden: props.outbound }, { prop: "createByName", label: "操作人", width: 90 },
  { prop: "statusName", label: "状态", width: 100 }, { prop: "operation", label: "操作", width: 220, fixed: "right" }
]);

const typeEnum = props.outbound ? "ReagentLossOutTypeEnum" : "ReagentInOrderTypeEnum";
const { fixedDicts } = useFixedDicts([typeEnum, props.outbound ? "ReagentLossOutReasonEnum" : "ReagentInOrderReasonEnum"]);
// 入库和出库分别查询对应枚举，列表筛选和单据弹窗共用选项。
const types = computed(() => fixedDicts.value[typeEnum].map(({ name, value }) => ({ label: name, value })));

// 仅待审批单据可操作，库存变化由后端审批处理。
const reviewDocument = async (row, approved) => {
  if (reviewing.value || row.status != 1) return;
  try {
    const { value } = await ElMessageBox.prompt(approved ? "请输入审批意见（非必填）" : "请输入驳回原因（非必填）", approved ? "审批单据" : "驳回单据", { confirmButtonText: "确定", cancelButtonText: "取消" });
    reviewing.value = true;
    const api = props.outbound ? (approved ? approveLossOut : rejectLossOut) : (approved ? approveInOrder : rejectInOrder);
    const res = await api({ id: row.id, remark: value });
    if (res.code != 200) return;
    ElMessage.success(approved ? "审批成功" : "驳回成功");
    search();
  } catch (error) {
    if (error != "cancel" && error != "close") throw error;
  } finally {
    reviewing.value = false;
  }
};

const tableRef = ref();
const query = ref({ keyword: "", date: "", type: "" });

// 类型字段按页面方向提交，单日查询的起止日期相同。
const getListApi = (params) => (props.outbound ? getLossOutPage : getInOrderPage)({
  pageNum: params.pageNum, pageSize: params.pageSize, keyword: query.value.keyword,
  [props.outbound ? "outType" : "inType"]: query.value.type || undefined,
  startDate: query.value.date || undefined, endDate: query.value.date || undefined
});

// 查询时重置页码，翻页由 ShowTable 处理。
const search = () => {
  tableRef.value.getList({}, true);
};

// 与入库、领用列表一致，点击单号展开商品明细。
const toggleDetails = (row) => tableRef.value.elTableRef.toggleRowExpansion(row);

// 仅已驳回单据允许作废，成功后刷新状态。
const invalidateDocument = async (row) => {
  if (reviewing.value || row.status != 3) return;
  try {
    await ElMessageBox.confirm("作废后不可再编辑，确定作废该单据？", "作废单据", { type: "warning" });
    reviewing.value = true;
    const res = await (props.outbound ? invalidateLossOut : invalidateInOrder)({ id: row.id });
    if (res.code != 200) return;
    ElMessage.success("作废成功");
    search();
  } catch (error) {
    if (error != "cancel" && error != "close") throw error;
  } finally {
    reviewing.value = false;
  }
};

onMounted(search);
</script>

<template>
  <div class="h-full min-w-0 flex flex-col gap-[8px] bg-white">
    <div class="box-border h-[49px] shrink-0 flex items-center justify-between gap-4 px-[16px] py-[8px] border-b border-[#e5e6eb] leading-[20px]">
      <div class="text-[14px] font-bold text-[#303133]">{{ outbound ? '报损/盘亏出库' : '退库/盘盈入库' }}</div>
      <div class="shrink-0"><el-button type="primary" :icon="Plus" @click="wizardRef.open()">新建单据</el-button></div>
    </div>
    <div class="shrink-0 flex items-center flex-wrap gap-[12px] px-[16px]">
      <el-input v-model="query.keyword" placeholder="请输入单号/商品名称/批号" clearable class="!w-[240px]" @keyup.enter="search" />
      <el-select v-model="query.type" placeholder="全部类型" clearable class="!w-[150px]">
        <el-option v-for="item in types" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <div>
        <el-date-picker v-model="query.date" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #inNo="{ row }"><el-button link type="primary" @click="toggleDetails(row)">{{ row.inNo }}</el-button></template>
        <template #outNo="{ row }"><el-button link type="primary" @click="toggleDetails(row)">{{ row.outNo }}</el-button></template>
        <template #details="{ row }">
          <div class="adjustment-details">
            <div class="adjustment-details__title"><span>明细列表</span><span class="adjustment-details__order">（{{ outbound ? row.outNo : row.inNo }}）</span></div>
            <el-table :data="row.details" border show-overflow-tooltip>
            <el-table-column prop="productName" label="商品名称" min-width="220" />
            <el-table-column prop="batchNo" label="批号" min-width="140" />
            <el-table-column prop="quantity" label="数量" width="90" />
            <el-table-column prop="expiryDate" label="效期" min-width="120" />
            <el-table-column prop="specification" label="规格" min-width="140" />
            <el-table-column v-if="outbound" prop="reasonName" label="原因" min-width="140" />
            </el-table>
          </div>
        </template>
        <template #operation="{ row }">
          <template v-if="row.status == 1">
            <el-button link type="primary" :disabled="reviewing" @click="reviewDocument(row, true)">审核</el-button><el-button link type="danger" :disabled="reviewing" @click="reviewDocument(row, false)">驳回</el-button>
          </template>
          <el-button v-if="row.status == 1 || row.status == 3" link type="success" :disabled="reviewing" @click="wizardRef.open(row.id)">编辑</el-button>
          <el-button v-if="row.status == 3" link type="warning" :disabled="reviewing" @click="invalidateDocument(row)">作废</el-button>
          <el-text v-if="row.status == 2" type="info">已归档（不可操作）</el-text>
          <el-text v-if="row.status == 4" type="info">已作废（不可操作）</el-text>
        </template>
        <template #statusName="{ row }">
          <el-tag v-if="row.statusName" :type="row.status == 4 ? 'info' : row.status == 3 ? 'danger' : row.status == 1 ? 'warning' : 'success'" size="small" effect="light">{{ row.statusName }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <LossOutDocumentDialog v-if="outbound" ref="wizardRef" :types="types" :reasons="fixedDicts.ReagentLossOutReasonEnum" @submit="search" />
    <InOrderDocumentDialog v-else ref="wizardRef" :types="types" :reasons="fixedDicts.ReagentInOrderReasonEnum" @submit="search" />
  </div>
</template>

<style scoped>
/* 展开区域沿用入库、领用页面的背景、缩进和标题层级。 */
.adjustment-details { padding: 16px 24px 20px 32px; background: #f5f7fa; }
.adjustment-details__title { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; color: #303133; font-weight: 600; }
.adjustment-details__order { color: #909399; font-size: 12px; font-weight: 400; }
</style>
