<script setup>
import { computed, ref } from "vue";
import { Calendar, Grid, List, Search, UserFilled } from "@element-plus/icons-vue";

const activeTab = ref("abo");
const cardView = ref("grid");
const weekFilter = ref("近一周");
const statusFilter = ref("全部");
const keyword = ref("");
const receiveCode = ref("");
const stockKeyword = ref("");

const tabList = ref([
  { label: "复检结果(ABO)", value: "abo" },
  { label: "检验结果", value: "check" },
  { label: "发血记录", value: "issue" },
  { label: "计费明细", value: "charge" }
]);

const resultOptions = ref(["A型", "B型", "AB型", "O型", "阳性", "阴性", "无凝集无溶血", "匹配"]);
const crossMethodOptions = ref(["盐水法+特殊介质", "盐水介质法"]);

const sampleList = ref([
  {
    id: 1,
    applyNo: "111111111111111111",
    urgent: true,
    bloodType: "O型/阳性",
    patientName: "迪丽热巴·迪力木拉提",
    gender: "女",
    age: "30岁",
    productName: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
    codeNo: "11111111",
    collectUser: "张亮",
    collectTime: "2026.12.12 12:00:00",
    status: "待配血",
    statusType: "warning",
    patientInfo: {
      title: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
      applyTime: "2026-12-12 12:00:00",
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
    applyNo: "111111111111111112",
    urgent: false,
    bloodType: "O型/阴性",
    patientName: "迪丽热巴·迪力木拉提",
    gender: "女",
    age: "30岁",
    productName: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
    codeNo: "11111112",
    collectUser: "张亮",
    collectTime: "2026.12.12 12:00:00",
    status: "已审核",
    statusType: "success",
    patientInfo: {
      title: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
      applyTime: "2026-12-12 13:30:00",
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
    applyNo: "111111111111111113",
    urgent: false,
    bloodType: "A型/阳性",
    patientName: "迪丽热巴·迪力木拉提",
    gender: "女",
    age: "30岁",
    productName: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
    codeNo: "11111113",
    collectUser: "张亮",
    collectTime: "2026.12.12 12:00:00",
    status: "已出库",
    statusType: "info",
    patientInfo: {
      title: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
      applyTime: "2026-12-12 09:20:00",
      patientName: "迪丽热巴·迪力木拉提",
      gender: "女",
      age: "30岁",
      bloodType: "A型/阳性",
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
    applyNo: "111111111111111114",
    urgent: false,
    bloodType: "AB型/阳性",
    patientName: "迪丽热巴·迪力木拉提",
    gender: "女",
    age: "30岁",
    productName: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
    codeNo: "11111114",
    collectUser: "张亮",
    collectTime: "2026.12.12 12:00:00",
    status: "已发血",
    statusType: "success",
    patientInfo: {
      title: "去白细胞悬浮红细胞 2U; 病毒灭活冰冻血浆 400ML",
      applyTime: "2026-12-12 08:10:00",
      patientName: "迪丽热巴·迪力木拉提",
      gender: "女",
      age: "30岁",
      bloodType: "AB型/阳性",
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
  }
]);

const selectedSampleId = ref(sampleList.value[0]?.id || "");

const reviewRows = ref([
  { id: 1, itemName: "ABO血型鉴定", shortName: "ABO", result: "A型", resultTime: "", remark: "" },
  { id: 2, itemName: "RhD血型鉴定", shortName: "RhD", result: "阳性", resultTime: "", remark: "" },
  { id: 3, itemName: "抗红细胞抗体筛查", shortName: "", result: "阴性", resultTime: "", remark: "" }
]);

const bloodBagRows = ref([
  {
    id: 1,
    status: "已审核",
    outboundStatus: "已出库",
    bloodBagNo: "0291126012606",
    abo: "AB型",
    rhd: "阳性",
    productName: "去白细胞悬浮红细胞",
    volume: "2U",
    price: "180.00",
    crossMethod: "盐水法+特殊介质",
    majorResult: "无凝集无溶血",
    minorResult: "无凝集无溶血",
    crossResult: "匹配",
    remark: ""
  },
  {
    id: 2,
    status: "取消审核",
    outboundStatus: "已出库、已发血",
    bloodBagNo: "0291126012607",
    abo: "AB型",
    rhd: "阳性",
    productName: "病毒灭活冰冻血浆",
    volume: "400ML",
    price: "180.00",
    crossMethod: "盐水介质法",
    majorResult: "无凝集无溶血",
    minorResult: "无凝集无溶血",
    crossResult: "匹配",
    remark: ""
  }
]);

// 当前选中样本驱动右侧全部静态详情展示。
const currentSample = computed(() => sampleList.value.find((item) => item.id == selectedSampleId.value) || sampleList.value[0]);

// 当前状态筛选左侧卡片，静态页仅保留本地筛选行为。
const visibleSampleList = computed(() => {
  const searchValue = keyword.value.trim();
  return sampleList.value.filter((item) => {
    if (statusFilter.value != "全部" && item.status != statusFilter.value) return false;
    if (!searchValue) return true;
    return item.patientName.includes(searchValue) || item.applyNo.includes(searchValue) || item.patientInfo.hospitalNo.includes(searchValue);
  });
});

// 切换左侧卡片，右侧同步展示对应 mock 数据。
const handleSelectSample = (id) => {
  selectedSampleId.value = id;
};

// 页签仅切换本地状态，非首个页签展示占位区。
const handleTabChange = (name) => {
  activeTab.value = name;
};

// 统一渲染左侧状态标签颜色。
const getStatusTagType = (type) => {
  if (type == "success") return "success";
  if (type == "warning") return "warning";
  return "info";
};
</script>

<template>
  <div class="jzpx-page">
    <aside class="sample-panel">
      <div class="sample-header">
        <div class="sample-title-row">
          <div class="sample-title">配血样本列表</div>
          <el-icon class="title-icon"><List /></el-icon>
        </div>
        <div class="view-switch">
          <button class="view-button" :class="{ 'is-active': cardView == 'grid' }" @click="cardView = 'grid'">
            <el-icon><Grid /></el-icon>
          </button>
          <button class="view-button" :class="{ 'is-active': cardView == 'list' }" @click="cardView = 'list'">
            <el-icon><List /></el-icon>
          </button>
        </div>
      </div>

      <div class="sample-filter-bar">
        <el-select v-model="weekFilter" class="filter-select">
          <el-option label="近一周" value="近一周" />
          <el-option label="近一月" value="近一月" />
        </el-select>
        <div class="date-display">
          <span>2025/09/09 - 2025/09/16</span>
          <el-icon><Calendar /></el-icon>
        </div>
      </div>

      <div class="sample-search-bar">
        <el-select v-model="statusFilter" class="filter-select">
          <el-option label="全部" value="全部" />
          <el-option label="待配血" value="待配血" />
          <el-option label="已审核" value="已审核" />
          <el-option label="已出库" value="已出库" />
          <el-option label="已发血" value="已发血" />
        </el-select>
        <el-input v-model="keyword" class="search-input" placeholder="请输入姓名/住院号/申请单号" :suffix-icon="Search" clearable />
      </div>

      <div class="sample-list">
        <div
          v-for="item in visibleSampleList"
          :key="item.id"
          class="sample-card"
          :class="{ 'is-active': item.id == selectedSampleId }"
          @click="handleSelectSample(item.id)"
        >
          <div class="card-top">
            <div class="apply-no">
              <span>申请单号:{{ item.applyNo }}</span>
              <span v-if="item.urgent" class="urgent-text">紧急</span>
            </div>
            <div class="blood-type">{{ item.bloodType }}</div>
          </div>

          <div class="card-patient-row">
            <div class="patient-name">{{ item.patientName }}</div>
            <div class="patient-meta">{{ item.gender }} | {{ item.age }}</div>
            <el-tag :type="getStatusTagType(item.statusType)" effect="light" round>{{ item.status }}</el-tag>
          </div>

          <div class="card-product">{{ item.productName }}</div>

          <div class="card-footer">
            <span>条码号:{{ item.codeNo }}</span>
            <span>采样人:{{ item.collectUser }}</span>
            <span>采样时间:{{ item.collectTime }}</span>
          </div>
        </div>
      </div>
    </aside>

    <section class="detail-panel">
      <div class="patient-card">
        <div class="patient-card-head">
          <div class="patient-title">{{ currentSample.patientInfo.title }}</div>
          <div class="apply-time">拟用血时间:{{ currentSample.patientInfo.applyTime }}</div>
          <el-button type="primary">查看申请</el-button>
        </div>

        <div class="patient-card-body">
          <div class="patient-base">
            <el-avatar :size="64" class="patient-avatar" :icon="UserFilled" />
            <div class="patient-main-info">
              <div class="patient-name-line">{{ currentSample.patientInfo.patientName }}</div>
              <div class="patient-demography">{{ currentSample.patientInfo.gender }} | {{ currentSample.patientInfo.age }}</div>
            </div>
          </div>

          <div class="patient-grid">
            <div class="info-item"><span class="info-label">血型:</span><span>{{ currentSample.patientInfo.bloodType }}</span></div>
            <div class="info-item"><span class="info-label">抗筛:</span><span>{{ currentSample.patientInfo.antibody }}</span></div>
            <div class="info-item"><span class="info-label">科室:</span><span>{{ currentSample.patientInfo.department }}</span></div>
            <div class="info-item"><span class="info-label">病区:</span><span>{{ currentSample.patientInfo.ward }}</span></div>
            <div class="info-item"><span class="info-label">住院号:</span><span>{{ currentSample.patientInfo.hospitalNo }}</span></div>
            <div class="info-item"><span class="info-label">申请单号:</span><span>{{ currentSample.patientInfo.applyNo }}</span></div>
            <div class="info-item"><span class="info-label">条码号:</span><span>{{ currentSample.patientInfo.codeNo }}</span></div>
            <div class="info-item"><span class="info-label">床号:</span><span>{{ currentSample.patientInfo.bedNo }}</span></div>
            <div class="info-item"><span class="info-label">采样人:</span><span>{{ currentSample.patientInfo.collectUser }}</span></div>
            <div class="info-item"><span class="info-label">采样时间:</span><span>{{ currentSample.patientInfo.collectTime }}</span></div>
          </div>
        </div>
      </div>

      <el-tabs v-model="activeTab" class="detail-tabs" @tab-change="handleTabChange">
        <el-tab-pane v-for="tab in tabList" :key="tab.value" :label="tab.label" :name="tab.value" />
      </el-tabs>

      <div v-if="activeTab == 'abo'" class="detail-content">
        <section class="review-section">
          <div class="section-toolbar">
            <div class="toolbar-actions flex gap-2">
              <el-button type="primary">编辑</el-button>
              <el-button type="primary">保存</el-button>
            </div>
            <div class="toolbar-right">
              <span class="warning-text">当前患者输血申请单未关联样本,请先接收样本</span>
              <el-input v-model="receiveCode" class="toolbar-input" placeholder="请输入/扫描条码号" clearable />
              <el-button type="primary">样本接收</el-button>
              <el-button class="reject-button">拒收</el-button>
            </div>
          </div>

          <div class="table-wrapper">
            <el-table :data="reviewRows" border height="100%">
              <el-table-column type="index" label="序号" width="84" align="center" />
              <el-table-column prop="itemName" label="项目名称" min-width="260" />
              <el-table-column prop="shortName" label="简称" min-width="100" />
              <el-table-column label="结果" min-width="220">
                <template #default="{ row }">
                  <el-select v-model="row.result" placeholder="请选择">
                    <el-option v-for="item in resultOptions" :key="item" :label="item" :value="item" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column prop="resultTime" label="结果时间" min-width="180" />
              <el-table-column label="备注" min-width="180">
                <template #default="{ row }">
                  <el-input v-model="row.remark" placeholder="" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </section>

        <section class="bag-section">
          <div class="section-toolbar lower-toolbar">
            <div class="toolbar-actions flex gap-2">
              <el-button circle>
                <el-icon><Search /></el-icon>
              </el-button>
              <el-button class="delete-button">删</el-button>
              <el-button type="primary">保存</el-button>
              <el-button type="primary">确认配血</el-button>
              <el-button type="primary">审核</el-button>
              <el-button class="success-button">出库</el-button>
              <el-button class="success-button">出库并发血</el-button>
              <el-button class="more-button">更多</el-button>
              <el-button>发血单打印</el-button>
              <el-button>条码打印</el-button>
            </div>
            <div class="toolbar-right">
              <el-input v-model="stockKeyword" class="toolbar-input stock-input" placeholder="请输入或扫描血袋号" clearable :suffix-icon="Search" />
              <el-button type="primary">库存</el-button>
            </div>
          </div>

          <div class="table-wrapper">
            <el-table :data="bloodBagRows" border height="100%">
              <el-table-column type="selection" width="52" align="center" />
              <el-table-column type="index" label="序号" width="64" align="center" />
              <el-table-column prop="status" label="审核状态" min-width="110" />
              <el-table-column prop="outboundStatus" label="出库状态" min-width="150" />
              <el-table-column prop="bloodBagNo" label="血袋号" min-width="160" />
              <el-table-column prop="abo" label="ABO" width="92" align="center" />
              <el-table-column prop="rhd" label="RhD" width="92" align="center" />
              <el-table-column prop="productName" label="血液品种" min-width="180" />
              <el-table-column prop="volume" label="血量" width="92" align="center" />
              <el-table-column prop="price" label="价格" width="96" align="center" />
              <el-table-column label="交叉方法" min-width="180">
                <template #default="{ row }">
                  <el-select v-model="row.crossMethod" placeholder="请选择">
                    <el-option v-for="item in crossMethodOptions" :key="item" :label="item" :value="item" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="主侧结果" min-width="170">
                <template #default="{ row }">
                  <el-select v-model="row.majorResult" placeholder="请选择">
                    <el-option v-for="item in resultOptions" :key="item" :label="item" :value="item" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="次侧结果" min-width="170">
                <template #default="{ row }">
                  <el-select v-model="row.minorResult" placeholder="请选择">
                    <el-option v-for="item in resultOptions" :key="item" :label="item" :value="item" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="配血结果" min-width="150">
                <template #default="{ row }">
                  <el-select v-model="row.crossResult" placeholder="请选择">
                    <el-option v-for="item in resultOptions" :key="item" :label="item" :value="item" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="备注" min-width="160">
                <template #default="{ row }">
                  <el-input v-model="row.remark" placeholder="" />
                </template>
              </el-table-column>
            </el-table>
          </div>
        </section>
      </div>

      <div v-else class="empty-tab">
        <el-empty description="该页签静态内容暂未实现" />
      </div>
    </section>
  </div>
</template>

<style scoped lang="scss">
.jzpx-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 1480px;
  overflow: hidden;
  background: #f4f6fa;
}

.sample-panel {
  display: flex;
  width: 560px;
  min-width: 560px;
  flex-direction: column;
  gap: 12px;
  padding: 16px 12px 16px 16px;
  border-right: 1px solid #e5e7eb;
  background: #fff;
}

.sample-header,
.sample-filter-bar,
.sample-search-bar,
.section-toolbar {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.sample-title-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sample-title {
  color: #1f2a37;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
}

.title-icon {
  color: #5b6475;
  font-size: 16px;
}

.view-switch {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 4px;
  border-radius: 8px;
  background: #f4f6fa;
}

.view-button {
  display: flex;
  width: 34px;
  height: 34px;
  align-items: center;
  justify-content: center;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: #6b7280;
  cursor: pointer;
}

.view-button.is-active {
  background: #fff;
  color: #3562ec;
  box-shadow: 0 1px 4px rgba(30, 55, 90, 0.12);
}

.filter-select {
  width: 144px;
  flex-shrink: 0;
}

.date-display {
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  padding: 0 14px;
  border: 1px solid #d9dce3;
  border-radius: 6px;
  background: #fff;
  color: #1f2a37;
  font-size: 14px;
  line-height: 38px;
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
  padding-right: 4px;
}

.sample-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 16px;
  border: 1px solid #e5e9f0;
  border-radius: 12px;
  background: #f8fafc;
  cursor: pointer;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background 0.2s ease;
}

.sample-card.is-active {
  border-color: #b8cbff;
  background: #eef4ff;
  box-shadow: 0 4px 12px rgba(53, 98, 236, 0.08);
}

.card-top,
.card-patient-row,
.card-footer,
.patient-card-head,
.patient-card-body,
.patient-base,
.patient-main-info,
.toolbar-right {
  display: flex;
  align-items: center;
}

.card-top,
.patient-card-head {
  justify-content: space-between;
}

.apply-no {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #1f2a37;
  font-size: 16px;
  line-height: 24px;
}

.urgent-text {
  color: #ef4444;
}

.blood-type {
  flex-shrink: 0;
  color: #1f2a37;
  font-size: 16px;
  line-height: 24px;
}

.card-patient-row {
  gap: 10px;
}

.patient-name {
  color: #1f2a37;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
}

.patient-meta,
.card-product,
.card-footer {
  color: #4b5563;
  font-size: 14px;
  line-height: 22px;
}

.card-product {
  color: #1f2a37;
  font-size: 16px;
}

.card-footer {
  flex-wrap: wrap;
  gap: 16px;
  color: #6b7280;
}

.detail-panel {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  overflow: hidden;
  padding: 16px;
  gap: 12px;
}

.patient-card,
.review-section,
.bag-section,
.empty-tab {
  border: 1px solid #e5e9f0;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 2px 8px rgba(30, 55, 90, 0.04);
}

.patient-card {
  flex-shrink: 0;
  overflow: hidden;
}

.patient-card-head {
  padding: 12px 16px;
  border-bottom: 1px solid #dbe3f0;
  background: #edf3ff;
  gap: 16px;
}

.patient-title {
  min-width: 0;
  flex: 1;
  color: #1f2a37;
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.apply-time {
  flex-shrink: 0;
  color: #1f2a37;
  font-size: 14px;
  line-height: 22px;
}

.patient-card-body {
  gap: 24px;
  padding: 18px 24px;
}

.patient-base {
  width: 280px;
  flex-shrink: 0;
  gap: 16px;
}

.patient-avatar {
  flex-shrink: 0;
  background: #dbe7ff;
  color: #3562ec;
}

.patient-main-info {
  min-width: 0;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.patient-name-line {
  color: #1f2a37;
  font-size: 18px;
  font-weight: 600;
  line-height: 28px;
}

.patient-demography {
  color: #1f2a37;
  font-size: 16px;
  line-height: 24px;
}

.patient-grid {
  display: grid;
  min-width: 0;
  flex: 1;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px 24px;
}

.info-item {
  min-width: 0;
  color: #1f2a37;
  font-size: 14px;
  line-height: 22px;
}

.info-label {
  color: #4b5563;
}

.detail-tabs {
  flex-shrink: 0;
  padding: 0 8px;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
}

.detail-content {
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  gap: 12px;
}

.review-section,
.bag-section,
.empty-tab {
  display: flex;
  min-height: 0;
  flex-direction: column;
}

.review-section {
  height: 44%;
}

.bag-section {
  flex: 1;
}

.section-toolbar {
  padding: 14px 16px;
}

.toolbar-actions,
.toolbar-right {
  flex-wrap: wrap;
}

.toolbar-right {
  justify-content: flex-end;
  gap: 12px;
}

.warning-text {
  color: #f97316;
  font-size: 14px;
  line-height: 22px;
}

.toolbar-input {
  width: 300px;
}

.stock-input {
  width: 320px;
}

.table-wrapper {
  min-height: 0;
  flex: 1;
  overflow: hidden;
}

.reject-button {
  color: #ef4444;
  border-color: #ef4444;
  background: #fff;
}

.success-button {
  color: #fff;
  border-color: #12b76a;
  background: #12b76a;
}

.more-button {
  color: #ef4444;
  border-color: #f8d6d6;
  background: #fff1f1;
}

.delete-button {
  color: #ef4444;
  border-color: #ef4444;
  background: #fff;
}

.empty-tab {
  justify-content: center;
  padding: 24px;
}

.sample-panel :deep(.el-input__wrapper),
.sample-panel :deep(.el-select__wrapper),
.detail-panel :deep(.el-input__wrapper),
.detail-panel :deep(.el-select__wrapper) {
  min-height: 40px;
  border-radius: 6px;
  box-shadow: 0 0 0 1px #d9dce3 inset;
}

.detail-panel :deep(.el-button) {
  margin-left: 0;
}

.detail-tabs :deep(.el-tabs__header) {
  margin-bottom: 0;
}

.detail-tabs :deep(.el-tabs__nav-wrap::after) {
  display: none;
}

.detail-tabs :deep(.el-tabs__item) {
  height: 48px;
  padding: 0 28px;
  color: #4b5563;
  font-size: 16px;
  font-weight: 600;
}

.detail-tabs :deep(.el-tabs__item.is-active) {
  color: #3562ec;
}

.detail-tabs :deep(.el-tabs__active-bar) {
  height: 3px;
  background: #3562ec;
}

.detail-panel :deep(.el-table__header th) {
  height: 42px;
  color: #526173;
  background: #f7f9fc;
  font-weight: 600;
}

.detail-panel :deep(.el-table__cell) {
  height: 42px;
}

.detail-panel :deep(.el-table .cell) {
  line-height: 22px;
}
</style>
