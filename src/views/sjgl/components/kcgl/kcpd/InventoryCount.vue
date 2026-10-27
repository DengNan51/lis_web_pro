<script setup>
import { ref } from "vue";
import { Plus } from "@element-plus/icons-vue";
import clipboardList from "@/assets/svgicon/inventory/clipboard-list.svg";
import badgeCheck from "@/assets/svgicon/inventory/badge-check.svg";
import listFilter from "@/assets/svgicon/inventory/list-filter.svg";
import triangleAlert from "@/assets/svgicon/inventory/triangle-alert.svg";
import timer from "@/assets/svgicon/inventory/timer.svg";
import ShowTable from "@/components/showTable/index.vue";
import Pagination from "@/components/pagination/index.vue";
import InventoryPage from "../InventoryPage.vue";
import CountDialogs from "./CountDialogs.vue";
import CountExecution from "./CountExecution.vue";

const query = ref({ keyword: "", operator: "", date: ["2026-06-01", "2026-06-30"], result: "" });
const dialog = ref("");
const currentOrder = ref({});
const executing = ref(false);
const summary = [
  { label: "本月盘点", value: "3次", icon: clipboardList, color: "#3266e3", theme: "blue" },
  { label: "账物相符率", value: "99.99%", icon: badgeCheck, color: "#36a375", theme: "green" },
  { label: "待审核差异", value: "2项", icon: listFilter, color: "#e89532", theme: "orange" },
  { label: "近效期/过期预警", value: "12项", icon: triangleAlert, color: "#e45b67", theme: "red" },
  { label: "平均盘点耗时", value: "36分钟", icon: timer, color: "#3266e3", theme: "blue" }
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
      <div class="summary-grid count-summary">
        <div v-for="item in summary" :key="item.label" class="summary-card count-card" :class="`is-${item.theme}`" :style="{ '--metric-color': item.color }">
          <div class="metric-copy"><div class="summary-label">{{ item.label }}</div><div class="summary-value">{{ item.value }}</div></div>
          <!-- 沿用统计分析页的渐变圆形图标、白色描边和柔和阴影。 -->
          <span class="summary-icon" aria-hidden="true"><span :style="{ maskImage: `url(${item.icon})` }"></span></span>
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
        <!-- 状态颜色统一使用 Tag 原生类型，与其他页面保持一致。 -->
        <template #status="{ row }"><el-tag v-if="row.status" :type="row.status == '已入账' ? 'success' : row.status == '待审核' ? 'primary' : 'warning'" size="small" effect="light">{{ row.status }}</el-tag></template>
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
.count-summary { padding: 8px 0 12px; }
/* 指标卡使用项目已有的渐变配色，装饰层不影响内容布局。 */
.count-summary .summary-card.count-card { position: relative; min-height: 112px; padding: 20px; display: flex; justify-content: space-between; align-items: center; gap: 12px; overflow: hidden; border: 1px solid #e8edf5; border-radius: 10px; background: linear-gradient(135deg, #fff 20%, #f0f5ff 100%); box-shadow: 0 3px 12px rgba(32, 65, 117, 0.04); }
.count-card::after { content: ""; position: absolute; right: -22px; bottom: -54px; width: 130px; height: 130px; border: 18px solid var(--metric-color); border-radius: 50%; opacity: 0.04; pointer-events: none; }
.count-summary .count-card.is-green { background: linear-gradient(135deg, #fff 20%, #eff9f4 100%); }
.count-summary .count-card.is-orange { background: linear-gradient(135deg, #fff 20%, #fff6ec 100%); }
.count-summary .count-card.is-red { background: linear-gradient(135deg, #fff 20%, #fff1f2 100%); }
.metric-copy { position: relative; z-index: 1; min-width: 0; }
.count-summary .count-card .summary-label { color: #66748a; font-size: 13px; line-height: 20px; }
.count-summary .count-card .summary-value { margin-top: 12px; color: #26364d; font-size: 28px; line-height: 34px; font-weight: 600; font-variant-numeric: tabular-nums; letter-spacing: -0.5px; }
.count-summary .is-orange .summary-value, .count-summary .is-red .summary-value { color: var(--metric-color); }
.summary-icon { position: relative; z-index: 1; box-sizing: border-box; width: 54px; height: 54px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; border: 4px solid rgba(255, 255, 255, 0.55); border-radius: 50%; background: linear-gradient(155deg, #79a8ff, #3266e3); box-shadow: 0 4px 10px rgba(50, 102, 227, 0.18); }
.is-green .summary-icon { background: linear-gradient(155deg, #83d5ad, #36a375); box-shadow: 0 4px 10px rgba(54, 163, 117, 0.18); }
.is-orange .summary-icon { background: linear-gradient(155deg, #ffcd88, #ed9635); box-shadow: 0 4px 10px rgba(237, 150, 53, 0.18); }
.is-red .summary-icon { background: linear-gradient(155deg, #ff9da5, #e45b67); box-shadow: 0 4px 10px rgba(228, 91, 103, 0.18); }
.summary-icon > span { width: 25px; height: 25px; background: #fff; mask-size: contain; mask-position: center; mask-repeat: no-repeat; }
.list-heading { display: flex; justify-content: space-between; align-items: center; }
</style>
