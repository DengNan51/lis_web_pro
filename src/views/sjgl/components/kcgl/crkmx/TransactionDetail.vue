<script setup>
import { computed, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const type = ref("");
const visible = ref(false);
// 各类详情采用蓝湖中独立的静态单据示例，不与流水列表做业务联动。
const details = {
  入库: { title: "入库单详情", label: "商品入库", orderNo: "RK20260615-012", relatedOrder: "CG20261023-0001", section: "验收与质检信息" },
  出库: { title: "出库单详情", label: "商品出库", orderNo: "CK20260615-012", relatedOrder: "SL20261023-0001", section: "配送与交接信息" },
  报损: { title: "报损单详情", label: "报损出库", orderNo: "BS20260615-012", relatedOrder: "无", section: "报损原因说明", reason: "该批次(240912)生化质控品已于2026-05-01过期。盘点时发现仍存有1盒，为保障检验质量，现申请强制报损出库并做医疗废弃物处理。" },
  盘盈: { title: "盘盈单详情", label: "盘盈入库", orderNo: "PY20260615-012", relatedOrder: "无", section: "", reason: "盘点时发现实际数量多有1盒，现申请入库处理。" },
  盘亏: { title: "盘亏单详情", label: "盘亏出库", orderNo: "PY20260615-012", relatedOrder: "无", section: "", reason: "盘点时发现实际数量少1盒，现申请出库处理。" }
};
// 只有选择了详情类别后才渲染对应弹窗。
const detail = computed(() => details[type.value]);
// 按原型类别展示商品明细，商品B未标明的字段保持空白。
const rows = computed(() => {
  const items = [{ id: "1", productName: "雌二醇测定试剂盒", batchNo: "240315", specification: "100人份", unit: "盒", quantity: 20, price: "￥23", amount: "￥400" }];
  if (type.value == "入库") items[0].productName = "商品A";
  if (type.value == "入库" || type.value == "盘亏") items.push({ id: "2", productName: "商品B" });
  return items;
});
const columns = [
  { prop: "productName", label: "商品名称", minWidth: 220 }, { prop: "batchNo", label: "批号", width: 100 },
  { prop: "specification", label: "规格", width: 110 }, { prop: "unit", label: "单位", width: 70 },
  { prop: "quantity", label: "数量", width: 80 }, { prop: "price", label: "单价", width: 90 }, { prop: "amount", label: "总金额", width: 100 }
];
// 打开指定类别的单据详情示例。
const open = (value) => {
  type.value = value;
  visible.value = true;
};

// 关闭详情并清空当前展示类别。
const close = () => {
  visible.value = false;
  type.value = "";
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-if="detail" v-model="visible" :title="detail.title" width="960px" append-to-body destroy-on-close @close="close">
    <div class="transaction-detail">
      <div class="document-type">{{ detail.label }}</div>
      <div class="document-info"><div><span>单据编号</span><strong>{{ detail.orderNo }}</strong></div><div><span>制单时间</span><strong>2026-06-15 08:52</strong></div><div><span>库房</span><strong>{{ type == '入库' ? '生化/免疫' : '生化' }}</strong></div><div><span>操作人</span><strong>张三</strong></div><div><span>审核状态</span><strong class="audited">已审核</strong></div><div><span>{{ type == '入库' ? '关联申请单/采购单' : '关联申请单' }}</span><strong>{{ detail.relatedOrder }}</strong></div></div>
      <h4>商品明细</h4><div class="document-table"><ShowTable :columns="columns" :data="rows" :index-type="false" :pagination-is-show="false" /></div>
      <h4 v-if="detail.section">{{ detail.section }}</h4>
      <div v-if="type == '入库'" class="inspection-info"><span>温度记录: 正常</span><span>外观包装验收: 合格</span><span>验收入库数量: 一致</span></div>
      <div v-if="type == '出库'" class="inspection-info"><span>出库类型: 日常补充</span><span>领用人:</span><span>专业组:</span></div>
      <p v-if="detail.reason" class="reason">{{ detail.reason }}</p>
      <div class="audit-info"><span>{{ type == '入库' ? '验收人' : '审核人' }}: 张三</span><span>{{ type == '入库' ? '验收时间' : '审核时间' }}: 2026-10-18 09:00</span></div>
    </div>
    <template #footer><el-button @click="close">关闭</el-button></template>
  </el-dialog>
</template>

<style scoped>
.transaction-detail { color: #303133; }
.document-type { display: inline-block; border-radius: 4px; padding: 6px 14px; background: #ecf5ff; color: #409eff; margin-bottom: 20px; }
.document-info { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px 20px; padding: 18px; background: #f8fafc; }
.document-info span { display: block; font-size: 12px; color: #909399; margin-bottom: 8px; }
.document-info strong { font-weight: 400; font-size: 14px; }
.audited { color: #67c23a; }
.transaction-detail h4 { font-size: 14px; margin: 24px 0 14px; }
.document-table { height: 150px; }
.inspection-info { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; font-size: 13px; padding: 16px; border: 1px solid #ebeef5; }
.reason { margin: 20px 0 0; background: #f5f7fa; padding: 16px; font-size: 13px; line-height: 1.9; }
.audit-info { display: flex; justify-content: space-between; gap: 16px; margin-top: 24px; padding-top: 16px; border-top: 1px solid #ebeef5; font-size: 13px; color: #909399; }
</style>
