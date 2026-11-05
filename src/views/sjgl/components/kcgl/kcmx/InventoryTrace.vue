<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import Pagination from "@/components/pagination/index.vue";
import { ledger_trace_api, ledger_trace_value_api } from "@/api/server/sjgl/reagentInventoryLedger";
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
  damage: "破损出库",
  loss: "盘亏出库"
};
let traceRequest = 0,
  openRequest = 0;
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
    events.value = (res.data?.records || []).map((item) => ({
      key: `${item.source}-${item.id}`,
      title: labels[item.type],
      date: item.effectiveTime,
      color: item.type === "outbound" || item.type === "damage" || item.type === "loss" ? "#e6a23c" : "#67c23a",
      details: [
        item.orderNo && `关联单号: ${item.orderNo}`,
        item.quantity !== null &&
          item.quantity !== undefined &&
          `数量: ${["receipt", "return", "profit"].includes(item.type) ? "+" : ["outbound", "damage", "loss"].includes(item.type) ? "-" : ""}${item.quantity} ${item.unit || ""}`,
        item.operator && `操作人: ${item.operator}`,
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
  const request = ++openRequest;
  stock.value = { ...row, unitPrice: null, totalValue: null };
  page.value = 1;
  total.value = 0;
  events.value = [];
  visible.value = true;
  const loadValue = async () => {
    try {
      const res = await ledger_trace_value_api(row.id);
      if (res.code === 200 && request === openRequest && visible.value && stock.value.id === row.id && res.data) {
        stock.value = { ...stock.value, unitPrice: res.data.unitPrice, totalValue: res.data.totalValue };
      }
    } catch {
      if (request === openRequest && visible.value) ElMessage.error("库存估值查询失败");
    }
  };
  await Promise.all([load(), loadValue()]);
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
      <span v-if="stock.unitPrice !== null && stock.unitPrice !== undefined">单价: ¥{{ Number(stock.unitPrice).toFixed(2) }}</span>
      <span v-if="stock.totalValue !== null && stock.totalValue !== undefined">总价值: ¥{{ Number(stock.totalValue).toFixed(2) }}</span>
      <span v-if="stock.performanceStatus">性能验证: {{ stock.performanceStatus }}</span>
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
