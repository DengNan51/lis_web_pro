<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { transaction_detail_api } from "@/api/server/sjgl/reagentInventoryLedger";
const visible = ref(false),
  detail = ref(null),
  rows = ref([]);
const columns = [
  { prop: "productName", label: "商品名称", minWidth: 220 },
  { prop: "batchNo", label: "批号", width: 100 },
  { prop: "specification", label: "规格", width: 110 },
  { prop: "unit", label: "单位", width: 70 },
  { prop: "quantity", label: "数量", width: 80 },
  { prop: "price", label: "单价", width: 90 },
  { prop: "amount", label: "总金额", width: 100 }
];
const outTypes = { 1: "使用出库", 2: "报损出库", 3: "盘亏出库" };
const qualified = (value) => (value === 1 ? "合格" : value === 0 ? "不合格" : "未记录");
// 单据来源不同，状态编码含义也不同。
const statusName = (source, status) => {
  const names = {
    receipt: { 2: "合格", 3: "部分合格" },
    direct: { 1: "已出库" },
    requisition: { 4: "已出库" },
    transfer: { 1: "未完成", 2: "已完成" },
    adjustmentIn: { 2: "已审批" },
    adjustmentOut: { 2: "已审批" },
    batchDisposal: { 2: "已出库" }
  };
  return names[source]?.[String(status)] || "";
};
// 出入库状态和审核状态含义不同，无审核记录时不推断。
const auditStatus = (item) => {
  if ((item.source === "adjustmentIn" || item.source === "adjustmentOut") && String(item.documentStatus) === "2") return "已审核";
  if (item.source === "requisition" && item.auditTime) return "已审核";
  return "";
};
const location = (warehouse, instrument) => (warehouse ? `${warehouse}${instrument ? ` / ${instrument}` : ""}` : "");
let detailRequest = 0;
const open = async (row) => {
  const request = ++detailRequest;
  try {
    const res = await transaction_detail_api(row.source, row.id);
    if (request !== detailRequest || res.code !== 200) return;
    detail.value = {
      ...res.data,
      ...res.data.order,
      source: row.source,
      label: row.typeLabel,
      title: row.typeCode === "transferPending" ? "移库单详情" : `${row.type}单详情`
    };
    rows.value = res.data.items || [];
    visible.value = true;
  } catch {
    if (request === detailRequest) ElMessage.error("单据详情加载失败");
  }
};
const close = () => {
  detailRequest++;
  visible.value = false;
  detail.value = null;
  rows.value = [];
};
defineExpose({ open });
</script>

<template>
  <el-dialog v-if="detail" v-model="visible" :title="detail.title" width="960px" append-to-body destroy-on-close @close="close">
    <div class="transaction-detail">
      <div class="document-type">{{ detail.label }}</div>
      <div class="document-info">
        <div v-if="detail.orderNo">
          <span>单据编号</span>
          <strong>{{ detail.orderNo }}</strong>
        </div>
        <div v-if="detail.createTime">
          <span>制单时间</span>
          <strong>{{ detail.createTime }}</strong>
        </div>
        <div v-if="detail.warehouseName">
          <span>库房</span>
          <strong>{{ detail.warehouseName }}</strong>
        </div>
        <div v-if="detail.operator">
          <span>操作人</span>
          <strong>{{ detail.operator }}</strong>
        </div>
        <div v-if="detail.source === 'transfer' ? statusName(detail.source, detail.documentStatus) : auditStatus(detail)">
          <span>{{ detail.source === "transfer" ? "单据状态" : "审核状态" }}</span>
          <strong>{{ detail.source === "transfer" ? statusName(detail.source, detail.documentStatus) : auditStatus(detail) }}</strong>
        </div>
        <div v-if="detail.source !== 'transfer' && detail.relatedOrder">
          <span>{{ detail.source === "receipt" ? "关联申请单/采购单" : "关联申请单" }}</span>
          <strong>{{ detail.relatedOrder }}</strong>
        </div>
      </div>
      <h4>商品明细</h4>
      <div class="document-table"><ShowTable :columns="columns" :data="rows" :index-type="false" :pagination-is-show="false" /></div>
      <template v-if="detail.source === 'receipt'">
        <h4>验收与质检信息</h4>
        <div
          v-if="
            (detail.coldChainQualified !== null && detail.coldChainQualified !== undefined) ||
            (detail.certificateQualified !== null && detail.certificateQualified !== undefined) ||
            (rows.length && rows.every((row) => row.quantity !== null && row.quantity !== undefined))
          "
          class="inspection-info"
        >
          <span v-if="detail.coldChainQualified !== null && detail.coldChainQualified !== undefined">
            温度记录: {{ detail.coldChainQualified === 1 ? "正常" : "不正常" }}
          </span>
          <span v-if="detail.certificateQualified !== null && detail.certificateQualified !== undefined">
            外观包装验收: {{ qualified(detail.certificateQualified) }}
          </span>
          <span v-if="rows.length && rows.every((row) => row.quantity !== null && row.quantity !== undefined)">验收入库数量: 一致</span>
        </div>
        <p v-if="detail.remark" class="reason">验收备注：{{ detail.remark }}</p>
        <div v-if="detail.auditUserName || detail.auditTime" class="audit-info">
          <span v-if="detail.auditUserName">验收人: {{ detail.auditUserName }}</span>
          <span v-if="detail.auditTime">验收时间: {{ detail.auditTime }}</span>
        </div>
      </template>
      <template v-else-if="detail.source === 'requisition' || (detail.source === 'direct' && detail.type === 'outbound')">
        <h4>配送与交接信息</h4>
        <div class="inspection-info">
          <span v-if="detail.source === 'requisition' || outTypes[detail.outType]">
            出库类型: {{ detail.source === "requisition" ? "领用出库" : outTypes[detail.outType] }}
          </span>
          <span v-if="detail.receiverName">领用人: {{ detail.receiverName }}</span>
          <span v-if="detail.profession">专业组: {{ detail.profession }}</span>
          <span v-else-if="detail.deptName">科室: {{ detail.deptName }}</span>
        </div>
        <p v-if="detail.remark" class="reason">备注：{{ detail.remark }}</p>
        <div v-if="detail.auditUserName || detail.auditTime" class="audit-info">
          <span v-if="detail.auditUserName">审核人: {{ detail.auditUserName }}</span>
          <span v-if="detail.auditTime">审核时间: {{ detail.auditTime }}</span>
        </div>
      </template>
      <template v-else-if="detail.source === 'transfer'">
        <h4>移库信息</h4>
        <div class="inspection-info">
          <span v-if="detail.sourceWarehouseName">移出位置: {{ location(detail.sourceWarehouseName, detail.sourceInstrumentName) }}</span>
          <span v-if="detail.targetWarehouseName">移入位置: {{ location(detail.targetWarehouseName, detail.targetInstrumentName) }}</span>
        </div>
        <p v-if="detail.remark" class="reason">备注：{{ detail.remark }}</p>
        <div v-if="detail.auditUserName || detail.auditTime" class="audit-info">
          <span v-if="detail.auditUserName">确认人: {{ detail.auditUserName }}</span>
          <span v-if="detail.auditTime">确认时间: {{ detail.auditTime }}</span>
        </div>
      </template>
      <template v-else>
        <h4>{{ { damage: "报损", loss: "盘亏", profit: "盘盈", return: "退库" }[detail.type] || detail.label }}原因说明</h4>
        <p v-if="detail.remark" class="reason">备注：{{ detail.remark }}</p>
        <div v-if="detail.auditUserName || detail.auditTime" class="audit-info">
          <span v-if="detail.auditUserName">{{ detail.source === "batchDisposal" ? "出库人" : "审核人" }}: {{ detail.auditUserName }}</span>
          <span v-if="detail.auditTime">{{ detail.source === "batchDisposal" ? "出库时间" : "审核时间" }}: {{ detail.auditTime }}</span>
        </div>
      </template>
    </div>
    <template #footer><el-button @click="close">关闭</el-button></template>
  </el-dialog>
</template>

<style scoped>
.transaction-detail {
  color: #303133;
}
.document-type {
  display: inline-block;
  border-radius: 4px;
  padding: 6px 14px;
  background: #ecf5ff;
  color: #409eff;
  margin-bottom: 20px;
}
.document-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px 20px;
  padding: 18px;
  background: #f8fafc;
}
.document-info span {
  display: block;
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}
.document-info strong {
  font-weight: 400;
  font-size: 14px;
}
/* 连续数字或字母组成的长名称可以在单元格内换行。 */
.document-info strong,
.inspection-info span {
  overflow-wrap: anywhere;
}
.audited {
  color: #67c23a;
}
.transaction-detail h4 {
  font-size: 14px;
  margin: 24px 0 14px;
}
.document-table {
  height: 150px;
}
.inspection-info {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  font-size: 13px;
  padding: 16px;
  border: 1px solid #ebeef5;
}
.reason {
  margin: 20px 0 0;
  background: #f5f7fa;
  padding: 16px;
  font-size: 13px;
  line-height: 1.9;
}
.audit-info {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
  font-size: 13px;
  color: #909399;
}
</style>
