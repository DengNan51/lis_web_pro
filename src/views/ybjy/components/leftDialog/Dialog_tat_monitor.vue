<template>
  <el-dialog v-model="visible" width="1368px" :close-on-click-modal="false" @close="handleClose">
    <template #header>
      <div class="dialog-header">
        <div class="dialog-header__title">TAT监控</div>

      </div>
    </template>

    <div class="dialog-content">
      <div class="filter-bar">
        <div class="filter-label">TAT监控</div>
        <el-select v-model="selectedStage" class="stage-select" size="small" :teleported="false">
          <el-option v-for="item in stageOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>

      <div class="stat-grid">
        <div v-for="item in statCards" :key="item.title" class="stat-card" :class="item.cardClass">
          <div class="stat-card__icon" :class="item.iconWrapClass">
            <el-icon :size="28" :class="item.iconClass">
              <component :is="item.icon" />
            </el-icon>
          </div>
          <div class="stat-card__text">
            <div class="stat-card__title">{{ item.title }}</div>
            <div class="stat-card__value">{{ item.value }}</div>
          </div>
        </div>
      </div>

      <div class="section-header">
        <div class="section-header__title">
          <span>标本TAT状态列表</span>
          <span class="section-header__tip">（点击行查看流转详情）</span>
        </div>
        <el-input v-model="searchValue" class="search-input" placeholder="输入条码号/项目名称" size="small" :prefix-icon="Search" clearable />
      </div>

      <div class="table-panel">
        <ShowTable :columns="tableColumns" :data="tableRows" :pagination-is-show="true" :border="true" :index-type="false" :highlight-current-row="true" @handleCurrentChange="handleRowClick">
          <template #status="{ row }">
            <span class="status-pill" :class="row.statusClass">{{ row.status }}</span>
          </template>
        </ShowTable>
      </div>

      <!--<div class="pagination-row">-->
      <!--  <div class="pagination-row__summary">共 101 项数据</div>-->
      <!--  <div class="pagination-row__right">-->
      <!--    <el-select v-model="pageSize" class="page-size-select" size="small" :teleported="false">-->
      <!--      <el-option v-for="item in pageSizeOptions" :key="item" :label="`${item} 条/页`" :value="item" />-->
      <!--    </el-select>-->

      <!--    <div class="page-buttons">-->
      <!--      <button class="page-button" type="button">-->
      <!--        <el-icon>-->
      <!--          <ArrowLeft />-->
      <!--        </el-icon>-->
      <!--      </button>-->
      <!--      <button v-for="item in pageItems" :key="item.key" class="page-button" :class="item.active ? 'page-button&#45;&#45;active' : ''" type="button">-->
      <!--        <span v-if="item.type == 'ellipsis'">-->
      <!--          <el-icon>-->
      <!--            <MoreFilled />-->
      <!--          </el-icon>-->
      <!--        </span>-->
      <!--        <span v-else>{{ item.label }}</span>-->
      <!--      </button>-->
      <!--      <button class="page-button" type="button">-->
      <!--        <el-icon>-->
      <!--          <ArrowRight />-->
      <!--        </el-icon>-->
      <!--      </button>-->
      <!--    </div>-->

      <!--    <div class="page-jumper">-->
      <!--      <span class="page-jumper__label">跳至</span>-->
      <!--      <el-input v-model="jumpPage" class="page-jumper__input" size="small" />-->
      <!--      <span class="page-jumper__suffix">/20 页</span>-->
      <!--    </div>-->
      <!--  </div>-->
      <!--</div>-->

      <div class="steps-panel">
        <!--<div class="steps-panel__summary">-->
        <!--  <span>{{ currentTableRow.barCode }}</span>-->
        <!--  <span>{{ currentTableRow.name }}</span>-->
        <!--  <span>{{ currentTableRow.item }}</span>-->
        <!--  <span class="steps-panel__summary-status" :class="currentTableRow.statusClass">{{ currentTableRow.status }}</span>-->
        <!--</div>-->

        <el-scrollbar>
          <div class="steps-panel__content">
            <template v-if="currentStepList.length">
              <div v-for="(item, index) in currentStepList" :key="item.title" class="step-item">
                <div class="step-item__head">
                  <div class="step-item__icon" :class="item.iconClass">
                    <el-icon :size="18">
                      <component :is="item.icon" />
                    </el-icon>
                  </div>
                  <div v-if="index < currentStepList.length - 1" class="step-item__line" />
                </div>
                <div class="step-item__body">
                  <div class="step-item__title">{{ item.title }}</div>
                  <div class="step-item__desc">{{ item.desc }}</div>
                  <div class="step-item__time">{{ item.time }}</div>
                </div>
              </div>
            </template>
            <div v-else class="steps-panel__empty">请选择表格中的一条记录查看流程步骤</div>
          </div>
        </el-scrollbar>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";
import { ArrowLeft, ArrowRight, BellFilled, CircleCheckFilled, Clock, Close, DataAnalysis, MoreFilled, Search, WarningFilled } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const selectedStage = ref("周转前");
const searchValue = ref("");
const pageSize = ref(20);
const jumpPage = ref(11);

const stageOptions = [
  { label: "周转前", value: "周转前" },
  { label: "周转中", value: "周转中" },
  { label: "周转后", value: "周转后" }
];

const statCards = [
  {
    title: "样本总数",
    value: "50",
    icon: DataAnalysis,
    cardClass: "stat-card--blue",
    iconWrapClass: "stat-card__icon--blue",
    iconClass: "stat-card__icon-svg--blue"
  },
  {
    title: "正常",
    value: "40",
    icon: CircleCheckFilled,
    cardClass: "stat-card--green",
    iconWrapClass: "stat-card__icon--green",
    iconClass: "stat-card__icon-svg--green"
  },
  {
    title: "预警",
    value: "7",
    icon: BellFilled,
    cardClass: "stat-card--orange",
    iconWrapClass: "stat-card__icon--orange",
    iconClass: "stat-card__icon-svg--orange"
  },
  {
    title: "超时",
    value: "3",
    icon: Clock,
    cardClass: "stat-card--red",
    iconWrapClass: "stat-card__icon--red",
    iconClass: "stat-card__icon-svg--red"
  }
];

const tableColumns = [
  { prop: "barCode", label: "条码", minWidth: 160 },
  { prop: "name", label: "姓名", minWidth: 140 },
  { prop: "item", label: "项目", minWidth: 140 },
  { prop: "major", label: "专业", minWidth: 140 },
  { prop: "visitType", label: "就诊类型", minWidth: 140 },
  { prop: "actualMinutes", label: "实际耗时(min)", minWidth: 160 },
  { prop: "thresholdMinutes", label: "TAT阈值(min)", minWidth: 160 },
  { prop: "status", label: "状态", minWidth: 120, slot: "status" }
];

const tableRows = ref([]);

const stepMap = {
  normal: [
    { title: "开单", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "采样", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本送检", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本签收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "接收结果", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "审核报告", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" }
  ],
  warning: [
    { title: "开单", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "采样", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本送检", desc: "实际 8min / 计划 5min", time: "2026-05-31 07:15", icon: WarningFilled, iconClass: "step-item__icon--warning" },
    { title: "样本签收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "接收结果", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "审核报告", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" }
  ],
  timeout: [
    { title: "开单", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "采样", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本送检", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本签收", desc: "实际 4min / 计划 5min", time: "2026-05-31 07:15", icon: CircleCheckFilled, iconClass: "step-item__icon--done" },
    { title: "样本核收", desc: "实际 9min / 计划 5min", time: "2026-05-31 07:15", icon: WarningFilled, iconClass: "step-item__icon--warning" },
    { title: "接收结果", desc: "实际 11min / 计划 5min", time: "2026-05-31 07:15", icon: WarningFilled, iconClass: "step-item__icon--warning" },
    { title: "审核报告", desc: "实际 16min / 计划 5min", time: "2026-05-31 07:15", icon: WarningFilled, iconClass: "step-item__icon--danger" }
  ]
};

const currentTableRow = ref({});
const currentStepList = ref([]);

const pageSizeOptions = [20, 50, 100];

const pageItems = [
  { key: "page-1", type: "page", label: "1", active: true },
  { key: "page-2", type: "page", label: "2", active: false },
  { key: "page-3", type: "page", label: "3", active: false },
  { key: "page-4", type: "page", label: "4", active: false },
  { key: "page-5", type: "page", label: "5", active: false },
  { key: "page-ellipsis", type: "ellipsis", label: "", active: false },
  { key: "page-11", type: "page", label: "11", active: false }
];

/**
 * 点击表格行
 */
const handleRowClick = (row) => {
  if (!row) {
    return;
  }
  currentTableRow.value = row;
  currentStepList.value = stepMap[row.stepKey] || [];
};

/**
 * 打开弹窗
 */
const open = () => {
  currentTableRow.value = {};
  currentStepList.value = [];
  visible.value = true;
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
//.dialog-header {
//  display: flex;
//  align-items: center;
//  justify-content: space-between;
//  height: 38px;
//  padding: 0 16px 0 20px;
//  border-bottom: 1px solid #e6e6e6;
//}

//.dialog-header__title {
//  font-size: 16px;
//  font-weight: 600;
//  line-height: 1;
//  color: #333;
//}

//.dialog-header__close {
//  display: inline-flex;
//  align-items: center;
//  justify-content: center;
//  width: 28px;
//  height: 28px;
//  border: 0;
//  border-radius: 4px;
//  background: transparent;
//  color: #8c8c8c;
//  cursor: pointer;
//}

.dialog-content {
  //padding: 0 20px 16px;
}

.filter-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 40px;
  //margin: 0 -20px 12px;
  margin: -7px -16px 16px;
  padding: 0 20px;
  background: #f9fafb;
}

.filter-label {
  font-size: 14px;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.9);
}

.stage-select {
  width: 200px;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 20px;
  height: 120px;
  padding: 0 28px;
  border-radius: 12px;
}

.stat-card--blue {
  background: linear-gradient(135deg, #fbfcff 0%, #f7f9ff 100%);
}

.stat-card--green {
  background: linear-gradient(135deg, #fbfffb 0%, #f7fff7 100%);
}

.stat-card--orange {
  background: linear-gradient(135deg, #fffbf6 0%, #fffaf0 100%);
}

.stat-card--red {
  background: linear-gradient(135deg, #fff9fa 0%, #fff6f7 100%);
}

.stat-card__icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 60px;
  height: 60px;
  border-radius: 50%;
}

.stat-card__icon--blue {
  background: #4c7ff2;
  box-shadow: inset 0 0 0 8px rgba(255, 255, 255, 0.25);
}

.stat-card__icon--green {
  background: #8dd36d;
  box-shadow: inset 0 0 0 8px rgba(255, 255, 255, 0.25);
}

.stat-card__icon--orange {
  background: #ff9e2f;
  box-shadow: inset 0 0 0 8px rgba(255, 255, 255, 0.25);
}

.stat-card__icon--red {
  background: #ff6969;
  box-shadow: inset 0 0 0 8px rgba(255, 255, 255, 0.25);
}

.stat-card__icon-svg--blue,
.stat-card__icon-svg--green,
.stat-card__icon-svg--orange,
.stat-card__icon-svg--red {
  color: #fff;
}

.stat-card__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.stat-card__title {
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: #333;
}

.stat-card__value {
  font-size: 50px;
  font-weight: 600;
  line-height: 58px;
  color: #111;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.section-header__title {
  display: flex;
  align-items: baseline;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: rgba(0, 0, 0, 0.9);
}

.section-header__tip {
  font-size: 14px;
  font-weight: 400;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.6);
}

.search-input {
  width: 285px;
}

.table-panel {
  height: 350px;
  overflow: hidden;
}

.pagination-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 12px 0;
}

.pagination-row__summary {
  font-size: 14px;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.6);
}

.pagination-row__right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 16px;
}

.page-size-select {
  width: 112px;
}

.page-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

.page-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid #dcdcdc;
  border-radius: 3px;
  background: #fff;
  color: rgba(0, 0, 0, 0.9);
  cursor: pointer;
}

.page-button--active {
  border-color: #3562ec;
  background: #3562ec;
  color: #fff;
}

.page-jumper {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 160px;
  padding: 2px 8px;
  border-radius: 3px;
  background: #f3f3f3;
}

.page-jumper__label,
.page-jumper__suffix {
  font-size: 14px;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.6);
}

.page-jumper__input {
  width: 48px;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 32px;
  height: 20px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 20px;
}

.status-pill--success {
  border: 1px solid #c6f3d7;
  background: #e3f9e9;
  color: #2ba471;
}

.status-pill--warning {
  border: 1px solid #ffdcb8;
  background: #fff5e8;
  color: #f2992d;
}

.status-pill--danger {
  border: 1px solid #ffd8d2;
  background: #fff0ed;
  color: #d54941;
}

.steps-panel {
  margin-top: 12px;
  padding: 12px;
  border: 1px solid #e7e7e7;
  background: #fff;
}

.steps-panel__summary {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 12px;
  font-size: 14px;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.9);
}

.steps-panel__summary-status {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 44px;
  height: 24px;
  padding: 0 10px;
  border-radius: 999px;
}

.steps-panel__content {
  display: flex;
  align-items: flex-start;
  gap: 16px;
}

.steps-panel__empty {
  color: rgba(0, 0, 0, 0.6);
}

.step-item {
  //flex: 1;
  //min-width: 0;
  flex-shrink: 0;
}

.step-item__head {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 4px 0;
}

.step-item__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #fff;
}

.step-item__icon--done {
  color: #0052d9;
}

.step-item__icon--warning {
  color: #ff8a00;
}

.step-item__icon--danger {
  color: #f43f3f;
}

.step-item__line {
  flex: 1;
  height: 2px;
  background: #0052d9;
}

.step-item__body {
  padding-right: 16px;
}

.step-item__title {
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
  color: rgba(0, 0, 0, 0.9);
}

.step-item__desc {
  margin-top: 4px;
  font-size: 14px;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.9);
}

.step-item__time {
  margin-top: 4px;
  font-size: 14px;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.6);
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  padding: 0 20px 16px;
}

:deep(.el-dialog) {
  border-radius: 8px;
  overflow: hidden;
}

:deep(.el-dialog__header) {
  margin: 0;
  padding: 0;
}

:deep(.el-dialog__body) {
  padding: 0;
}

:deep(.el-dialog__footer) {
  padding: 0;
}

:deep(.el-input__wrapper) {
  box-shadow: inset 0 0 0 1px #dcdcdc;
}

:deep(.el-input__wrapper.is-focus) {
  box-shadow: inset 0 0 0 1px #3562ec;
}

:deep(.el-select .el-input__wrapper) {
  padding-left: 8px;
  padding-right: 8px;
}

:deep(.search-input .el-input__wrapper) {
  border-radius: 3px;
}

:deep(.page-jumper__input .el-input__wrapper) {
  padding-left: 8px;
  padding-right: 8px;
}

:deep(.page-size-select .el-select__wrapper) {
  box-shadow: inset 0 0 0 1px #dcdcdc;
}

:deep(.page-size-select .el-select__wrapper.is-focused) {
  box-shadow: inset 0 0 0 1px #3562ec;
}
</style>
