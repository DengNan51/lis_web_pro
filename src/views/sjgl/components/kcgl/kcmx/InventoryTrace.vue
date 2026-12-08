<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import Pagination from "@/components/pagination/index.vue";
import { ledger_trace_api } from "@/api/server/sjgl/reagentInventoryLedger";
const visible = ref(false),
  stock = ref({}),
  events = ref([]),
  page = ref(1),
  size = ref(20),
  total = ref(0);
const labels = {
  receipt: "商品入库",
  outbound: "商品出库",
  transfer: "商品移库",
  transferPending: "商品移库（未完成）",
  return: "退库入库",
  profit: "盘盈入库",
  damage: "报损出库",
  loss: "盘亏出库",
  returnOut: "退货出库",
  freeze: "停用",
  unfreeze: "解除停用",
  verification: "批号性能验证"
};
const verificationStatuses = {
  1: "进行中",
  2: "通过",
  3: "未通过",
  4: "部分未通过"
};
const verificationSummaryStatuses = {
  1: "进行中",
  2: "已通过",
  3: "未通过",
  4: "部分未通过"
};
let traceRequest = 0;
const load = async () => {
  const request = ++traceRequest;
  events.value = [];
  try {
    const res = await ledger_trace_api(stock.value.id, page.value, size.value);
    if (request !== traceRequest || !visible.value) return;
    if (res.code !== 200) {
      ElMessage.error("追溯查询失败");
      return;
    }
    total.value = Number(res.data?.total || 0);
    if (!stock.value.performanceStatus) {
      const verifyRecord = (res.data?.records || []).find((item) => item.type === "verification");
      if (verifyRecord) {
        stock.value.performanceStatus = verificationSummaryStatuses[verifyRecord.verifyStatus] || "";
      }
    }
    events.value = (res.data?.records || []).map((item) => ({
      key: `${item.source}-${item.id}`,
      title: item.source === "requisition" ? "领用出库" : labels[item.type],
      date: item.effectiveTime,
      color: item.type === "outbound" || item.type === "damage" || item.type === "loss" || item.type === "returnOut" ? "#e6a23c" : "#67c23a",
      details: [
        item.type === "freeze"
          ? `停用单号: ${item.orderNo || "未记录"}`
          : item.orderNo && `关联单号: ${item.orderNo}`,
        item.type === "freeze"
          ? `停用数量: ${item.quantity == null ? "未记录" : `${item.quantity} ${item.unit || ""}`.trim()}`
          : item.quantity !== null &&
          item.quantity !== undefined &&
          `数量: ${["receipt", "return", "profit"].includes(item.type) ? "+" : ["outbound", "damage", "loss", "returnOut"].includes(item.type) ? "-" : ""}${item.quantity} ${item.unit || ""}`,
        item.operator && `操作人: ${item.operator}`,
        item.type === "verification" && verificationStatuses[item.verifyStatus] &&
          `验证结果: ${verificationStatuses[item.verifyStatus]}`,
        item.type === "verification" && item.instrumentName && `仪器: ${item.instrumentName}`,
        item.warehouseName && `仓库: ${item.warehouseName}`,
        item.reason && `停用原因: ${item.reason}`,
        item.remark && `备注: ${item.remark}`,
        item.source === "receipt" && item.supplier && `供应商: ${item.supplier}`,
        item.type === "outbound" && item.departmentName && `领用科室: ${item.departmentName}`,
        item.type === "outbound" && item.receiverName && `${item.source === "requisition" ? "申领人" : "接收人"}: ${item.receiverName}`
      ].filter(Boolean)
    }));
  } catch {
    if (request === traceRequest && visible.value) ElMessage.error("追溯查询失败");
  }
};
const open = async (row) => {
  stock.value = { ...row, totalValue: row.amount };
  page.value = 1;
  total.value = 0;
  events.value = [];
  visible.value = true;
  await load();
};
const changePage = async (value) => {
  page.value = value.page;
  size.value = value.size;
  await load();
};
defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="试剂全生命周期追溯" width="880px" append-to-body destroy-on-close>
    <div class="trace-product">
      {{ stock.productName }} ({{ stock.productCode }})
      <span>| 批号: {{ stock.batchNo }}</span>
    </div>
    <h4 class="trace-heading">当前批次信息</h4>
    <div class="batch-info">
      <span v-if="stock.warehouse">当前库位: {{ stock.warehouse }}</span>
      <span v-if="stock.quantity !== null && stock.quantity !== undefined">
        当前结存:
        <strong>{{ stock.quantity }} {{ stock.packageUnit }}</strong>
      </span>
      <span v-if="stock.unitPrice != null">单价: ¥{{ Number(stock.unitPrice).toFixed(2) }}</span>
      <span v-if="stock.totalValue != null">总价值: ¥{{ Number(stock.totalValue).toFixed(2) }}</span>
      <span v-if="stock.performanceStatus">
        性能验证:
        <strong :class="{ passed: stock.performanceStatus === '已通过' }">{{ stock.performanceStatus }}</strong>
      </span>
    </div>
    <h4 class="trace-heading">出入库及流转流水</h4>
    <div class="trace-timeline">
      <article v-for="event in events" :key="event.key" class="trace-event" :style="{ '--event-color': event.color }">
        <div class="event-header">
          <strong>{{ event.title }}</strong>
          <span>{{ event.date }}</span>
        </div>
        <div class="event-details">
          <span v-for="detail in event.details" :key="detail">{{ detail }}</span>
        </div>
      </article>
    </div>
    <Pagination :total="total" :page="page" :size="size" @onChange="changePage" />
    <template #footer><el-button @click="visible = false">关闭</el-button></template>
  </el-dialog>
</template>

<style scoped>
.trace-product {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}
.trace-product > span {
  font-size: 13px;
  color: #909399;
  font-weight: 400;
  margin-left: 12px;
}
.trace-heading {
  font-size: 14px;
  color: #303133;
  margin: 24px 0 16px;
}
.batch-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 18px;
  padding: 18px;
  background: #f5f7fa;
  font-size: 13px;
}
.passed {
  color: #67c23a;
}
.trace-timeline {
  padding-left: 12px;
}
.trace-event {
  position: relative;
  padding: 0 0 24px 24px;
  border-left: 2px solid #e5e6eb;
}
.trace-event:last-child {
  border-color: transparent;
  padding-bottom: 0;
}
.trace-event::before {
  content: "";
  position: absolute;
  top: 3px;
  left: -6px;
  width: 10px;
  height: 10px;
  background: var(--event-color);
  border-radius: 50%;
}
.event-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 14px;
}
.event-header > span {
  font-size: 12px;
  color: #909399;
}
.event-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 14px;
  padding: 16px;
  border: 1px solid #ebeef5;
  border-radius: 5px;
  font-size: 13px;
}
</style>
