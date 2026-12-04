<script setup>
import { onMounted, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";

const props = defineProps({
  getListApi: { type: Function, required: true },
  outbound: { type: Boolean, default: false },
  pending: { type: Boolean, default: false }
});
const tableRef = ref();
const rows = ref([]);
const loading = ref(false);
const pageNum = ref(1);
const pageSize = ref(20);
const total = ref(0);
const columns = [
  { type: "expand", prop: "details", width: 40 },
  { prop: "orderNo", label: props.outbound ? "申领出库" : "申领单号", minWidth: 190 },
  { prop: props.outbound ? "outboundTime" : "createTime", label: props.outbound ? "出库时间" : "申领时间", minWidth: 160 },
  { prop: "quantitySummary", label: "总数量", minWidth: 100 },
  { prop: "applyUserName", label: "申领人", minWidth: 100 },
  { prop: "profession", label: "专业组", minWidth: 110 },
  { prop: "amount", label: "总金额", minWidth: 100 },
  { prop: "status", label: "状态", width: 100 },
  { prop: "operation", label: "操作", width: 160, fixed: "right" }
];
let requestVersion = 0;

// 按单据分页，刷新和翻页后明细恢复默认收起。
const getList = async (reset = false) => {
  if (reset) pageNum.value = 1;
  const version = ++requestVersion;
  rows.value.forEach((row) => tableRef.value.elTableRef.toggleRowExpansion(row, false));
  loading.value = true;
  try {
    const res = await props.getListApi({ pageNum: pageNum.value, pageSize: pageSize.value });
    if (version != requestVersion) return;
    rows.value = res.data.records;
    total.value = res.data.total;
  } finally {
    if (version == requestVersion) loading.value = false;
  }
};

// 沿用商品入库页的表格原生展开行，单号和箭头均可展开。
const toggle = (row) => tableRef.value.elTableRef.toggleRowExpansion(row);

// 原型以件统计总数量，包装单位保留在批次明细中。
const totalQuantity = (row) => row.items.reduce((sum, item) => sum + item.quantity, 0);

// 分页器变更使用后端页码、页大小字段。
const changePage = ({ page, size }) => {
  pageNum.value = page;
  pageSize.value = size;
  getList();
};

onMounted(() => getList());
defineExpose({ getList, toggle });
</script>

<template>
  <div v-loading="loading" class="min-h-0 h-full flex flex-col px-[16px]">
    <ShowTable ref="tableRef" class="flex-1 min-h-0" :columns="columns" :data="rows" :pagination-is-show="false" :index-type="false" row-key="id">
      <template #orderNo="{ row }"><el-button link type="primary" @click="toggle(row)">{{ row.orderNo }}</el-button></template>
      <template #quantitySummary="{ row }">{{ totalQuantity(row) }}件</template>
      <template #amount="{ row }">{{ row.amount || row.amount == 0 ? '¥' + row.amount : '' }}</template>
      <template #status="{ row }">
        <el-tag v-if="row.status" :type="row.status == '1' ? 'warning' : row.status == '3' ? 'danger' : row.status == '5' ? 'info' : 'success'" size="small" effect="light">{{ pending ? '未出库' : row.statusName }}</el-tag>
      </template>
      <template #operation="{ row }"><slot name="operation" :row="row" :toggle="toggle" /></template>
      <template #details="{ row }">
        <div class="requisition-details">
          <div class="requisition-details__title"><span>申领明细列表</span><span class="requisition-details__order">（{{ row.orderNo }}）</span></div>
          <el-table :data="row.items" border show-overflow-tooltip>
            <el-table-column prop="productName" label="商品名称" min-width="200" show-overflow-tooltip />
            <el-table-column prop="batchNo" label="批号" min-width="130" />
            <el-table-column label="申领数量" min-width="110">
              <template #default="{ row: item }">{{ item.quantity }}{{ item.packageUnit }}</template>
            </el-table-column>
            <el-table-column prop="expiryDate" label="效期" min-width="130" />
            <el-table-column prop="specification" label="规格" min-width="130" />
            <!-- 使用接口返回的批次金额，缺价留空，零元正常显示。 -->
            <el-table-column prop="amount" label="金额" min-width="100">
              <template #default="{ row: item }">{{ item.amount || item.amount == 0 ? '¥' + item.amount : '' }}</template>
            </el-table-column>
            <el-table-column prop="warehouseName" label="出库库房" min-width="130" />
            <el-table-column v-if="outbound" prop="instrumentName" label="使用仪器" min-width="130" />
          </el-table>
        </div>
      </template>
    </ShowTable>
    <Pagination :total="total" :page="pageNum" :size="pageSize" @on-change="changePage" />
  </div>
</template>

<style scoped>
/* 与商品入库页统一，使用浅色背景区分单据明细。 */
.requisition-details { padding: 16px 24px 20px 32px; background: #f5f7fa; }
/* 标题与入库明细保持一致，单号使用次级文字样式。 */
.requisition-details__title { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; color: #303133; font-weight: 600; }
.requisition-details__order { color: #909399; font-size: 12px; font-weight: 400; }
</style>
