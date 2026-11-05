<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getInOrderPage, getLossOutPage, approveInOrder, rejectInOrder, approveLossOut, rejectLossOut } from "@/api/server/sjgl/reagentAdjustment";
import ShowTable from "@/components/showTable/index.vue";
import DocumentWizard from "./DocumentWizard.vue";

const props = defineProps({ outbound: { type: Boolean, default: false } });
const wizardRef = ref();
const reviewing = ref(false);
// 两类单据直接使用各自接口字段展示。
const columns = computed(() => [
  { type: "expand", prop: "details", width: 50 },
  { prop: props.outbound ? "outNo" : "inNo", label: "单据号", minWidth: 190 }, { prop: "createTime", label: "时间", minWidth: 160 },
  { prop: props.outbound ? "outTypeName" : "inTypeName", label: "类型", minWidth: 110 }, { prop: "productName", label: "商品", minWidth: 220 },
  { prop: "batchNo", label: "批号", minWidth: 120 }, { prop: "quantity", label: "总数量", width: 80 },
  { prop: "reason", label: "原因", minWidth: 140 }, { prop: "createByName", label: "操作人", width: 90 },
  { prop: "statusName", label: "状态", width: 100 }, { prop: "operation", label: "操作", width: 140, fixed: "right" }
]);

// 两类调整单据按各自原型保留不同标题和单据类型。
const types = computed(() => (props.outbound ? ["破损出库", "盘亏出库"] : ["退库入库", "盘盈入库"]).map((label, index) => ({ label, value: String(index + 1) })));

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
        <el-option v-for="item in types" :key="item.value" :label="item.label" :value="item.value" />
      </el-select>
      <div>
        <el-date-picker v-model="query.date" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="!w-[260px]" />
      </div>
      <el-button type="primary" @click="search">查询</el-button>
    </div>
    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable ref="tableRef" :columns="columns" :get-list-api="getListApi" :index-type="false" row-key="id">
        <template #details="{ row }">
          <el-table :data="row.details" border class="my-[12px]">
            <el-table-column type="index" label="行" width="50" />
            <el-table-column prop="productName" label="商品" min-width="220" />
            <el-table-column prop="batchNo" label="批号" min-width="140" />
            <el-table-column prop="expiryDate" label="效期" width="120" />
            <el-table-column prop="quantity" label="数量" width="90" />
            <el-table-column prop="unit" label="单位" width="80" />
            <el-table-column v-if="outbound" prop="reason" label="原因" min-width="120" />
            <el-table-column prop="amount" label="金额" width="120" />
          </el-table>
        </template>
        <template #productName="{ row }"><div v-for="item in row.details" :key="item.id">{{ item.productName }}</div></template>
        <template #batchNo="{ row }"><div v-for="item in row.details" :key="item.id">{{ item.batchNo }}</div></template>
        <template #reason="{ row }"><div v-for="item in row.details" :key="item.id">{{ item.reason }}</div></template>
        <template #operation="{ row }">
          <el-button link type="primary" :disabled="row.status != 1 || reviewing" @click="reviewDocument(row, true)">审批</el-button><el-button link type="danger" :disabled="row.status != 1 || reviewing" @click="reviewDocument(row, false)">驳回</el-button>
        </template>
        <template #statusName="{ row }">
          <el-tag v-if="row.statusName" :type="row.status == 3 ? 'danger' : row.status == 1 ? 'warning' : 'success'" size="small" effect="light">{{ row.statusName }}</el-tag>
        </template>
      </ShowTable>
    </div>
    <DocumentWizard ref="wizardRef" title="新建单据" :direction="outbound ? '出库' : '入库'" :types="types" :reasons="outbound ? ['破损', '过期', '停用', '变质'] : []" @submit="search" />
  </div>
</template>
