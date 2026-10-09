<script setup>
import { computed, ref, watch } from "vue";
import { UserFilled } from "@element-plus/icons-vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import { getCrossMatchingApplyDetail, getCrossMatchingSampleList } from "@/api/server/xkgl/bloodCrossMatching";
import JzpxChargeTab from "./components/JzpxChargeTab.vue";
import JzpxBloodBagSection from "./components/JzpxBloodBagSection.vue";
import JzpxCheckTab from "./components/JzpxCheckTab.vue";
import JzpxIssueTab from "./components/JzpxIssueTab.vue";
import JzpxReviewAboTab from "./components/JzpxReviewAboTab.vue";
import listIcon from "./icons/list.svg";

const activeTab = ref("abo");
const cardView = ref("grid");
const isSamplePanelCollapsed = ref(false);
const isSamplePanelContentVisible = ref(true);
const weekFilter = ref("近一周");
const statusFilter = ref("");
const keyword = ref("");
const dateRange = ref([dayjs().subtract(1, "week").format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")]);
const loading = ref(false);
const applyDetailLoading = ref(false);

const statusOptions = [
  { label: "全部", value: "" },
  { label: "待配血", value: "1", type: "warning" },
  { label: "已配血", value: "2", type: "success" },
  { label: "已审核", value: "3", type: "success" },
  { label: "已出库", value: "4", type: "success" },
  { label: "已发血", value: "5", type: "success" },
  { label: "取消审核", value: "6", type: "danger" },
  { label: "撤销出库", value: "7", type: "danger" },
  { label: "撤销发血", value: "8", type: "danger" }
];

// 根据快捷时间筛选项计算日期范围，自定义时保留手动选择的日期。
const handleWeekFilterChange = () => {
  if (weekFilter.value == "自定义") return;

  const endDate = dayjs();
  const startDate = {
    近一周: endDate.subtract(1, "week"),
    近一月: endDate.subtract(1, "month"),
    近半年: endDate.subtract(6, "month")
  }[weekFilter.value];

  dateRange.value = [startDate.format("YYYY-MM-DD"), endDate.format("YYYY-MM-DD")];
};

const tabList = [
  { label: "复检结果(ABO)", value: "abo", component: JzpxReviewAboTab },
  { label: "检验结果", value: "check", component: JzpxCheckTab },
  { label: "发血记录", value: "issue", component: JzpxIssueTab },
  { label: "计费明细", value: "charge", component: JzpxChargeTab }
];

const sampleList = ref([]);
const selectedSampleId = ref("");
const applyDetail = ref({});

// 切换左侧配血样本列表的展开和收起状态。
const toggleSamplePanel = () => {
  if (isSamplePanelCollapsed.value) {
    isSamplePanelContentVisible.value = false;
    isSamplePanelCollapsed.value = false;
    return;
  }

  isSamplePanelContentVisible.value = false;
  isSamplePanelCollapsed.value = !isSamplePanelCollapsed.value;
};

// 宽度动画结束后再显示面板内容，避免展开过程中内容被压缩成竖排。
const handleSamplePanelTransitionEnd = (event) => {
  if (event.target != event.currentTarget || event.propertyName != "width") return;

  if (!isSamplePanelCollapsed.value) isSamplePanelContentVisible.value = true;
};

// 根据申请单 id 查询右侧患者信息卡详情。
const loadApplyDetail = async (id) => {
  applyDetailLoading.value = true;
  try {
    const res = await getCrossMatchingApplyDetail({ id });
    applyDetail.value = res.data;
  } finally {
    applyDetailLoading.value = false;
  }
};

// 按当前日期、状态和关键字查询交叉配血样本列表。
const loadSampleList = async () => {
  const previousSelectedSampleId = selectedSampleId.value;
  loading.value = true;
  try {
    const res = await getCrossMatchingSampleList({
      pageNum: 1,
      pageSize: 9999,
      keyword: keyword.value.trim(),
      startTime: `${dateRange.value[0]} 00:00:00`,
      endTime: `${dateRange.value[1]} 23:59:59`,
      status: statusFilter.value
    });
    sampleList.value = res.data;
    const previousSelectedSample = sampleList.value.find((item) => item.id == previousSelectedSampleId);
    selectedSampleId.value = previousSelectedSample?.id || sampleList.value[0]?.id || "";
    applyDetail.value = {};
    if (selectedSampleId.value) await loadApplyDetail(selectedSampleId.value);
  } finally {
    loading.value = false;
  }
};

// 日期或状态变化后重新加载样本列表，关键字通过回车主动查询。
watch([dateRange, statusFilter], loadSampleList, { deep: true, immediate: true });

// 接口已完成日期、状态和关键字筛选，页面直接展示返回列表。
const visibleSampleList = computed(() => sampleList.value);

// 根据接口原始血型字段生成页面展示值。
const getBloodTypeParts = (aboType, rhType) => {
  return {
    abo: aboType ? `${aboType}型` : "",
    rhd: rhType == "+" ? "阳性" : rhType == "-" ? "阴性" : ""
  };
};

// 接口年龄已包含单位，直接展示接口文案。
const getAgeText = (age) => age;

// 头部患者卡分组字段，按设计稿的六列信息组织展示。
const patientInfoGroupList = computed(() => {
  return [
    [
      { label: "血型", value: applyDetail.value.bloodType },
      { label: "抗筛", value: "" }
    ],
    [
      { label: "科室", value: applyDetail.value.applyDeptName },
      { label: "病区", value: applyDetail.value.wardName }
    ],
    [
      { label: "住院号", value: applyDetail.value.inpatientNo },
      { label: "申请单号", value: applyDetail.value.applyNo }
    ],
    [
      { label: "条码号", value: applyDetail.value.barCode },
      { label: "床号", value: applyDetail.value.bedNo }
    ],
    [
      { label: "采样人", value: applyDetail.value.sampleUser },
      { label: "采样时间", value: applyDetail.value.sampleTime }
    ]
  ];
});

// 列表视图直接使用接口返回数据，仅格式化原始血型和年龄。
const sampleTableData = computed(() => visibleSampleList.value);

// 列表列名与接口字段保持一致，临床诊断展示名称字段。
const sampleTableColumns = ref([
  { prop: "statusName", label: "状态", minWidth: 90 },
  { prop: "patientName", label: "姓名", minWidth: 160 },
  { prop: "genderName", label: "性别", minWidth: 70 },
  { prop: "age", label: "年龄", minWidth: 90, format: (row) => getAgeText(row.age) },
  { prop: "applyType", label: "申请类型", minWidth: 100 },
  { prop: "bloodName", label: "血液品种", minWidth: 260 },
  { prop: "aboType", label: "ABO", minWidth: 80, format: (row) => getBloodTypeParts(row.aboType, row.rhType).abo },
  { prop: "rhType", label: "RhD", minWidth: 80, format: (row) => getBloodTypeParts(row.aboType, row.rhType).rhd },
  { prop: "antibodyScreenFlagName", label: "抗筛", minWidth: 80 },
  { prop: "applyTime", label: "拟用血时间", minWidth: 170 },
  { prop: "applyDoctorName", label: "申请医生", minWidth: 100 },
  { prop: "applyDeptName", label: "申请科室", minWidth: 140 },
  { prop: "barCode", label: "条码号", minWidth: 120 },
  { prop: "sampleUser", label: "采样人", minWidth: 90 },
  { prop: "sampleTime", label: "采样时间", minWidth: 170 },
  { prop: "inpatientNo", label: "住院号", minWidth: 150 },
  { prop: "wardName", label: "病区", minWidth: 150 },
  { prop: "bedNo", label: "床号", minWidth: 80 },
  { prop: "applyNo", label: "申请单号", minWidth: 180 },
  { prop: "transfusionPurpose", label: "输血目的", minWidth: 120 },
  { prop: "clinicalDiagnosisName", label: "临床诊断", minWidth: 160 },
  { prop: "applyCreatedTime", label: "申请时间", minWidth: 170 }
]);

// 当前页签统一通过 component 动态组件渲染。
const currentTabComponent = computed(() => tabList.find((item) => item.value == activeTab.value)?.component || JzpxReviewAboTab);

// 切换左侧卡片，右侧头卡同步切换接口数据。
const handleSelectSample = async (id) => {
  selectedSampleId.value = id;
  applyDetail.value = {};
  await loadApplyDetail(id);
};

// 表格视图点击行时，沿用当前样本切换逻辑驱动右侧详情。
const handleSampleTableRowClick = (row) => {
  handleSelectSample(row.id);
};

// 页签仅切换当前激活项，本轮不做接口行为。
const handleTabChange = (name) => {
  activeTab.value = name;
};

// 按接口状态编码匹配筛选项颜色，部分取消或撤销状态使用橙色。
const getStatusClass = (status, statusName) => {
  if (statusName && statusName.indexOf("部分") == 0) return "warning";
  return statusOptions.find((item) => item.value == status).type;
};

// 表格视图按当前选中样本高亮行，保持和卡片选中态一致。
const getSampleTableRowStyle = ({ row }) => {
  if (row.id == selectedSampleId.value) {
    return {
      background: "#eef4ff",
      cursor: "pointer"
    };
  }
  return {
    cursor: "pointer"
  };
};
</script>

<template>
  <div class="jzpx-page">
    <aside
      v-loading="loading"
      class="sample-panel"
      :class="{ 'is-collapsed': isSamplePanelCollapsed }"
      @transitionend="handleSamplePanelTransitionEnd"
    >
      <div class="sample-header">
        <div class="sample-title-row">
          <div v-if="isSamplePanelContentVisible" class="sample-title">配血样本列表</div>
          <button
            type="button"
            class="title-icon-button"
            :aria-label="isSamplePanelCollapsed ? '展开配血样本列表' : '收起配血样本列表'"
            :aria-expanded="!isSamplePanelCollapsed"
            @click="toggleSamplePanel"
          >
            <img class="title-icon-image" :src="listIcon" alt="" />
          </button>
        </div>
        <div v-if="isSamplePanelContentVisible" class="view-switch">
          <button class="view-button" :class="{ 'is-active': cardView == 'grid' }" @click="cardView = 'grid'">
            <span class="view-icon view-icon-grid" aria-hidden="true"></span>
          </button>
          <button class="view-button" :class="{ 'is-active': cardView == 'list' }" @click="cardView = 'list'">
            <span class="view-icon view-icon-list" aria-hidden="true"></span>
          </button>
        </div>
      </div>

      <div v-show="isSamplePanelContentVisible" class="sample-filter-bar">
        <el-select v-model="weekFilter" class="filter-select" popper-class="jzpx-week-filter-popper" @change="handleWeekFilterChange">
          <el-option label="近一周" value="近一周" />
          <el-option label="近一月" value="近一月" />
          <el-option label="近半年" value="近半年" />
          <el-option label="自定义" value="自定义" />
        </el-select>
        <el-date-picker
          v-model="dateRange"
          class="date-display"
          type="daterange"
          range-separator=" - "
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          @change="
            () => {
              weekFilter = '自定义';
            }
          "
        />
      </div>

      <div v-show="isSamplePanelContentVisible" class="sample-search-bar">
        <el-select
          v-model="statusFilter"
          class="filter-select"
          popper-class="jzpx-status-filter-popper"
          :empty-values="[null, undefined]"
        >
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
        <el-input
          v-model="keyword"
          class="search-input"
          placeholder="请输入姓名/住院号/申请单号"
          clearable
          @keyup.enter="loadSampleList"
          @clear="loadSampleList"
        />
      </div>

      <div v-if="cardView == 'grid'" v-show="isSamplePanelContentVisible" class="sample-list">
        <el-empty v-if="visibleSampleList.length == 0" description="暂无数据" />
        <template v-else>
          <div
            v-for="item in visibleSampleList"
            :key="item.id"
            class="sample-card"
            :class="{ 'is-active': item.id == selectedSampleId }"
            @click="handleSelectSample(item.id)"
          >
          <div class="card-top">
            <div class="apply-no">申请单号:{{ item.applyNo }}</div>
            <div class="card-tag-group">
              <span v-if="item.isUrgent == 1" class="status-pill danger">紧急</span>
              <span class="status-pill" :class="getStatusClass(item.status, item.statusName)">{{ item.statusName }}</span>
            </div>
          </div>

          <div class="card-patient-row">
            <div class="patient-left">
              <div class="patient-name">{{ item.patientName }}</div>
              <div class="patient-meta">{{ item.genderName }} | {{ getAgeText(item.age) }}</div>
            </div>
            <div class="blood-type">
              <span>{{ getBloodTypeParts(item.aboType, item.rhType).abo }}/</span>
              <span :class="{ 'blood-rhd-danger': getBloodTypeParts(item.aboType, item.rhType).rhd == '阴性' }">
                {{ getBloodTypeParts(item.aboType, item.rhType).rhd }}
              </span>
            </div>
          </div>

          <div class="card-product">{{ item.bloodName }}</div>

          <div class="card-footer">
            <div class="footer-item is-barcode">
              <span class="footer-label">条码号</span>
              <span>{{ item.barCode || '-' }}</span>
            </div>
            <div class="footer-item is-sampler p-0 pl-3">
              <span class="footer-label">采样人</span>
              <span>{{ item.sampleUser|| '-' }}</span>
            </div>
            <div class="footer-item is-time">
              <span class="footer-label">采样时间</span>
              <span>{{ item.sampleTime|| '-' }}</span>
            </div>
          </div>
          </div>
        </template>
      </div>

      <div v-else v-show="isSamplePanelContentVisible" class="sample-list sample-table-wrap">
        <ShowTable
          class="sample-table"
          :columns="sampleTableColumns"
          :data="sampleTableData"
          :pagination-is-show="false"
          :index-type="true"
          :border="false"
          row-key="id"
          :row-style="getSampleTableRowStyle"
          @handleRowClick="handleSampleTableRowClick"
        />
      </div>
    </aside>

    <section class="detail-panel">
      <div v-loading="applyDetailLoading" class="patient-card">
        <div class="patient-card-head">
          <div class="patient-title">{{ applyDetail.bloodName }}</div>
          <div class="patient-head-right">
            <div class="apply-time">拟用血时间:{{ applyDetail.applyTime }}</div>
          </div>
          <el-button type="primary" class="apply-view-button">查看申请</el-button>
        </div>

        <div class="patient-card-line"></div>

        <div class="patient-card-body">
          <div class="patient-base">
            <el-avatar :size="56" class="patient-avatar" :icon="UserFilled" />
            <div class="patient-main-info">
              <div class="patient-name-line">{{ applyDetail.patientName }}</div>
              <div class="patient-demography">
                <span>{{ applyDetail.genderName }}</span>
                <span class="demography-divider"></span>
                <span>{{ getAgeText(applyDetail.age) }}</span>
              </div>
            </div>
          </div>

          <div class="patient-grid">
            <div v-for="(group, groupIndex) in patientInfoGroupList" :key="groupIndex" class="info-group">
              <div v-for="item in group" :key="item.label" class="info-item">
                <span class="info-label">{{ item.label }}：</span>
                <span class="info-value">{{ item.value }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <el-tabs v-model="activeTab" class="detail-tabs" @tab-change="handleTabChange">
        <el-tab-pane v-for="tab in tabList" :key="tab.value" :label="tab.label" :name="tab.value" />
      </el-tabs>

      <component :is="currentTabComponent" class="tab-component" :apply-detail="applyDetail" @sample-updated="loadSampleList" />

      <JzpxBloodBagSection class="flex-1" :apply-detail="applyDetail" @sample-updated="loadSampleList" />
    </section>
  </div>
</template>

<style scoped lang="scss">
.jzpx-page {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
  gap: 12px;
  //padding: 12px;
  background: #fff;
}

.sample-panel {
  display: flex;
  width: 427px;
  min-width: 427px;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border-right: 1px solid #e7e7e7;
  background: #fff;
  overflow: hidden;
  transition:
    width 0.2s ease,
    min-width 0.2s ease,
    padding 0.2s ease;
}

.sample-panel.is-collapsed {
  width: 40px;
  min-width: 40px;
  gap: 0;
  padding: 12px 6px;
}

.sample-panel.is-collapsed .sample-header {
  justify-content: center;
}

.sample-panel.is-collapsed > :not(.sample-header) {
  display: none;
}

.sample-header,
.sample-filter-bar,
.sample-search-bar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.sample-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sample-title {
  color: rgba(0, 0, 0, 0.9);
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.title-icon {
  color: #5b6475;
  font-size: 16px;
}

.title-icon-image {
  width: 16px;
  height: 16px;
  object-fit: contain;
}

.title-icon-button {
  display: flex;
  width: 24px;
  height: 24px;
  align-items: center;
  justify-content: center;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
}

.title-icon-button:hover {
  border-radius: 4px;
  background: #f1f5fe;
}

.view-switch {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 12px;
  background: #f1f5fe;
  box-shadow: inset 0 2px 2px rgba(0, 0, 0, 0.05);
}

.view-button {
  display: flex;
  width: 28px;
  height: 28px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
}

.view-button.is-active {
  background: #fff;
  color: #3562ec;
  box-shadow: 0 2px 8px rgba(53, 98, 236, 0.16);
}

.view-icon {
  display: inline-block;
  width: 16px;
  height: 16px;
  background: #9aa2b1;
  mask-position: center;
  mask-repeat: no-repeat;
  mask-size: contain;
}

.view-button.is-active .view-icon {
  background: #3562ec;
}

.view-icon-grid {
  mask-image: url("./icons/grid.svg");
}

.view-icon-list {
  mask-image: url("./icons/list.svg");
}

.filter-select {
  width: 109px;
  flex-shrink: 0;
}

.date-display {
  min-width: 0;
  flex: 1;
}

.search-input {
  min-width: 0;
  flex: 1;
}

.sample-list {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  overflow: auto;
  padding-right: 2px;
}

.sample-table-wrap {
  overflow: hidden;
  padding-right: 0;
}

.sample-table {
  min-height: 0;
  flex: 1;
}

.sample-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border: 1px solid transparent;
  border-top: 3px solid transparent;
  border-radius: 8px;
  background: #f7f8fa;
  cursor: pointer;
  transition:
    border-color 0.2s ease,
    box-shadow 0.2s ease,
    background 0.2s ease;
}

.sample-card.is-active {
  border-color: #3562ec;
  border-top-color: #3562ec;
  background: linear-gradient(180deg, #cad7ff 0%, #ffffff 100%);
  box-shadow: 0 4px 3px rgba(53, 98, 236, 0.1);
}

.card-top,
.card-patient-row,
.patient-left,
.card-footer,
.patient-card-head,
.patient-card-body,
.patient-base,
.patient-main-info {
  display: flex;
  align-items: center;
}

.card-top,
.patient-card-head {
  justify-content: space-between;
}

.apply-no {
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}

.card-tag-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-pill {
  display: inline-flex;
  height: 24px;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border: 1px solid #c6f3d7;
  border-radius: 999px;
  background: #e3f9e9;
  color: #2ba471;
  font-size: 12px;
  line-height: 20px;
}

.status-pill.success {
  border-color: #c6f3d7;
  background: #e3f9e9;
  color: #67c23a;
}

.status-pill.warning {
  border-color: #ffd9c2;
  background: #fff1e9;
  color: #e37318;
}

.status-pill.info {
  border-color: #c6f3d7;
  background: #e3f9e9;
  color: #2ba471;
}

.status-pill.danger {
  border-color: #ffd8d2;
  background: #fff0ed;
  color: #d54941;
}

.blood-type {
  flex-shrink: 0;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
  line-height: 22px;
}

.card-patient-row {
  justify-content: space-between;
  gap: 12px;
}

.patient-left {
  min-width: 0;
  flex: 1;
  gap: 6px;
}

.patient-name {
  color: rgba(0, 0, 0, 0.9);
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.patient-meta,
.card-product,
.card-footer {
  color: rgba(0, 0, 0, 0.6);
  font-size: 14px;
  line-height: 22px;
}

.card-product {
  color: rgba(0, 0, 0, 0.6);
  font-size: 14px;
}

.card-footer {
  justify-content: space-between;
  gap: 0;
  padding-top: 8px;
  border-top: 1px dashed #dcdcdc;
  color: rgba(0, 0, 0, 0.6);
}

.footer-item {
  position: relative;
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  gap: 0;
  padding-right: 18px;
}

.footer-item:not(:last-child)::after {
  position: absolute;
  top: 2px;
  right: 0;
  width: 1px;
  height: 36px;
  background: #dcdcdc;
  content: "";
}

.footer-item.is-time {
  min-width: 126px;
  flex: 0 0 auto;
  padding-right: 0;
  padding-left: 12px;
}

/* 条码号和采样时间保留最小宽度，内容更长时继续按内容占宽。 */
.footer-item.is-barcode {
  min-width: 90px;
  flex: 0 0 auto;
}

.footer-item.is-sampler {
  flex: 1 1 0;
}

.footer-item.is-sampler span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.footer-item.is-time span:last-child,
.footer-item.is-barcode span:last-child {
  white-space: nowrap;
}

.footer-label {
  color: rgba(0, 0, 0, 0.6);
  font-size: 12px;
  line-height: 20px;
}

.detail-panel {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
  padding: 12px 12px 0 0;
  gap: 8px;
  background: transparent;
}

.patient-card {
  flex-shrink: 0;
  overflow: hidden;
  border: 1px solid #e7e7e7;
  border-radius: 8px;
  background: #f2f3ff;
}

.patient-card-head {
  padding: 8px 12px;
  //border-bottom: 1px solid #c5c5c5;
  background: #f2f3ff;
  gap: 12px;
}

.patient-card-line {
  height: 0.5px;
  margin: 0 12px;
  background: #c5c5c5;
}

.patient-title {
  min-width: 0;
  flex: 1;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  font-weight: 500;
  line-height: 22px;
}

.patient-head-right {
  display: flex;
  min-width: 0;
  flex: 0 1 auto;
  align-items: center;
  justify-content: flex-end;
}

.apply-time {
  flex-shrink: 0;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}

.patient-card-body {
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 12px;
  background: #f2f3ff;
}

.patient-base {
  width: auto;
  min-width: 220px;
  flex-shrink: 0;
  gap: 12px;
}

.patient-avatar {
  flex-shrink: 0;
  background: linear-gradient(180deg, #b5c7ff 0%, #3562ec 100%);
  color: #3562ec;
}

.patient-main-info {
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 4px;
}

.patient-name-line {
  color: rgba(0, 0, 0, 0.9);
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.patient-demography {
  display: flex;
  align-items: center;
  gap: 8px;
  color: rgba(0, 0, 0, 0.8);
  font-size: 14px;
  line-height: 22px;
}

.demography-divider {
  width: 1px;
  height: 12px;
  background: #c8cdd8;
}

.patient-grid {
  display: grid;
  min-width: 0;
  flex: 1;
  grid-template-columns: repeat(5, minmax(102px, 1fr));
  gap: 12px 28px;
  align-items: flex-end;
}

.info-group {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}

.info-item {
  display: flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
  white-space: nowrap;
}

.info-label {
  flex-shrink: 0;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}

.info-value {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.blood-rhd-danger {
  color: #d54941;
}

.detail-tabs {
  flex-shrink: 0;
  padding: 0;
  border-bottom: 1px solid #dcdcdc;
  background: #fff;
}

.tab-component {
  min-height: 0;
  flex: 1;
}

.sample-panel :deep(.el-input__wrapper),
.sample-panel :deep(.el-select__wrapper) {
  min-height: 32px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #dcdcdc inset;
}

.sample-panel :deep(.el-date-editor.el-input__wrapper) {
  width: 100%;
  padding: 0 14px;
}

.detail-panel :deep(.el-button) {
  margin-left: 0;
}

.detail-panel :deep(.el-button),
.sample-panel :deep(.el-button) {
  height: 32px;
  padding: 8px 15px;
  border-radius: 4px;
  font-size: 14px;
}

.apply-view-button {
  min-width: 88px;
}

@media (max-width: 1500px) {
  .patient-card-head {
    flex-wrap: wrap;
  }

  .patient-title {
    flex-basis: 100%;
  }

  .patient-head-right {
    flex: 1 1 260px;
    justify-content: flex-start;
  }

  .patient-card-body {
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .patient-grid {
    width: 100%;
    grid-template-columns: repeat(3, minmax(160px, 1fr));
  }

  .info-group {
    min-width: 0;
  }
}

@media (max-width: 1200px) {
  .patient-base {
    width: 100%;
  }

  .patient-grid {
    grid-template-columns: repeat(2, minmax(180px, 1fr));
    gap: 10px 18px;
  }
}

@media (max-width: 900px) {
  .patient-head-right,
  .apply-view-button {
    width: 100%;
  }

  .apply-view-button {
    min-width: 0;
  }

  .info-group {
    min-width: 0;
  }

  .patient-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}

.sample-panel :deep(.el-input__inner),
.sample-panel :deep(.el-select__selected-item),
.detail-panel :deep(.el-input__inner),
.detail-panel :deep(.el-select__selected-item) {
  font-size: 13px;
}

.sample-panel :deep(.el-range-input),
.sample-panel :deep(.el-range-separator) {
  font-size: 14px;
  color: rgba(0, 0, 0, 0.9);
}

.sample-panel :deep(.jzpx-week-filter-popper .el-select-dropdown__item) {
  font-size: 13px;
}

// 状态筛选下拉最大高度。
:global(.jzpx-status-filter-popper .el-select-dropdown__wrap) {
  max-height: 350px;
}

.detail-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.detail-tabs :deep(.el-tabs__nav-wrap::after) {
  display: none;
}

.detail-tabs :deep(.el-tabs__item) {
  height: 44px;
  padding: 0 16px 0 0;
  color: rgba(0, 0, 0, 0.6);
  font-size: 14px;
  font-weight: 600;
}

.detail-tabs :deep(.el-tabs__item.is-active) {
  color: #3562ec;
}

.detail-tabs :deep(.el-tabs__active-bar) {
  height: 2px;
  background: #3562ec;
}

.detail-tabs :deep(.el-tabs__nav-scroll) {
  padding-left: 0;
}
</style>
