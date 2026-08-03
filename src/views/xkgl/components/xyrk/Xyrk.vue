<template>
  <div class="blood-entry">
    <section class="entry-main">
      <el-tabs v-model="activeTab" class="entry-tabs">
        <el-tab-pane label="未入库" name="notStored" />
        <el-tab-pane label="已入库" name="stored" />
      </el-tabs>

      <XyrkUnstored v-if="activeTab == 'notStored'" :rows="bloodRows" />
      <XyrkStored v-else :rows="storedRows" />
    </section>

    <aside class="product-spec">
      <div class="spec-header">
        <div class="spec-title">
          <strong>血液产品规格</strong>
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M1.99998 2.66675H1.33332V4.00008H1.99998H14H14.6666V2.66675H14H1.99998ZM5.99998 7.33342H5.33332V8.66675H5.99998H14H14.6666V7.33342H14H5.99998ZM1.33332 12.0001H1.99998H14H14.6666V13.3334H14H1.99998H1.33332V12.0001ZM3.86982 8.47161L4.34123 8.00021L3.86982 7.5288L2.69131 6.35029L2.21991 5.87889L1.2771 6.8217L1.7485 7.2931L2.45561 8.00021L1.7485 8.70731L1.2771 9.17872L2.21991 10.1215L2.69131 9.65012L3.86982 8.47161Z"
              fill="black"
              fill-opacity="0.6"
            />
          </svg>
          <!--<span class="spec-title-icon" aria-hidden="true"></span>-->
        </div>
        <strong class="spec-total">共300条</strong>
      </div>

      <div class="spec-table-wrap">
        <el-table class="spec-table" :data="detailTableRows" :default-expand-all="true" :row-class-name="detailRowClassName" :row-key="detailRowKey" :tree-props="{ children: 'children' }" border height="100%">
          <el-table-column prop="bloodName" label="血液名称" width="197">
            <template #default="{ row }">
              <span :class="{ 'spec-group-text': row.isGroup }">{{ row.bloodName }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="abo" label="ABO" width="106" />
          <el-table-column prop="rhd" label="RhD" width="106">
            <template #default="{ row }">
              <span :class="{ 'is-negative': row.rhd == '阴性' }">{{ row.rhd }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="price" label="价格" min-width="106" />
        </el-table>
      </div>
    </aside>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import XyrkStored from "@/views/xkgl/components/xyrk/XyrkStored.vue";
import XyrkUnstored from "@/views/xkgl/components/xyrk/XyrkUnstored.vue";

const activeTab = ref("notStored");

// Static rows keep the prototype dense while the page is not connected to an API.
const bloodRows = ref(
  Array.from({ length: 20 }, (_, index) => {
    const aboList = ["AB型", "A型", "B型", "O型"];
    const rhdList = ["阳性", "阳性", "阳性", "阳性", "阳性", "阳性", "阴性", "阴性", "阴性", "阴性", "阴性", "阴性", "阴性", "阴性", "阳性", "阳性", "阳性", "阳性", "阳性", "阳性"];

    return {
      key: index + 1,
      id: 1,
      donationCode: "0291126012606",
      componentCode: "P0065V00",
      bloodType: "去白细胞悬浮红细胞",
      volume: "2",
      unit: "U",
      abo: aboList[index % aboList.length],
      rhd: rhdList[index],
      price: "460.00",
      bloodTypeCode: "",
      expiryCode: "",
      expiryTime: "2026-04-03 13:01",
      preparationTime: "2026-04-03 13:01",
      temperature: "",
      source: "",
      remark: ""
    };
  })
);

// The stored list follows the provided prototype and keeps the existing local data shape.
const storedRows = ref([
  { key: 1, id: 1, entryNumber: "XY260101002", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "AB型", rhd: "阳性", price: "460.00", bloodTypeCode: "", expiryCode: "" },
  { key: 2, id: 1, entryNumber: "XY260101002", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "A型", rhd: "阳性", price: "460.00", bloodTypeCode: "", expiryCode: "" },
  { key: 3, id: 1, entryNumber: "XY260101002", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "B型", rhd: "阳性", price: "460.00", bloodTypeCode: "", expiryCode: "" },
  { key: 4, id: 1, entryNumber: "XY260101002", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "O型", rhd: "阳性", price: "460.00", bloodTypeCode: "", expiryCode: "" },
  { key: 5, id: 1, entryNumber: "XY260101002", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "O型", rhd: "阳性", price: "460.00", bloodTypeCode: "", expiryCode: "" },
  { key: 6, id: 1, entryNumber: "XY260101002", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "O型", rhd: "阳性", price: "460.00", bloodTypeCode: "", expiryCode: "" },
  { key: 7, id: 1, entryNumber: "XY260101002", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "O型", rhd: "阳性", price: "460.00", bloodTypeCode: "", expiryCode: "" },
  { key: 8, id: 1, entryNumber: "XY260101002", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "O型", rhd: "阴性", price: "460.00", bloodTypeCode: "", expiryCode: "" },
  { key: 9, id: 1, entryNumber: "XY260101001", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "O型", rhd: "阴性", price: "460.00", bloodTypeCode: "", expiryCode: "" },
  { key: 10, id: 1, entryNumber: "XY260101001", donationCode: "0291126012606", componentCode: "P0065V00", bloodType: "去白细胞悬浮红细胞", volume: "2", unit: "U", abo: "O型", rhd: "阴性", price: "460.00", bloodTypeCode: "", expiryCode: "" }
]);

// The right panel uses three expanded product groups from the Figma prototype.
const detailGroups = ref([
  {
    id: 1,
    componentCode: "P0160V00",
    items: [
      { id: 11, bloodName: "冷沉淀凝血因子0.75U", abo: "AB型", rhd: "阴性", price: "210.00" },
      { id: 12, bloodName: "冷沉淀凝血因子0.75U", abo: "AB型", rhd: "阳性", price: "210.00" }
    ]
  },
  {
    id: 2,
    componentCode: "P0160V00",
    items: [
      { id: 21, bloodName: "冷沉淀凝血因子0.75U", abo: "AB型", rhd: "阴性", price: "210.00" },
      { id: 22, bloodName: "冷沉淀凝血因子0.75U", abo: "AB型", rhd: "阳性", price: "210.00" }
    ]
  },
  {
    id: 3,
    componentCode: "P0160V00",
    items: [
      { id: 31, bloodName: "冷沉淀凝血因子0.75U", abo: "AB型", rhd: "阴性", price: "210.00" },
      { id: 32, bloodName: "冷沉淀凝血因子0.75U", abo: "AB型", rhd: "阳性", price: "210.00" }
    ]
  }
]);

// 右侧规格表格按树表结构展开成分码与明细行。
const detailTableRows = computed(() =>
  detailGroups.value.map((group) => ({
    id: `group-${group.id}`,
    bloodName: `成分码：${group.componentCode}`,
    isGroup: true,
    children: group.items.map((item) => ({
      id: `item-${item.id}`,
      bloodName: item.bloodName,
      abo: item.abo,
      rhd: item.rhd,
      price: item.price
    }))
  }))
);

// 规格表使用稳定主键，保证树节点展开状态稳定。
const detailRowKey = (row) => row.id;

// 成分码分组行单独添加高亮样式。
const detailRowClassName = ({ row }) => (row.isGroup ? "spec-group-row" : "");
</script>

<style scoped lang="scss">
.blood-entry {
  display: flex;
  width: 100%;
  height: 100%;
  overflow: hidden;
  color: rgba(0, 0, 0, 0.9);
  background: #fff;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
}

.entry-main {
  display: flex;
  min-width: 0;
  flex: 1 1 auto;
  flex-direction: column;
  overflow: hidden;
}

.entry-tabs {
  height: 48px;
  flex-shrink: 0;
  padding: 0 12px;
  border-right: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
}

.entry-tabs :deep(.el-tabs__header) {
  height: 48px;
  margin: 0;
}

.entry-tabs :deep(.el-tabs__nav-wrap) {
  height: 48px;
}

.entry-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background: #e7e7e7;
}

.entry-tabs :deep(.el-tabs__nav) {
  gap: 4px;
}

.entry-tabs :deep(.el-tabs__item) {
  display: flex;
  height: 48px;
  align-items: center;
  justify-content: center;
  padding: 0 12px;
  color: rgba(0, 0, 0, 0.6);
  font-size: 14px;
  line-height: 22px;
}

.entry-tabs :deep(.el-tabs__item:first-child) {
  width: 66px;
}

.entry-tabs :deep(.el-tabs__item:nth-child(2)) {
  width: 80px;
}

.entry-tabs :deep(.el-tabs__item.is-active) {
  color: #3562ec;
  font-weight: 600;
}

.entry-tabs :deep(.el-tabs__active-bar) {
  height: 3px;
  background: #3562ec;
}

.entry-tabs :deep(.el-tabs__content) {
  display: none;
}

.product-spec {
  display: flex;
  width: 32%;
  min-width: 420px;
  flex: 0 0 32%;
  flex-direction: column;
  overflow: hidden;
  border-left: 1px solid #e7e7e7;
}

.spec-header {
  display: flex;
  height: 48px;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  padding: 0 12px;
  border-bottom: 1px solid #e7e7e7;
}

.spec-title {
  display: flex;
  width: 201.5px;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  line-height: 24px;
}

.spec-title-icon {
  position: relative;
  display: inline-block;
  width: 16px;
  height: 16px;
}

.spec-title-icon::before {
  position: absolute;
  top: 4px;
  left: 1px;
  width: 9px;
  height: 1px;
  content: "";
  background: rgba(0, 0, 0, 0.6);
  box-shadow: 0 4px 0 rgba(0, 0, 0, 0.6);
}

.spec-title-icon::after {
  position: absolute;
  top: 5px;
  right: 1px;
  width: 5px;
  height: 5px;
  border-top: 1px solid rgba(0, 0, 0, 0.6);
  border-right: 1px solid rgba(0, 0, 0, 0.6);
  content: "";
  transform: rotate(45deg);
}

.spec-total {
  font-size: 14px;
  line-height: 22px;
}

.spec-table-wrap {
  min-height: 0;
  flex: 1 1 auto;
  padding: 0 12px;
  overflow: hidden;
}

.spec-table {
  width: 100%;
  height: 100%;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 14px;
}

.spec-table :deep(.el-table__inner-wrapper::before) {
  background: #e7e7e7;
}

.spec-table :deep(.el-table th.el-table__cell),
.spec-table :deep(.el-table td.el-table__cell) {
  height: 40px;
  padding: 0;
  border-right-color: #e7e7e7;
  border-bottom-color: #e7e7e7;
}

.spec-table :deep(.el-table th.el-table__cell) {
  background: #f3f3f3;
  font-weight: 600;
}

.spec-table :deep(.el-table th.el-table__cell .cell),
.spec-table :deep(.el-table td.el-table__cell .cell) {
  box-sizing: border-box;
  padding: 0 12px;
  overflow: hidden;
  line-height: 22px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.spec-table :deep(.el-table__body tr) {
  height: 40px;
}

.spec-table :deep(.spec-group-row .el-table__cell) {
  color: #3562ec;
  font-weight: 600;
}

.spec-table :deep(.el-table__expand-icon) {
  color: #3562ec;
}

.spec-group-text {
  color: #3562ec;
  font-weight: 600;
}

.is-negative {
  color: #d54941;
}
</style>
