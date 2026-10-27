<script setup>
import { ref } from "vue";
import { Coin, PieChart, ScaleToOriginal, WarningFilled, Timer, Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import InventoryPage from "./InventoryPage.vue";
import CountDialogs from "./CountDialogs.vue";
import CountExecution from "./CountExecution.vue";

const query = ref({ keyword: "", operator: "", date: ["2026-06-01", "2026-06-30"], result: "" });
const dialog = ref("");
const currentOrder = ref({});
const executing = ref(false);
const summary = [
  { label: "本月盘点", value: "3次", icon: Coin, color: "#287aa6" },
  { label: "账物相符率", value: "99.99%", icon: PieChart, color: "#8d9fd4" },
  { label: "待审核差异", value: "2项", icon: ScaleToOriginal, color: "#d8754e" },
  { label: "近效期/过期预警", value: "12项", icon: WarningFilled, color: "#d62127" },
  { label: "平均盘点耗时", value: "36分钟", icon: Timer, color: "#303133" }
];
// 静态数据保留原型展示的状态和操作入口，不执行库存变更。
const rows = [
  { id: "1", orderNo: "PD202610-0001", type: "全盘", scope: "科室库 + 全部冷库(8仓)", creator: "张三", createdAt: "2026-10-14 16:20", progress: 60, progressText: "6/10 · 60%", difference: "盘盈 1 项；盘亏/报损 1 项", status: "盘点中" },
  { id: "2", orderNo: "PD202610-0002", type: "效期盘", scope: "免疫组冷库 / 生化组冰箱", creator: "李四", createdAt: "2026-10-14 15:20", progress: 100, progressText: "10/10 · 100%", difference: "", status: "待审核" },
  { id: "3", orderNo: "PD202609-0001", type: "抽盘", scope: "分子组-20℃冷库", creator: "王五", createdAt: "2026-09-15 08:40", progress: 0, progressText: "0/10 · 0%", difference: "0", status: "待盘点" },
  { id: "4", orderNo: "", type: "", scope: "", creator: "", createdAt: "", difference: "", status: "已入账" },
  { id: "5", orderNo: "", type: "", scope: "", creator: "", createdAt: "", difference: "", status: "已入账" }
];
const columns = [
  { prop: "orderNo", label: "盘点单号", minWidth: 160 }, { prop: "type", label: "类型", width: 80 },
  { prop: "scope", label: "盘点范围", minWidth: 190 }, { prop: "creator", label: "创建人", width: 80 },
  { prop: "createdAt", label: "创建时间", minWidth: 155 }, { prop: "progress", label: "进度", minWidth: 155 },
  { prop: "difference", label: "差异", minWidth: 155 }, { prop: "status", label: "状态", width: 100 },
  { prop: "operation", label: "操作", width: 210, fixed: "right" }
];
// 打开对应的静态弹窗，并传入当前单据供标题展示。
const openDialog = (name, row) => {
  currentOrder.value = row;
  dialog.value = name;
};
// 执行页独立展示，返回时仍保留原型中的盘点单列表。
const openExecution = (row) => {
  currentOrder.value = row;
  executing.value = true;
};
</script>

<template>
  <CountExecution v-if="executing" :order="currentOrder" @back="executing = false" />
  <InventoryPage v-else title="库存盘点" subtitle="支持全盘 / 抽盘 / 效期盘">
    <template #actions><el-button type="primary" :icon="Plus" @click="openDialog('create', {})">新建盘点单</el-button></template>
    <template #summary>
      <div class="summary-grid">
        <div v-for="item in summary" :key="item.label" class="summary-card count-card">
          <div><div class="summary-label">{{ item.label }}</div><div class="summary-value" :style="{ color: item.color }">{{ item.value }}</div></div>
          <el-icon :size="34" :color="item.color"><component :is="item.icon" /></el-icon>
        </div>
      </div>
    </template>
    <template #filters>
      <label class="filter-item">盘点单号/商品名称<el-input v-model="query.keyword" class="keyword-input" placeholder="输入单号/商品名称" clearable /></label>
      <label class="filter-item">操作人<el-select v-model="query.operator" placeholder="全部" clearable><el-option v-for="name in ['张三', '李四']" :key="name" :label="name" :value="name" /></el-select></label>
      <label class="filter-item">盘点时间<el-date-picker v-model="query.date" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="!w-[270px]" /></label>
      <label class="filter-item">盘点结果<el-select v-model="query.result" placeholder="全部" clearable><el-option v-for="item in ['有差异', '账面相符']" :key="item" :label="item" :value="item" /></el-select></label>
      <el-button type="primary">查询</el-button>
    </template>
    <div class="list-heading"><h3 class="section-title">盘点单列表</h3><span class="muted">共 6 单 · 支持断点续盘</span></div>
    <div class="table-area">
      <ShowTable :columns="columns" :data="rows" :index-type="false" :pagination-is-show="false" row-key="id">
        <template #progress="{ row }"><div v-if="row.progressText"><el-progress :percentage="row.progress" :show-text="false" :stroke-width="7" color="#398b51" /><span class="muted">{{ row.progressText }}</span></div></template>
        <template #difference="{ row }"><span :class="{ danger: row.difference != '0' }">{{ row.difference }}</span></template>
        <template #status="{ row }"><span class="status-dot" :class="{ success: row.status == '已入账', reviewing: row.status == '待审核' }">{{ row.status }}</span></template>
        <template #operation="{ row }">
          <el-button v-if="row.status == '盘点中'" link type="primary" @click="openExecution(row)">继续盘点</el-button>
          <el-button v-if="row.status != '待盘点' && row.id != '5'" link type="primary" @click="openDialog('report', row)">差异报告</el-button>
          <el-button v-if="row.status == '待审核'" link type="primary" @click="openDialog('review', row)">审核入账</el-button>
          <el-button v-if="row.status == '待盘点'" link disabled>作废</el-button>
          <el-button v-if="row.status == '已入账'" link disabled>已归档</el-button>
        </template>
      </ShowTable>
    </div>
    <template #footer><Pagination :total="6" :page="1" :size="20" /></template>
    <template #dialogs><CountDialogs v-model="dialog" :order="currentOrder" /></template>
  </InventoryPage>
</template>

<style scoped>
.count-card { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.list-heading { display: flex; justify-content: space-between; align-items: center; }
.status-dot { color: #c5a500; font-weight: 600; white-space: nowrap; }
.status-dot::before { content: ""; display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: currentColor; margin-right: 7px; }
.status-dot.success { color: #67c23a; }
.status-dot.reviewing { color: #0058dc; }
</style>
