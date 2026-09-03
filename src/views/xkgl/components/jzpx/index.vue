<script setup>
import { computed, ref } from "vue";
import { UserFilled } from "@element-plus/icons-vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import JzpxChargeTab from "./components/JzpxChargeTab.vue";
import JzpxBloodBagSection from "./components/JzpxBloodBagSection.vue";
import JzpxCheckTab from "./components/JzpxCheckTab.vue";
import JzpxIssueTab from "./components/JzpxIssueTab.vue";
import JzpxReviewAboTab from "./components/JzpxReviewAboTab.vue";
import gridIcon from "./icons/grid.svg";
import listIcon from "./icons/list.svg";

const activeTab = ref("abo");
const cardView = ref("grid");
const weekFilter = ref("近一周");
const statusFilter = ref("全部");
const keyword = ref("");
const dateRange = ref(["2025-09-09", "2025-09-16"]);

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

const sampleList = ref([
  {
    id: 1,
    applyNo: "1111111111111",
    urgent: true,
    bloodType: "O型/阳性",
    patientName: "迪丽热巴·迪力木拉提",
    gender: "女",
    age: "30岁",
    productName: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
    codeNo: "1111111111111",
    collectUser: "张亮",
    collectTime: "2026.12.12 12:00:00",
    status: "待配血",
    statusType: "warning",
    patientInfo: {
      title: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
      applyTime: "2026-12-12 12:00:00",
      applyType: "备血",
      applyDoctor: "张医生",
      transfusionPurpose: "术前备血",
      diagnosis: "消化道出血",
      applyCreatedTime: "2026-12-12 10:30:00",
      patientName: "迪丽热巴·迪力木拉提",
      gender: "女",
      age: "30岁",
      bloodType: "O型/阳性",
      antibody: "阴",
      department: "重症医学科",
      ward: "肠胃外科一病区",
      hospitalNo: "IH20250722000001",
      applyNo: "IH20250722000001",
      codeNo: "1111111111",
      bedNo: "12",
      collectUser: "张萌",
      collectTime: "2026.12.12 12:00:00"
    }
  },
  {
    id: 2,
    applyNo: "1111111111111",
    urgent: false,
    bloodType: "O型/阴性",
    patientName: "迪丽热巴·迪力木拉提",
    gender: "女",
    age: "30岁",
    productName: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
    codeNo: "1111111111111",
    collectUser: "张亮",
    collectTime: "2026.12.12 12:00:00",
    status: "已审核",
    statusType: "success",
    patientInfo: {
      title: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
      applyTime: "2026-12-12 13:30:00",
      applyType: "备血",
      applyDoctor: "张医生",
      transfusionPurpose: "术前备血",
      diagnosis: "消化道出血",
      applyCreatedTime: "2026-12-12 11:00:00",
      patientName: "迪丽热巴·迪力木拉提",
      gender: "女",
      age: "30岁",
      bloodType: "O型/阴性",
      antibody: "阴",
      department: "重症医学科",
      ward: "肠胃外科一病区",
      hospitalNo: "IH20250722000002",
      applyNo: "IH20250722000002",
      codeNo: "1111111112",
      bedNo: "12",
      collectUser: "张萌",
      collectTime: "2026.12.12 13:30:00"
    }
  },
  {
    id: 3,
    applyNo: "1111111111111",
    urgent: false,
    bloodType: "O型/阴性",
    patientName: "迪丽热巴·迪力木拉提",
    gender: "女",
    age: "30岁",
    productName: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
    codeNo: "1111111111111",
    collectUser: "张亮",
    collectTime: "2026.12.12 12:00:00",
    status: "已配血",
    statusType: "success",
    patientInfo: {
      title: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
      applyTime: "2026-12-12 09:20:00",
      applyType: "备血",
      applyDoctor: "张医生",
      transfusionPurpose: "术前备血",
      diagnosis: "消化道出血",
      applyCreatedTime: "2026-12-12 08:40:00",
      patientName: "迪丽热巴·迪力木拉提",
      gender: "女",
      age: "30岁",
      bloodType: "O型/阴性",
      antibody: "阴",
      department: "重症医学科",
      ward: "肠胃外科一病区",
      hospitalNo: "IH20250722000003",
      applyNo: "IH20250722000003",
      codeNo: "1111111113",
      bedNo: "12",
      collectUser: "张萌",
      collectTime: "2026.12.12 09:20:00"
    }
  },
  {
    id: 4,
    applyNo: "1111111111111",
    urgent: false,
    bloodType: "O型/阴性",
    patientName: "迪丽热巴·迪力木拉提",
    gender: "女",
    age: "30岁",
    productName: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
    codeNo: "1111111111111",
    collectUser: "张亮",
    collectTime: "2026.12.12 12:00:00",
    status: "已出库",
    statusType: "success",
    patientInfo: {
      title: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
      applyTime: "2026-12-12 08:10:00",
      applyType: "备血",
      applyDoctor: "张医生",
      transfusionPurpose: "术前备血",
      diagnosis: "消化道出血",
      applyCreatedTime: "2026-12-12 07:40:00",
      patientName: "迪丽热巴·迪力木拉提",
      gender: "女",
      age: "30岁",
      bloodType: "O型/阴性",
      antibody: "阴",
      department: "重症医学科",
      ward: "肠胃外科一病区",
      hospitalNo: "IH20250722000004",
      applyNo: "IH20250722000004",
      codeNo: "1111111114",
      bedNo: "12",
      collectUser: "张萌",
      collectTime: "2026.12.12 08:10:00"
    }
  },
  {
    id: 5,
    applyNo: "1111111111111",
    urgent: false,
    bloodType: "O型/阴性",
    patientName: "迪丽热巴·迪力木拉提",
    gender: "女",
    age: "30岁",
    productName: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
    codeNo: "1111111111111",
    collectUser: "张亮",
    collectTime: "2026.12.12 12:00:00",
    status: "撤销发血",
    statusType: "danger",
    patientInfo: {
      title: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
      applyTime: "2026-12-12 12:00:00",
      applyType: "备血",
      applyDoctor: "张医生",
      transfusionPurpose: "术前备血",
      diagnosis: "消化道出血",
      applyCreatedTime: "2026-12-12 08:40:00",
      patientName: "迪丽热巴·迪力木拉提",
      gender: "女",
      age: "30岁",
      bloodType: "O型/阴性",
      antibody: "阴",
      department: "重症医学科",
      ward: "肠胃外科一病区",
      hospitalNo: "IH20250722000005",
      applyNo: "IH20250722000005",
      codeNo: "1111111111111",
      bedNo: "12",
      collectUser: "张萌",
      collectTime: "2026.12.12 12:00:00"
    }
  }
]);

const selectedSampleId = ref(sampleList.value[0]?.id || "");

// 当前选中样本驱动右侧头部详情展示。
const currentSample = computed(() => sampleList.value.find((item) => item.id == selectedSampleId.value) || sampleList.value[0]);

// 按筛选条件本地过滤左侧样本卡片。
const visibleSampleList = computed(() => {
  const searchValue = keyword.value.trim();
  return sampleList.value.filter((item) => {
    if (statusFilter.value != "全部" && item.status != statusFilter.value) return false;
    if (!searchValue) return true;
    return item.patientName.includes(searchValue) || item.applyNo.includes(searchValue) || item.patientInfo.hospitalNo.includes(searchValue);
  });
});

// 拆分血型字段，生成 ABO 和 RhD 两列展示值。
const getBloodTypeParts = (bloodType) => {
  const [abo = "", rhd = ""] = (bloodType || "").split("/");
  return { abo, rhd };
};

// 头部患者卡分组字段，按设计稿的六列信息组织展示。
const patientInfoGroupList = computed(() => {
  const patientInfo = currentSample.value?.patientInfo || {};
  return [
    [
      { label: "血型", value: patientInfo.bloodType },
      { label: "抗筛", value: patientInfo.antibody }
    ],
    [
      { label: "科室", value: patientInfo.department },
      { label: "病区", value: patientInfo.ward }
    ],
    [
      { label: "住院号", value: patientInfo.hospitalNo },
      { label: "申请单号", value: patientInfo.applyNo }
    ],
    [
      { label: "条码号", value: patientInfo.codeNo },
      { label: "床号", value: patientInfo.bedNo }
    ],
    [
      { label: "采样人", value: patientInfo.collectUser },
      { label: "采样时间", value: patientInfo.collectTime }
    ]
  ];
});

// 右侧患者头卡血型拆分展示，阴性使用红色强调。
const currentPatientBloodType = computed(() => getBloodTypeParts(currentSample.value?.patientInfo?.bloodType));

// 列表视图表格数据单独映射，避免影响左侧卡片展示结构。
const sampleTableData = computed(() =>
  visibleSampleList.value.map((item, index) => {
    const patientInfo = item.patientInfo || {};
    const bloodTypeInfo = getBloodTypeParts(patientInfo.bloodType || item.bloodType);

    return {
      ...item,
      serialNo: index + 1,
      status: item.status,
      patientName: item.patientName,
      gender: item.gender,
      age: item.age,
      applyType: patientInfo.applyType,
      productName: item.productName,
      abo: bloodTypeInfo.abo,
      rhd: bloodTypeInfo.rhd,
      antibody: patientInfo.antibody,
      applyTime: patientInfo.applyTime,
      applyDoctor: patientInfo.applyDoctor,
      applyDepartment: patientInfo.department,
      codeNo: patientInfo.codeNo || item.codeNo,
      collectUser: patientInfo.collectUser || item.collectUser,
      collectTime: patientInfo.collectTime || item.collectTime,
      hospitalNo: patientInfo.hospitalNo,
      ward: patientInfo.ward,
      bedNo: patientInfo.bedNo,
      applyNo: patientInfo.applyNo || item.applyNo,
      transfusionPurpose: patientInfo.transfusionPurpose,
      diagnosis: patientInfo.diagnosis,
      applyCreatedTime: patientInfo.applyCreatedTime
    };
  })
);

// 列表视图直接复用左侧样本数据，统一映射为表格列。
const sampleTableColumns = ref([
  { prop: "serialNo", label: "序号", minWidth: 60, fixed: "left" },
  { prop: "status", label: "状态", minWidth: 90, fixed: "left" },
  { prop: "patientName", label: "姓名", minWidth: 160, fixed: "left" },
  { prop: "gender", label: "性别", minWidth: 70 },
  { prop: "age", label: "年龄", minWidth: 90 },
  { prop: "applyType", label: "申请类型", minWidth: 100 },
  { prop: "productName", label: "血液品种", minWidth: 260 },
  { prop: "abo", label: "ABO", minWidth: 80 },
  { prop: "rhd", label: "RhD", minWidth: 80 },
  { prop: "antibody", label: "抗筛", minWidth: 80 },
  { prop: "applyTime", label: "拟用血时间", minWidth: 170 },
  { prop: "applyDoctor", label: "申请医生", minWidth: 100 },
  { prop: "applyDepartment", label: "申请科室", minWidth: 140 },
  { prop: "codeNo", label: "条码号", minWidth: 120 },
  { prop: "collectUser", label: "采样人", minWidth: 90 },
  { prop: "collectTime", label: "采样时间", minWidth: 170 },
  { prop: "hospitalNo", label: "住院号", minWidth: 150 },
  { prop: "ward", label: "病区", minWidth: 150 },
  { prop: "bedNo", label: "床号", minWidth: 80 },
  { prop: "applyNo", label: "申请单号", minWidth: 180 },
  { prop: "transfusionPurpose", label: "输血目的", minWidth: 120 },
  { prop: "diagnosis", label: "临床诊断", minWidth: 160 },
  { prop: "applyCreatedTime", label: "申请时间", minWidth: 170 }
]);

// 当前页签统一通过 component 动态组件渲染。
const currentTabComponent = computed(() => tabList.find((item) => item.value == activeTab.value)?.component || JzpxReviewAboTab);

// 切换左侧卡片，右侧头卡同步切换 mock 数据。
const handleSelectSample = (id) => {
  selectedSampleId.value = id;
};

// 表格视图点击行时，沿用当前样本切换逻辑驱动右侧详情。
const handleSampleTableRowClick = (row) => {
  handleSelectSample(row.id);
};

// 页签仅切换当前激活项，本轮不做接口行为。
const handleTabChange = (name) => {
  activeTab.value = name;
};

// 按状态文案统一返回标签颜色，保证卡片状态和设计稿一致。
const getStatusClass = (status) => {
  if (["待配血", "配好暂出库", "配好强制发血"].includes(status)) return "warning";
  if (["取消审核", "撤销配血", "撤销出库", "撤销发血"].includes(status)) return "danger";
  return "success";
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
    <aside class="sample-panel">
      <div class="sample-header">
        <div class="sample-title-row">
          <div class="sample-title">配血样本列表</div>
          <img class="title-icon-image" :src="listIcon" alt="" />
        </div>
        <div class="view-switch">
          <button class="view-button" :class="{ 'is-active': cardView == 'grid' }" @click="cardView = 'grid'">
            <img class="view-icon" :src="gridIcon" alt="" />
          </button>
          <button class="view-button" :class="{ 'is-active': cardView == 'list' }" @click="cardView = 'list'">
            <img class="view-icon" :src="listIcon" alt="" />
          </button>
        </div>
      </div>

      <div class="sample-filter-bar">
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

      <div class="sample-search-bar">
        <el-select v-model="statusFilter" class="filter-select">
          <el-option label="全部" value="全部" />
          <el-option label="待配血" value="待配血" />
          <el-option label="已审核" value="已审核" />
          <el-option label="已出库" value="已出库" />
          <el-option label="已发血" value="已发血" />
        </el-select>
        <el-input v-model="keyword" class="search-input" placeholder="请输入姓名/住院号/申请单号" clearable />
      </div>

      <div v-if="cardView == 'grid'" class="sample-list">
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
              <span v-if="item.urgent" class="status-pill danger">紧急</span>
              <span class="status-pill" :class="getStatusClass(item.status)">{{ item.status }}</span>
            </div>
          </div>

          <div class="card-patient-row">
            <div class="patient-left">
              <div class="patient-name">{{ item.patientName }}</div>
              <div class="patient-meta">{{ item.gender }} | {{ item.age }}</div>
            </div>
            <div class="blood-type">
              <span>{{ getBloodTypeParts(item.bloodType).abo }}/</span>
              <span :class="{ 'blood-rhd-danger': getBloodTypeParts(item.bloodType).rhd == '阴性' }">
                {{ getBloodTypeParts(item.bloodType).rhd }}
              </span>
            </div>
          </div>

          <div class="card-product">{{ item.productName }}</div>

          <div class="card-footer">
            <div class="footer-item">
              <span class="footer-label">条码号</span>
              <span>{{ item.codeNo }}</span>
            </div>
            <div class="footer-item p-0 pl-3">
              <span class="footer-label">采样人</span>
              <span>{{ item.collectUser }}</span>
            </div>
            <div class="footer-item is-time">
              <span class="footer-label">采样时间</span>
              <span>{{ item.collectTime }}</span>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="sample-list sample-table-wrap">
        <ShowTable
          class="sample-table"
          :columns="sampleTableColumns"
          :data="sampleTableData"
          :pagination-is-show="false"
          :index-type="false"
          :border="false"
          row-key="id"
          :row-style="getSampleTableRowStyle"
          @handleRowClick="handleSampleTableRowClick"
        />
      </div>
    </aside>

    <section class="detail-panel">
      <div class="patient-card">
        <div class="patient-card-head">
          <div class="patient-title">{{ currentSample.patientInfo.title }}</div>
          <div class="patient-head-right">
            <div class="apply-time">拟用血时间:{{ currentSample.patientInfo.applyTime }}</div>
          </div>
          <el-button type="primary" class="apply-view-button">查看申请</el-button>
        </div>

        <div class="patient-card-line"></div>

        <div class="patient-card-body">
          <div class="patient-base">
            <el-avatar :size="56" class="patient-avatar" :icon="UserFilled" />
            <div class="patient-main-info">
              <div class="patient-name-line">{{ currentSample.patientInfo.patientName }}</div>
              <div class="patient-demography">
                <span>{{ currentSample.patientInfo.gender }}</span>
                <span class="demography-divider"></span>
                <span>{{ currentSample.patientInfo.age }}</span>
              </div>
            </div>
          </div>

          <div class="patient-grid">
            <div v-for="(group, groupIndex) in patientInfoGroupList" :key="groupIndex" class="info-group">
              <div v-for="item in group" :key="item.label" class="info-item">
                <span class="info-label">{{ item.label }}：</span>
                <template v-if="item.label == '血型'">
                  <span>{{ currentPatientBloodType.abo }}/</span>
                  <span>{{ currentPatientBloodType.rhd }}</span>
                </template>
                <template v-else>
                  <span class="info-value">{{ item.value }}</span>
                </template>
              </div>
            </div>
          </div>
        </div>
      </div>

      <el-tabs v-model="activeTab" class="detail-tabs" @tab-change="handleTabChange">
        <el-tab-pane v-for="tab in tabList" :key="tab.value" :label="tab.label" :name="tab.value" />
      </el-tabs>

      <component :is="currentTabComponent" class="tab-component" />

      <JzpxBloodBagSection class="flex-1" />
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
  width: 387px;
  min-width: 387px;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border-right: 1px solid #e7e7e7;
  background: #fff;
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
  width: 16px;
  height: 16px;
  object-fit: contain;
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
  flex: 1.55;
  padding-right: 0;
  padding-left: 12px;
}

.footer-item span:last-child {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.footer-item.is-time span:last-child {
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
