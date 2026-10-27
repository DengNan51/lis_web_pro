<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import Tree from "@/views/xtsz/components/tree.vue";

defineProps({ order: { type: Object, required: true } });
const dialog = defineModel({ type: String, required: true });
const type = ref("全盘");
const scheduledAt = ref("");
const types = [{ name: "全盘", description: "全部仓库全品盘点" }, { name: "抽盘", description: "随机抽样盘点" }, { name: "效期盘", description: "近效期/过期样品" }];
const warehouses = [
  { id: "1", name: "中心库房　L1", children: [{ id: "2", name: "检验科二级库房　L2", children: [{ id: "3", name: "生化　L3" }, { id: "4", name: "免疫　L3" }, { id: "5", name: "发光　L3" }] }] }
];
const differences = [
  { id: "1", productName: "雌二醇测定试剂盒", batchNo: "240315", expiryStatus: "正常", packageStatus: "正常", bookQuantity: 12, actualQuantity: 12, difference: "0", operator: "张三" },
  { id: "2", productName: "N末端脑钠肽前体测定试剂盒", batchNo: "250415", expiryStatus: "已过期 (2026-08-20)", packageStatus: "包装破损", bookQuantity: 10, actualQuantity: 5, difference: "-5", operator: "张三" },
  { id: "3", productName: "移液器吸头", batchNo: "260201", expiryStatus: "正常", packageStatus: "正常", bookQuantity: 10, actualQuantity: 12, difference: "+2", operator: "李四" }
];
const differenceColumns = [
  { prop: "productName", label: "商品名称/编码", minWidth: 230 }, { prop: "batchNo", label: "批号", width: 90 },
  { prop: "expiryStatus", label: "效期状态", minWidth: 160 }, { prop: "packageStatus", label: "包装状态", width: 100 },
  { prop: "bookQuantity", label: "账面数", width: 80 }, { prop: "actualQuantity", label: "实际数", width: 80 },
  { prop: "difference", label: "差异", width: 70 }, { prop: "operator", label: "操作人", width: 80 }
];
const reviewColumns = [
  { prop: "productName", label: "商品名称/编码", minWidth: 220 }, { prop: "batchNo", label: "批号", width: 100 },
  { prop: "warehouse", label: "库位", width: 100 }, { prop: "bookQuantity", label: "账面数", width: 85 },
  { prop: "actualQuantity", label: "实际数", width: 85 }, { prop: "quantity", label: "数量", width: 85 }
];
const surplus = [{ id: "1", productName: "移液器吸头 SJ-CON-0003", batchNo: "260201", warehouse: "生化", bookQuantity: 30, actualQuantity: 32, quantity: "+2" }];
const loss = [{ id: "1", productName: "移液器吸头 SJ-CON-0003", batchNo: "2602013", warehouse: "生化", bookQuantity: 50, actualQuantity: 45, quantity: "-5" }];
// 弹窗关闭只改变展示状态，不创建单据或修改库存。
const close = () => { dialog.value = ""; };
</script>

<template>
  <el-dialog :model-value="dialog == 'create'" title="新建盘点单" width="680px" append-to-body destroy-on-close @close="close">
    <div class="count-dialog">
      <h4>盘点类型<span class="required">*</span></h4>
      <div class="type-grid"><label v-for="item in types" :key="item.name" class="type-option" :class="{ selected: type == item.name }"><el-radio v-model="type" :value="item.name">{{ item.name }}</el-radio><span>{{ item.description }}</span></label></div>
      <h4>盘点范围选择<span class="required">*</span></h4>
      <div class="warehouse-tree"><Tree :tree-data="warehouses" :props="{ children: 'children', label: 'name' }" node-key="id" show-checkbox /></div>
      <h4>预约盘点时间</h4><el-date-picker v-model="scheduledAt" type="datetime" placeholder="选择时间" class="!w-full" />
    </div>
    <template #footer><el-button @click="close">取消</el-button><el-button type="primary" disabled>创建盘点单</el-button></template>
  </el-dialog>
  <el-dialog :model-value="dialog == 'report'" title="盘点差异明细" width="1100px" append-to-body destroy-on-close @close="close">
    <div class="count-dialog">
      <div class="report-heading"><strong>{{ order.orderNo }}</strong><span>盘点时间: 2026-10-14 16:20 · 状态: 已归档</span></div>
      <div class="report-summary">总应盘项: 10　|　实盘项: 10　|　数量差异项: 2　|　质量/效期异常: 2</div>
      <div class="difference-table"><ShowTable :columns="differenceColumns" :data="differences" :index-type="false" :pagination-is-show="false" row-key="id"><template #difference="{ row }"><span :class="{ required: row.difference != '0' }">{{ row.difference }}</span></template></ShowTable></div>
      <p class="reviewer">审核人: 王主任 (2026-10-15 09:00)</p>
    </div>
    <template #footer><el-button @click="close">关闭</el-button></template>
  </el-dialog>
  <el-dialog :model-value="dialog == 'review'" title="盘点差异审核入账" width="900px" append-to-body destroy-on-close @close="close">
    <div class="count-dialog">
      <p class="review-notice">确认入账后，系统将根据差异明细自动生成对应的出入库单据并过账，实时更新库房账面库存，操作不可逆。</p>
      <h4>将生成：【退库/盘盈入库单】</h4><div class="review-table"><ShowTable :columns="reviewColumns" :data="surplus" :index-type="false" :pagination-is-show="false" /></div>
      <h4>将生成：【报损/盘亏出库单】</h4><div class="review-table"><ShowTable :columns="reviewColumns" :data="loss" :index-type="false" :pagination-is-show="false" /></div>
    </div>
    <template #footer><el-button @click="close">取消</el-button><el-button type="primary" disabled>确认生成单据并入账</el-button></template>
  </el-dialog>
</template>

<style scoped>
.count-dialog { color: #303133; }
.count-dialog h4 { font-size: 14px; margin: 18px 0 12px; }
.required { color: #f56c6c; }
.type-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
.type-option { border: 1px solid #dcdfe6; border-radius: 5px; padding: 12px; display: flex; flex-direction: column; font-size: 12px; color: #909399; cursor: pointer; }
.type-option.selected { border-color: #409eff; background: #ecf5ff; }
.warehouse-tree { height: 220px; border: 1px solid #e5e6eb; border-radius: 4px; }
.report-heading { display: flex; justify-content: space-between; gap: 16px; font-size: 13px; }
.report-summary { margin: 18px 0; padding: 14px; background: #f5f7fa; border-radius: 4px; }
.difference-table { height: 250px; }
.review-table { height: 120px; }
.reviewer { text-align: right; font-size: 13px; color: #909399; }
.review-notice { margin: 0; padding: 14px; color: #b88230; background: #fdf6ec; border: 1px solid #faecd8; line-height: 1.8; }
</style>
