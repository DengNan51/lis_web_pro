<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { Bottom, Minus, Plus, Top, WarningFilled } from "@element-plus/icons-vue";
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
// 按单据类型展示原型中的标题图标，待确认移库沿用移库图标。
const documentIcons = { receipt: Top, outbound: Bottom, damage: WarningFilled, profit: Plus, loss: Minus, transfer: Top, transferPending: Top };
// 仅根据接口返回的 0 / 1 显示验收结果，缺失时留空。
const qualified = (value) => (value == 1 ? "合格" : value == 0 ? "不合格" : "");
const temperature = (value) => (value == 1 ? "正常" : value == 0 ? "不正常" : "");
// 金额未返回时留空，实际金额为零时仍显示币种和值。
const formatAmount = (row, column, value) => (value == null ? "" : `￥${value}`);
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
let detailRequest = 0;
const open = async (row) => {
  const request = ++detailRequest;
  try {
    const res = await transaction_detail_api(row.source, row.id);
    if (request !== detailRequest || res.code !== 200) return;
    detail.value = {
      ...res.data.order,
      // 详情的库房、备注等字段以详情查询结果为准。
      ...res.data,
      source: row.source,
      typeCode: row.typeCode,
      label: row.typeCode == "damage" ? "报损出库" : row.typeLabel,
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
  <el-dialog
    v-if="detail"
    v-model="visible"
    :title="detail.title"
    class="transaction-detail-dialog"
    width="min(960px, calc(100vw - 32px))"
    append-to-body
    align-center
    destroy-on-close
    @close="close"
  >
    <template #header="{ titleId, titleClass }">
      <div class="document-header">
        <span :id="titleId" :class="titleClass" class="document-title" role="heading" aria-level="2">{{ detail.title }}</span>
        <span class="document-type" :data-type="detail.typeCode">
          <el-icon v-if="documentIcons[detail.typeCode]" aria-hidden="true"><component :is="documentIcons[detail.typeCode]" /></el-icon>
          {{ detail.label }}
        </span>
      </div>
    </template>
    <div class="transaction-detail">
      <div class="document-info">
        <div>
          <span>单据编号</span>
          <strong>{{ detail.orderNo }}</strong>
        </div>
        <div>
          <span>制单时间</span>
          <strong>{{ detail.createTime }}</strong>
        </div>
        <template v-if="detail.source == 'transfer'">
          <div>
            <span>移出库房</span>
            <strong>{{ detail.sourceWarehouseName }}</strong>
          </div>
          <div>
            <span>移入库房</span>
            <strong>{{ detail.targetWarehouseName }}</strong>
          </div>
          <div>
            <span>操作人</span>
            <strong>{{ detail.operatorName || detail.createByName || detail.operator }}</strong>
          </div>
          <div>
            <span>完成状态</span>
            <strong :class="{ audited: detail.documentStatus == 2 }">{{ statusName(detail.source, detail.documentStatus) }}</strong>
          </div>
        </template>
        <template v-else>
          <div>
            <span>库房</span>
            <strong>{{ detail.warehouseName }}</strong>
          </div>
          <div>
            <span>操作人</span>
            <strong>{{ detail.operator }}</strong>
          </div>
          <div>
            <span>审核状态</span>
            <strong class="audited">{{ auditStatus(detail) }}</strong>
          </div>
          <div>
            <span>{{ detail.source == "receipt" ? "关联申请单/采购单" : "关联申请单" }}</span>
            <strong>{{ detail.relatedOrder }}</strong>
          </div>
        </template>
      </div>
      <h4>商品明细</h4>
      <el-table class="document-table" :data="rows" :max-height="240" stripe>
        <el-table-column
          v-for="column in columns"
          :key="column.prop"
          v-bind="column"
          :formatter="column.prop == 'price' || column.prop == 'amount' ? formatAmount : undefined"
          align="center"
          show-overflow-tooltip
        />
      </el-table>
      <section class="detail-panel" :data-type="detail.typeCode">
        <template v-if="detail.source == 'receipt'">
          <h4>验收与质检信息</h4>
          <div class="inspection-info">
            <span>温度记录：{{ temperature(detail.coldChainQualified) }}</span>
            <span>外观包装验收：{{ qualified(detail.certificateQualified) }}</span>
            <span>验收入库数量：{{ detail.order.quantity }}{{ detail.order.unit }}</span>
          </div>
          <p v-if="detail.remark" class="remark">验收备注：{{ detail.remark }}</p>
        </template>
        <template v-else-if="detail.typeCode == 'outbound'">
          <h4>配送与交接信息</h4>
          <div class="inspection-info">
            <span>出库类型：{{ detail.source == "requisition" ? "领用出库" : outTypes[detail.outType] }}</span>
            <span>领用人：{{ detail.receiverName }}</span>
            <span v-if="!detail.profession && detail.deptName">科室：{{ detail.deptName }}</span>
            <span v-else>专业组：{{ detail.profession }}</span>
          </div>
          <p v-if="detail.remark" class="remark">备注：{{ detail.remark }}</p>
        </template>
        <p v-else-if="detail.source == 'transfer'" class="remark">移库原因：{{ detail.remark }}</p>
        <template v-else>
          <h4 v-if="detail.typeCode != 'profit' && detail.typeCode != 'loss'">{{ { damage: "报损", return: "退库" }[detail.typeCode] || detail.label }}原因说明</h4>
          <p class="remark">备注：{{ detail.remark }}</p>
        </template>
        <div v-if="detail.auditUserName || detail.auditTime" class="audit-info">
          <span>{{ { receipt: "验收人", transfer: "确认人", batchDisposal: "出库人" }[detail.source] || "审核人" }}：{{ detail.auditUserName }}</span>
          <span>{{ { receipt: "验收时间", transfer: "确认时间", batchDisposal: "出库时间" }[detail.source] || "审核时间" }}：{{ detail.auditTime }}</span>
        </div>
      </section>
    </div>
    <template #footer><el-button class="document-close" @click="close">关闭</el-button></template>
  </el-dialog>
</template>

<style scoped>
/* 弹窗挂载到 body，使用专属类调整 Element Plus 的外壳和全局分隔线。 */
:global(.transaction-detail-dialog.el-dialog) {
  --el-dialog-padding-primary: 0px;
  --el-dialog-border-radius: 16px;
  --el-dialog-box-shadow: 0 18px 60px rgb(15 23 42 / 24%);
  display: flex;
  flex-direction: column;
  max-height: calc(100dvh - 32px);
  overflow: hidden;
}
:global(.transaction-detail-dialog .el-dialog__header) {
  position: relative;
  padding: 18px 56px 18px 24px;
  border-bottom: 1px solid #e7edf5;
}
:global(.transaction-detail-dialog .el-dialog__header::after) {
  content: none;
}
:global(.transaction-detail-dialog .el-dialog__headerbtn) {
  top: 50%;
  right: 8px;
  transform: translateY(-50%);
}
:global(.transaction-detail-dialog .el-dialog__body) {
  min-height: 0;
  padding: 20px 24px;
  overflow-y: auto;
}
:global(.transaction-detail-dialog .el-dialog__footer) {
  padding: 12px 24px;
  border-top: 1px solid #e7edf5;
  background: #f8fafc;
}
.transaction-detail {
  color: #26354a;
}
.document-type {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 999px;
  padding: 3px 10px;
  background: var(--type-background, #eaf2ff);
  color: var(--type-color, #255ba5);
  font-size: 12px;
  font-weight: 600;
  line-height: 20px;
}
.document-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.document-title {
  color: #17263b;
  font-size: 20px;
  font-weight: 650;
  line-height: 1.4;
}
[data-type="receipt"] {
  --type-background: #e8f6ef;
  --type-color: #207550;
}
[data-type="transfer"],
[data-type="transferPending"] {
  --type-background: #e6f5f6;
  --type-color: #166c74;
}
[data-type="outbound"] {
  --type-background: #eaf0ff;
  --type-color: #3759a7;
}
[data-type="damage"] {
  --type-background: #fcecec;
  --type-color: #a3333c;
}
[data-type="profit"] {
  --type-background: #f0ebfc;
  --type-color: #6545a5;
}
[data-type="loss"] {
  --type-background: #fff3de;
  --type-color: #895816;
}
.document-info {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px 20px;
  padding: 16px 18px;
  border: 1px solid #e7edf5;
  border-radius: 12px;
  background: #f6f8fc;
}
.document-info span {
  display: block;
  font-size: 12px;
  color: #596a80;
  margin-bottom: 4px;
}
.document-info strong {
  font-weight: 600;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
}
/* 连续数字或字母组成的长名称可以在单元格内换行。 */
.document-info strong,
.inspection-info span {
  overflow-wrap: anywhere;
}
.audited:not(:empty) {
  display: inline-block;
  padding: 0 8px;
  border-radius: 999px;
  background: #e7f5ed;
  color: #207550;
  font-size: 12px;
  line-height: 22px;
}
.transaction-detail h4 {
  color: #17263b;
  font-size: 15px;
  font-weight: 650;
  margin: 20px 0 10px;
}
.document-table {
  border: 1px solid #e7edf5;
  border-radius: 10px;
  color: #33445b;
  font-variant-numeric: tabular-nums;
}
.document-table :deep(.el-table__body tr:hover > td.el-table__cell) {
  background: #eef4fd;
}
.detail-panel {
  margin-top: 16px;
  padding: 14px 16px;
  border: 1px solid #e7edf5;
  border-left: 3px solid var(--type-color, #5781bf);
  border-radius: 10px;
  background: #f9fbfd;
  line-height: 1.6;
  overflow-wrap: anywhere;
}
.detail-panel h4 {
  margin: 0 0 12px;
}
.remark {
  margin: 0;
  white-space: pre-wrap;
}
.inspection-info + .remark,
.audit-info {
  margin-top: 12px;
}
.audit-info {
  border-top: 1px solid #e7edf5;
  padding-top: 10px;
  color: #596a80;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}
.inspection-info,
.audit-info {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}
.audit-info span:last-child {
  grid-column: span 2;
}
.document-close {
  min-width: 80px;
  border-radius: 8px;
}
@media (max-width: 640px) {
  .document-info,
  .inspection-info,
  .audit-info {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
  }
  .audit-info span:last-child {
    grid-column: auto;
  }
}
</style>
