<template>
  <div class="inventory-page">
    <div class="filter-bar flex-wrap">
      <div class="filter-group">
        <span class="filter-label">血袋状态</span>
        <el-select v-model="query.status" class="filter-control" placeholder="请选择">
          <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </div>
      <div class="filter-group">
        <span class="filter-label">交叉类型</span>
        <el-select v-model="query.crossType" class="filter-control" placeholder="请选择">
          <el-option v-for="item in crossTypeOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </div>
      <div class="filter-group date-group">
        <span class="filter-label">入库日期</span>
        <el-date-picker
          v-model="query.dateRange"
          class="filter-control"
          type="daterange"
          value-format="YYYY/MM/DD"
          format="YYYY/MM/DD"
          range-separator="~"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </div>
      <div class="filter-group">
        <span class="filter-label">血液大类</span>
        <el-select v-model="query.category" class="filter-control" placeholder="请选择">
          <el-option v-for="item in categoryOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </div>
      <div class="filter-group">
        <span class="filter-label abo-label">ABO血型</span>
        <el-select v-model="query.abo" class="filter-control" placeholder="请选择">
          <el-option v-for="item in aboOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </div>
      <el-input
        v-model="query.keyword"
        class="keyword-input"
        placeholder="请输入血液名称/入库单号/献血码/成分码"
        :suffix-icon="Search"
      />
      <el-checkbox-group v-model="query.checked" class="status-checkboxes">
        <el-checkbox label="已复检" value="已复检" />
        <el-checkbox label="已过期" value="已过期" />
        <el-checkbox label="RhD阴性" value="RhD阴性" />
      </el-checkbox-group>
      <div class="filter-actions">
        <el-button type="primary">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <div class="toolbar">
      <el-button type="primary" @click="openBloodInfoEdit">血袋信息修改</el-button>
      <el-button type="primary" @click="openBloodTypeReview">血型复检</el-button>
      <el-button class="danger-button">删除</el-button>
      <el-button class="plain-button" @click="openBloodTracking">血袋跟踪</el-button>
      <el-button class="plain-button">导出</el-button>
    </div>

    <div class="table-panel">
      <ShowTable class="show-inventory-table" :columns="columns" :data="tableData" :pagination-is-show="true" :index-type="false" :page-size="20">
        <template #bloodName="{ row }">
          <div class="blood-name-cell">
            <el-tag
              v-for="tag in row.tags"
              :key="tag.label"
              class="blood-tag"
              effect="dark"
              :style="{ backgroundColor: tag.color, borderColor: tag.color }"
            >
              {{ tag.label }}
            </el-tag>
            <span>{{ row.bloodName }}</span>
          </div>
        </template>
      </ShowTable>
    </div>

    <BloodBagTrackingDialog ref="bloodTrackingDialogRef" />
    <BloodBagInfoEditDialog ref="bloodInfoEditDialogRef" :blood-data="tableData[0]" />
    <BloodTypeReviewDialog ref="bloodTypeReviewDialogRef" :blood-data="tableData" />

  </div>
</template>

<script setup>
import { ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import BloodBagInfoEditDialog from "./BloodBagInfoEditDialog.vue";
import BloodBagTrackingDialog from "./BloodBagTrackingDialog.vue";
import BloodTypeReviewDialog from "./BloodTypeReviewDialog.vue";

const statusOptions = ["库存", "已出库", "已报废"];
const crossTypeOptions = ["常规交叉配血", "复检交叉配血"];
const categoryOptions = ["红细胞", "血浆", "血小板", "冷沉淀"];
const aboOptions = ["A型", "B型", "AB型", "O型"];

// ShowTable 使用的表格列配置，宽度与 Figma 设计稿保持一致。
const columns = [
  { prop: "index", label: "序号", width: 50 },
  { prop: "bloodName", label: "血液名称", width: 355, showOverflowTooltip: false },
  { prop: "status", label: "血袋状态", width: 100 },
  { prop: "donationCode", label: "献血码", width: 153 },
  { prop: "componentCode", label: "产品码", width: 93 },
  { prop: "volume", label: "血量", width: 69 },
  { prop: "unit", label: "单位", width: 68 },
  { prop: "abo", label: "ABO", width: 69 },
  { prop: "rhd", label: "RhD", width: 65 },
  { prop: "price", label: "价格", width: 100 },
  { prop: "preparedAt", label: "制备时间", width: 150 },
  { prop: "expiredAt", label: "失效时间", width: 154 },
  { prop: "storagePerson", label: "入库人", width: 71 },
  { prop: "storedAt", label: "入库时间", width: 163 },
  { prop: "storageOrder", label: "入库单号", width: 108 },
  { prop: "source", label: "血液来源", width: 132 },
  { prop: "temperature", label: "血袋温度", width: 143 },
  { prop: "aboReview", label: "ABO血型复检", width: 143 },
  { prop: "rhdReview", label: "RhD血型复检", width: 143 },
  { prop: "rhPhenotype", label: "Rh表型", width: 100 },
  { prop: "antibody", label: "抗红细胞抗体", width: 143 },
  { prop: "reviewPerson", label: "复检人", width: 143 },
  { prop: "reviewAt", label: "复检时间", width: 74 },
  { prop: "outboundPerson", label: "出库人", width: 74 },
  { prop: "outboundAt", label: "出库时间", width: 74 },
  { prop: "remark", label: "备注", width: 100 }
];

const query = ref({
  status: "库存",
  crossType: "",
  dateRange: ["2022/10/24", "2022/11/15"],
  category: "",
  abo: "",
  keyword: "",
  checked: ["已复检"]
});

const bloodTrackingDialogRef = ref();
const bloodInfoEditDialogRef = ref();
const bloodTypeReviewDialogRef = ref();

const tableData = ref([
  {
    index: 1,
    bloodName: "去白细胞悬浮红细胞 100ml",
    tags: [],
    status: "库存",
    donationCode: "0291126012606",
    componentCode: "P0065V00",
    volume: "2",
    unit: "U",
    abo: "AB型",
    rhd: "阳性",
    price: "",
    preparedAt: "2026-04-03 13:01",
    expiredAt: "2026-04-03 13:01",
    storagePerson: "张艳",
    storedAt: "2026-03-15 14:16:51",
    storageOrder: "",
    source: "",
    temperature: "",
    aboReview: "",
    rhdReview: "",
    rhPhenotype: "",
    antibody: "",
    reviewPerson: "",
    reviewAt: "",
    outboundStatus: "",
    outboundPerson: "",
    outboundAt: "",
    remark: ""
  },
  {
    index: 2,
    bloodName: "去白细胞悬浮红细胞 100ml",
    tags: [{ label: "复检不一致", color: "#d54941" }],
    status: "库存",
    donationCode: "0291126012606",
    componentCode: "P0065V00",
    volume: "2",
    unit: "U",
    abo: "AB型",
    rhd: "阳性",
    price: "",
    preparedAt: "2026-04-03 13:01",
    expiredAt: "2026-04-03 13:01",
    storagePerson: "张艳",
    storedAt: "2026-03-15 14:16:51",
    storageOrder: "",
    source: "",
    temperature: "",
    aboReview: "",
    rhdReview: "",
    rhPhenotype: "",
    antibody: "",
    reviewPerson: "",
    reviewAt: "",
    outboundStatus: "",
    outboundPerson: "",
    outboundAt: "",
    remark: ""
  },
  {
    index: 3,
    bloodName: "",
    tags: [
      { label: "复检不一致", color: "#d54941" },
      { label: "调出", color: "#2ba471" },
      { label: "调入", color: "#3562ec" }
    ],
    status: "库存",
    donationCode: "0291126012606",
    componentCode: "P0065V00",
    volume: "2",
    unit: "U",
    abo: "AB型",
    rhd: "阳性",
    price: "",
    preparedAt: "2026-04-03 13:01",
    expiredAt: "2026-04-03 13:01",
    storagePerson: "张艳",
    storedAt: "2026-03-15 14:16:51",
    storageOrder: "",
    source: "",
    temperature: "",
    aboReview: "",
    rhdReview: "",
    rhPhenotype: "",
    antibody: "",
    reviewPerson: "",
    reviewAt: "",
    outboundStatus: "",
    outboundPerson: "",
    outboundAt: "",
    remark: ""
  }
]);

// 重置筛选条件并恢复设计稿中的默认值。
const handleReset = () => {
  query.value = {
    status: "库存",
    crossType: "",
    dateRange: ["2022/10/24", "2022/11/15"],
    category: "",
    abo: "",
    keyword: "",
    checked: ["已复检"]
  };
};

// 打开血袋跟踪弹窗，时间线数据由弹窗组件统一维护。
const openBloodTracking = () => {
  bloodTrackingDialogRef.value.open();
};

// 打开血袋信息修改弹窗，当前页面使用表格第一行作为示例编辑数据。
const openBloodInfoEdit = () => {
  bloodInfoEditDialogRef.value.open();
};

// 打开血型复检静态弹窗。
const openBloodTypeReview = () => {
  bloodTypeReviewDialogRef.value.open();
};
</script>

<style scoped lang="scss">
.inventory-page {
  height: 100%;
  width: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC", sans-serif;
}

.filter-bar {
  display: flex;
  flex: 0 0 48px;
  align-items: center;
  gap: 12px;
  min-width: 1260px;
  padding: 8px 12px;
  border-bottom: 1px solid #e7e7e7;
  background: #f9fafb;
  box-sizing: border-box;
}

.filter-group {
  display: flex;
  flex: 1 1 0;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.date-group {
  flex: 0 0 276px;
}

.filter-label {
  flex: 0 0 56px;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
  text-align: right;
  white-space: nowrap;
}

.abo-label {
  flex-basis: 58px;
}

.filter-control {
  width: 100%;
  min-width: 0;
}

.keyword-input {
  flex: 0 0 303px;
}

.status-checkboxes {
  display: flex;
  flex: 0 0 236px;
  align-items: center;
  gap: 12px;
  height: 22px;
  overflow: hidden;
  white-space: nowrap;
}

.filter-actions {
  display: flex;
  flex: 0 0 129px;
  gap: 8px;
}

.toolbar {
  display: flex;
  flex: 0 0 32px;
  gap: 8px;
  margin: 8px 12px 0;
}

.toolbar :deep(.el-button),
.filter-actions :deep(.el-button) {
  height: 32px;
  margin: 0;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
}

.toolbar :deep(.el-button--primary),
.filter-actions :deep(.el-button--primary) {
  --el-button-bg-color: #3562ec;
  --el-button-border-color: #3562ec;
  --el-button-hover-bg-color: #3562ec;
  --el-button-hover-border-color: #3562ec;
  --el-button-active-bg-color: #3562ec;
  --el-button-active-border-color: #3562ec;
}

.toolbar :deep(.danger-button) {
  color: #d54941;
  border-color: #d54941;
  background: #fff;
}

.toolbar :deep(.plain-button) {
  color: #333;
  border-color: #666;
  background: #fff;
}

.table-panel {
  flex: 1;
  min-height: 0;
  margin: 8px 12px 0;
  overflow: hidden;
}

.show-inventory-table {
  width: 100%;
  height: 100%;
  font-size: 14px;
}

.show-inventory-table :deep(.el-table__header-wrapper th.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  color: rgba(0, 0, 0, 0.9);
  font-weight: 400;
  line-height: 22px;
  background: #f9fafb;
}

.show-inventory-table :deep(.el-table__body-wrapper td.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  color: rgba(0, 0, 0, 0.9);
  line-height: 22px;
}

.show-inventory-table :deep(.el-table__body tr) {
  height: 40px;
}

.show-inventory-table :deep(.cell) {
  padding: 0;
  overflow: hidden;
  line-height: 22px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.show-inventory-table :deep(.expired-column .cell) {
  height: 40px;
  margin: -1px 0;
  padding: 9px 12px;
  color: rgba(255, 255, 255, 0.9);
  background: #d54941;
  box-sizing: border-box;
}

.blood-name-cell {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}

.blood-tag {
  flex: 0 0 auto;
  height: 24px;
  padding: 2px 8px;
  border-radius: 3px;
  color: #fff;
  font-size: 12px;
  line-height: 20px;
}

.filter-bar :deep(.el-input__wrapper),
.filter-bar :deep(.el-select__wrapper) {
  min-height: 32px;
  padding: 5px 8px;
  border-radius: 3px;
  box-shadow: 0 0 0 1px #dcdcdc inset;
}

.filter-bar :deep(.el-input__inner),
.filter-bar :deep(.el-select__placeholder),
.filter-bar :deep(.el-select__selected-item) {
  font-size: 14px;
  line-height: 22px;
}

.filter-bar :deep(.el-checkbox) {
  height: 22px;
  margin: 0;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}

.filter-bar :deep(.el-checkbox__label) {
  padding-left: 8px;
}

.filter-bar :deep(.el-checkbox__inner) {
  width: 16px;
  height: 16px;
  border-radius: 3px;
}

.filter-bar :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
  border-color: #0052d9;
  background: #0052d9;
}
</style>
