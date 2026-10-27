<script setup>
import { computed, ref } from "vue";
import StockPage from "../StockPage.vue";
import DocumentWizard from "../DocumentWizard.vue";

const wizardRef = ref();
const acceptanceVisible = ref(false);
const activeRow = ref({});
const checks = ref([]);
const remark = ref("");
const rejectedAction = ref("");
const inspectionItems = ["外包装完好、无破损渗漏", "冷链温度符合 2-8℃ 要求", "合格证、说明书齐全", "注册证在效期内", "数量与入库登记一致"];
const rows = ref([
  { id: "1", orderNo: "JYK-20261009-0001", createdAt: "2026-10-09 15:23", warehouse: "检验科库房", keeper: "XXX", status: "未验收" },
  { id: "2", orderNo: "JYK-20261009-0002", createdAt: "", warehouse: "", status: "验收合格" },
  { id: "3", orderNo: "JYK-20261009-0003", createdAt: "", warehouse: "", status: "不合格" }
]);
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
  { prop: "quantity", label: "数量", width: 80 },
  { prop: "amount", label: "金额", width: 100 },
  { prop: "keeper", label: "库房负责人", minWidth: 110 },
  { prop: "operation", label: "操作", width: 250, fixed: "right" }
];
const filters = [
  { prop: "method", placeholder: "全部入库方式", options: ["物质申领", "手工入库"] },
  { prop: "type", placeholder: "全部入库类型", options: ["采购入库", "物质申领入库", "退库入库", "盘盈入库"] }
];

// 待验收数量从本页示例计算，金额和今日笔数不编造原型缺失明细。
const pendingCount = computed(() => rows.value.filter((item) => item.status == "未验收").length);

// 每次打开重新填写检查项，取消不会更改入库单状态。
const openAcceptance = (row) => {
  activeRow.value = row;
  checks.value = [];
  remark.value = "";
  rejectedAction.value = "";
  acceptanceVisible.value = true;
};

// 按原型明确的合格或不合格按钮更新页面内验收结果。
const finishAcceptance = (qualified) => {
  activeRow.value.status = qualified ? "验收合格" : "不合格";
  activeRow.value.remark = remark.value;
  activeRow.value.rejectedAction = rejectedAction.value;
  acceptanceVisible.value = false;
};

// 取消尚未验收的页面内入库登记。
const cancelReceipt = (row) => {
  row.status = "已取消";
};
</script>

<template>
  <StockPage title="商品入库-验收" subtitle="入库登记与验收同页完成：登记生成入库单后逐项检查，合格库存转可用" :columns="columns" :rows="rows" :filters="filters" :search-fields="['orderNo', 'productName', 'batchNo']" :date-range="false">
    <template #actions><el-button type="primary" @click="wizardRef.open()">手工登记入库</el-button></template>
    <template #summary>
      <div class="grid grid-cols-3 gap-[16px]">
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">今日入库</div><div class="text-[20px] text-[#303133] mt-[4px]">—</div></div>
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">待验收</div><div class="text-[20px] text-[#e6a23c] mt-[4px]">{{ pendingCount }} 笔</div></div>
        <div class="border border-[#e5e6eb] rounded p-[12px]"><div class="text-[13px] text-[#909399]">入库金额</div><div class="text-[20px] text-[#303133] mt-[4px]">—</div></div>
      </div>
    </template>
    <template #operation="{ row }">
      <el-button link type="primary" disabled>打印标签</el-button>
      <el-button link type="primary" :disabled="row.status != '未验收'" @click="openAcceptance(row)">验收入库</el-button>
      <el-button link type="danger" :disabled="row.status != '未验收'" @click="cancelReceipt(row)">取消入库</el-button>
    </template>
    <template #dialogs>
      <DocumentWizard ref="wizardRef" title="手工登记入库" :receipt="true" :types="['手工验收入库', '申领入库', '退库入库', '盘盈入库']" />
      <el-dialog v-model="acceptanceVisible" :title="`验收入库 ${activeRow.orderNo}`" width="800px" append-to-body destroy-on-close :close-on-click-modal="false">
        <el-descriptions :column="2" border class="mb-[16px]">
          <el-descriptions-item label="商品">{{ activeRow.productName }}</el-descriptions-item><el-descriptions-item label="批号">{{ activeRow.batchNo }}</el-descriptions-item>
          <el-descriptions-item label="数量">{{ activeRow.quantity }}</el-descriptions-item><el-descriptions-item label="入库单号">{{ activeRow.orderNo }}</el-descriptions-item>
          <el-descriptions-item label="仓库">{{ activeRow.warehouse }}</el-descriptions-item><el-descriptions-item label="供应商">{{ activeRow.supplier }}</el-descriptions-item>
        </el-descriptions>
        <el-checkbox-group v-model="checks" class="flex flex-col gap-[8px] mb-[16px]">
          <el-checkbox v-for="item in inspectionItems" :key="item" :value="item">{{ item }}：合格</el-checkbox>
        </el-checkbox-group>
        <el-input v-model="remark" type="textarea" placeholder="备注" :rows="2" />
        <div class="flex items-center gap-[12px] mt-[16px]"><span>不合格处理</span><el-select v-model="rejectedAction" placeholder="请选择" class="!w-[160px]"><el-option label="退货" value="退货" /><el-option label="报损" value="报损" /></el-select></div>
        <template #footer>
          <el-button @click="acceptanceVisible = false">返回</el-button>
          <el-button @click="acceptanceVisible = false">取消验收</el-button>
          <el-button type="danger" plain @click="finishAcceptance(false)">验收不合格</el-button>
          <el-button type="primary" :disabled="checks.length != inspectionItems.length" @click="finishAcceptance(true)">验收合格入库</el-button>
        </template>
      </el-dialog>
    </template>
  </StockPage>
</template>
