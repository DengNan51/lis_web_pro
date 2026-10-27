<script setup>
import { ref } from "vue";
import StockPage from "../StockPage.vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const activeRow = ref({});
const pendingRows = ref([
  { id: "1", orderNo: "SL20261015-014", createdAt: "2026-10-15 09:36", applicant: "XX", approver: "XXX", quantity: "2盒" },
  { id: "2", orderNo: "", createdAt: "", applicant: "", approver: "", quantity: "2瓶" }
]);
const records = ref([{ id: "1", orderNo: "CK20261015-014", createdAt: "", applicant: "XXXX", status: "已出库" }]);
const pendingColumns = [
  { prop: "orderNo", label: "申领单号", minWidth: 190 },
  { prop: "createdAt", label: "申领时间", minWidth: 160 },
  { prop: "applicant", label: "申领人", width: 90 },
  { prop: "group", label: "专业组", minWidth: 110 },
  { prop: "instrument", label: "仪器", minWidth: 110 },
  { prop: "productName", label: "商品名称", minWidth: 210 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "quantity", label: "数量", width: 80 },
  { prop: "amount", label: "金额", width: 90 },
  { prop: "approver", label: "审批人", width: 90 },
  { prop: "operation", label: "操作", width: 110, fixed: "right" }
];
const columns = [
  { prop: "orderNo", label: "出库单号", minWidth: 190 },
  { prop: "createdAt", label: "出库时间", minWidth: 160 },
  { prop: "applicant", label: "申领人", minWidth: 100 },
  { prop: "group", label: "专业组", minWidth: 120 },
  { prop: "instrument", label: "仪器", minWidth: 120 },
  { prop: "productName", label: "商品名称", minWidth: 220 },
  { prop: "batchNo", label: "批号", minWidth: 100 },
  { prop: "quantity", label: "数量", width: 80 },
  { prop: "amount", label: "金额", width: 100 },
  { prop: "status", label: "状态", width: 100 }
];
const filters = [{ prop: "group", placeholder: "全部专业组", options: ["生化组", "免疫组", "临检组"] }];
const detailRows = [
  { productName: "血细胞分析用溶血剂", quantity: "1箱", expiryDate: "2026-12-31", outboundDate: "2026-10-11" },
  { productName: "血细胞分析用稀释液", quantity: "", expiryDate: "", outboundDate: "" }
];

// 展示原型明确的确认页面，打印流程按确认范围保留入口。
const openConfirmation = (row) => {
  activeRow.value = row;
  visible.value = true;
};
</script>

<template>
  <StockPage
    title="领用出库"
    subtitle="领用审批通过的领用单可直接确认出库，出库即扣减库存"
    :columns="columns"
    :rows="records"
    :filters="filters"
    :search-fields="['orderNo', 'productName', 'batchNo']"
  >
    <template #summary>
      <div class="grid grid-cols-3 gap-[16px] mb-[12px]">
        <div class="border border-[#e5e6eb] rounded p-[12px]">
          <div class="text-[13px] text-[#909399]">今日出库</div>
          <div class="text-[20px] mt-[4px]">—</div>
        </div>
        <div class="border border-[#e5e6eb] rounded p-[12px]">
          <div class="text-[13px] text-[#909399]">待确认出库</div>
          <div class="text-[20px] text-[#e6a23c] mt-[4px]">{{ pendingRows.length }} 条</div>
        </div>
        <div class="border border-[#e5e6eb] rounded p-[12px]">
          <div class="text-[13px] text-[#909399]">今日出库金额</div>
          <div class="text-[20px] mt-[4px]">—</div>
        </div>
      </div>
      <div class="text-[14px] font-bold mb-[8px]">已审批领用单（待出库）</div>
      <div class="h-[190px]">
        <ShowTable :columns="pendingColumns" :data="pendingRows" :index-type="false" :pagination-is-show="false" row-key="id">
          <template #operation="{ row }"><el-button link type="primary" @click="openConfirmation(row)">确认出库</el-button></template>
        </ShowTable>
      </div>
    </template>
    <template #tabs><div class="text-[14px] font-bold py-[4px]">今日出库记录</div></template>
    <template #dialogs>
      <el-dialog
        v-model="visible"
        :title="`领用单确认出库 ${activeRow.orderNo}`"
        width="900px"
        append-to-body
        destroy-on-close
        :close-on-click-modal="false"
      >
        <el-descriptions :column="3" border class="mb-[16px]">
          <el-descriptions-item label="申领单号">{{ activeRow.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="申领人">测试</el-descriptions-item>
          <el-descriptions-item label="审批人">主任</el-descriptions-item>
          <el-descriptions-item label="用途">试剂补充</el-descriptions-item>
          <el-descriptions-item label="目标仪器">BS-2000M</el-descriptions-item>
        </el-descriptions>
        <el-table :data="detailRows" border>
          <el-table-column prop="productName" label="商品" min-width="220" />
          <el-table-column prop="quantity" label="数量" width="100" />
          <el-table-column prop="expiryDate" label="效期" min-width="130" />
          <el-table-column prop="outboundDate" label="出库日期" min-width="130" />
        </el-table>
        <template #footer>
          <el-button @click="visible = false">取消</el-button>
          <el-button type="primary" disabled>确认出库并打印</el-button>
        </template>
      </el-dialog>
    </template>
  </StockPage>
</template>
