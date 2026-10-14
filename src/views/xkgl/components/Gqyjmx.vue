<script setup>
import { ref } from "vue";
import dayjs from "dayjs";
import { ArrowLeft, ArrowRight, CaretBottom } from "@element-plus/icons-vue";
import { useDicts } from "@/hooks/useDicts";

const { dicts } = useDicts(["blood_category", "blood_abo_type", "blood_rhd_type"]);

const bloodCategory = ref("");
const aboType = ref("");
const rhdType = ref("");
const pageSize = ref(20);
const currentPage = ref(52);

// 过期预警明细静态数据，用于还原原型图中的表格结构。
const detailRows = ref([
  { bloodName: "辐照悬浮去白细胞红细胞 1.5U", bloodCode: "0291125015946", productCode: "P0065V00", abo: "A型", rhd: "阳性", volume: "1.5U", expiryTime: "2028-01-01 12:00", remainingDays: "50", warningDays: "90" },
  { bloodName: "去白细胞悬浮红细胞 1.5U", bloodCode: "0291125015946", productCode: "P0065V00", abo: "A型", rhd: "阳性", volume: "1.5U", expiryTime: "2028-01-01 12:00", remainingDays: "50", warningDays: "90" },
  { bloodName: "滤白解冻红细胞 1.5U", bloodCode: "0291125015946", productCode: "P0065V00", abo: "A型", rhd: "阳性", volume: "1.5U", expiryTime: "2028-01-01 12:00", remainingDays: "50", warningDays: "90" },
  { bloodName: "洗涤红细胞 1.5U", bloodCode: "0291125015946", productCode: "P0065V00", abo: "A型", rhd: "阳性", volume: "1.5U", expiryTime: "2028-01-01 12:00", remainingDays: "50", warningDays: "90" },
  { bloodName: "冰冻解冻去甘油红细胞 1.5U", bloodCode: "0291125015946", productCode: "P0065V00", abo: "A型", rhd: "阳性", volume: "1.5U", expiryTime: "2028-01-01 12:00", remainingDays: "50", warningDays: "90" },
  { bloodName: "解冻红细胞 1.5U", bloodCode: "0291125015946", productCode: "P0065V00", abo: "A型", rhd: "阳性", volume: "1.5U", expiryTime: "2028-01-01 12:00", remainingDays: "50", warningDays: "90" }
]);

const handleSearch = () => {
  currentPage.value = 1;
};

const handleReset = () => {
  bloodCategory.value = "";
  aboType.value = "";
  rhdType.value = "";
  currentPage.value = 1;
};

const handleExport = () => {
  return true;
};
</script>

<template>
  <div class="expired-warning-detail">
    <div class="filter-bar">
      <span class="filter-label">血液大类</span>
      <el-select v-model="bloodCategory" class="filter-select" placeholder="请选择" clearable>
        <el-option v-for="item in dicts.blood_category" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <span class="filter-label">ABO血型</span>
      <el-select v-model="aboType" class="filter-select" placeholder="请选择" clearable>
        <el-option v-for="item in dicts.blood_abo_type" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <span class="filter-label">RhD血型</span>
      <el-select v-model="rhdType" class="filter-select" placeholder="请选择" clearable>
        <el-option v-for="item in dicts.blood_rhd_type" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <el-button type="primary" class="query-button" @click="handleSearch">查询</el-button>
      <el-button class="reset-button" @click="handleReset">重置</el-button>
      <el-button class="export-button" @click="handleExport">导出</el-button>
    </div>

    <div class="table-wrap">
      <el-table :data="detailRows" border class="detail-table" height="100%">
        <el-table-column type="index" label="序号" width="48" />
        <el-table-column prop="bloodName" label="血袋名称" min-width="260" />
        <el-table-column prop="bloodCode" label="血袋号" min-width="138" />
        <el-table-column prop="productCode" label="产品码" min-width="106" />
        <el-table-column prop="abo" label="ABO血型" min-width="108" />
        <el-table-column prop="rhd" label="RhD血型" min-width="108" />
        <el-table-column prop="volume" label="血量" min-width="86" />
        <!-- 失效时间展示到分，与登记时的选择精度保持一致。 -->
        <el-table-column prop="expiryTime" label="失效时间" min-width="134">
          <template #default="{ row }">{{ row.expiryTime && dayjs(row.expiryTime).format("YYYY-MM-DD HH:mm") }}</template>
        </el-table-column>
        <el-table-column prop="remainingDays" label="过期剩余天数" min-width="110" />
        <el-table-column prop="warningDays" label="预警天数" min-width="92" />
      </el-table>
    </div>

    <div class="bottom-bar">
      <span>共 658 项数据</span>
      <div class="pagination-area">
        <el-select v-model="pageSize" class="page-size-select" :suffix-icon="CaretBottom">
          <el-option label="20条/页" :value="20" />
        </el-select>
        <el-button text :icon="ArrowLeft" aria-label="上一页" />
        <button class="page-number">1</button>
        <span class="page-ellipsis">...</span>
        <button class="page-number">50</button>
        <button class="page-number">51</button>
        <button class="page-number page-number-current">52</button>
        <button class="page-number page-number-outline">53</button>
        <button class="page-number">54</button>
        <span class="page-ellipsis">...</span>
        <button class="page-number">90</button>
        <el-button text :icon="ArrowRight" aria-label="下一页" />
        <span class="jump-label">跳至</span>
        <el-input class="jump-input" />
        <span class="page-total">/20页</span>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.expired-warning-detail {
  display: flex;
  height: 100%;
  min-width: 0;
  flex-direction: column;
  padding: 10px 12px 14px;
  overflow: hidden;
  color: #1f2937;
  background: #fff;
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 13px;
}

.filter-bar {
  display: flex;
  min-height: 42px;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  border-bottom: 1px solid #edf0f5;
  white-space: nowrap;
}

.filter-label {
  color: #374151;
  line-height: 32px;
}

.filter-select {
  width: 124px;
}

.filter-bar :deep(.el-select__wrapper) {
  min-height: 30px;
  border-radius: 3px;
  box-shadow: 0 0 0 1px #dcdfe6 inset;
}

.filter-bar :deep(.el-button) {
  height: 30px;
  min-width: 48px;
  margin-left: 0;
  padding: 0 14px;
  border-radius: 3px;
}

.query-button {
  margin-left: 2px;
}

.export-button {
  color: #1268dd;
  border-color: #8ab7f2;
}

.table-wrap {
  min-height: 0;
  flex: 1;
  margin-top: 8px;
  overflow: hidden;
}

.detail-table {
  width: 100%;
  color: #263445;
  font-size: 12px;
}

.detail-table :deep(.el-table__inner-wrapper::before) {
  background: #e5e7eb;
}

.detail-table :deep(th.el-table__cell) {
  height: 32px;
  padding: 0;
  color: #334155;
  background: #f2f5f9;
  font-weight: 600;
}

.detail-table :deep(td.el-table__cell) {
  height: 32px;
  padding: 0;
}

.detail-table :deep(.cell) {
  padding: 0 8px;
  line-height: 20px;
  white-space: nowrap;
}

.bottom-bar {
  display: flex;
  height: 44px;
  flex-shrink: 0;
  align-items: flex-end;
  justify-content: space-between;
  color: #6b7280;
  font-size: 12px;
}

.pagination-area {
  display: flex;
  align-items: center;
  gap: 6px;
}

.page-size-select {
  width: 74px;
}

.page-size-select :deep(.el-select__wrapper) {
  min-height: 28px;
  box-shadow: 0 0 0 1px #e5e7eb inset;
}

.pagination-area :deep(.el-button) {
  min-width: 24px;
  height: 28px;
  padding: 0;
  color: #6b7280;
}

.page-number {
  width: 28px;
  height: 28px;
  padding: 0;
  border: 1px solid #e5e7eb;
  border-radius: 3px;
  color: #4b5563;
  background: #fff;
  cursor: pointer;
}

.page-number-current {
  border-color: #1268dd;
  color: #fff;
  background: #1268dd;
}

.page-number-outline {
  border-color: #1268dd;
  color: #1268dd;
}

.page-ellipsis {
  padding: 0 2px;
  color: #9ca3af;
}

.jump-label {
  margin-left: 8px;
}

.jump-input {
  width: 52px;
}

.jump-input :deep(.el-input__wrapper) {
  min-height: 28px;
  box-shadow: 0 0 0 1px #e5e7eb inset;
}

.page-total {
  height: 28px;
  padding: 6px 10px;
  border: 1px solid #e5e7eb;
  border-radius: 3px;
  background: #f7f8fa;
}
</style>
