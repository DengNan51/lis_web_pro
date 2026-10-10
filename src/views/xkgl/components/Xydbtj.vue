<script setup>
import { ref } from "vue";
import { ArrowLeft, ArrowRight, Calendar, CaretBottom } from "@element-plus/icons-vue";
import { useDicts } from "@/hooks/useDicts";
import HttpSelect from "@/components/httpSelect/httpSelect.vue";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl.js";

const { dicts } = useDicts(["blood_category"]);

const dateRange = ref(["2025/09/09", "2025/09/16"]);
const organization = ref("");
const bloodCategory = ref("");
const transferDirection = ref("outbound");
const pageSize = ref(20);
const currentPage = ref(52);

// 血液调拨统计静态数据，用于还原原型图中的分组统计表格。
const reportRows = ref([
  { organization: "卫生院", bloodName: "辐照去白细胞悬浮红细胞 1U", aVolume: "11", aCount: "1", aAmount: "220.00", bVolume: "12", bCount: "1", bAmount: "220.00", abVolume: "12", abCount: "1", abAmount: "220.00", oVolume: "1", oCount: "12", oAmount: "220.00", totalVolume: "1", totalCount: "55", totalAmount: "220.00" },
  { organization: "妇幼", bloodName: "辐照去白细胞悬浮红细胞 1.5U", aVolume: "12", aCount: "2", aAmount: "220.00", bVolume: "12", bCount: "1", bAmount: "220.00", abVolume: "12", abCount: "1", abAmount: "220.00", oVolume: "1", oCount: "12", oAmount: "220.00", totalVolume: "1", totalCount: "22", totalAmount: "220.00" }
]);

const handleSearch = () => {
  currentPage.value = 1;
};

const handleReset = () => {
  dateRange.value = ["2025/09/09", "2025/09/16"];
  organization.value = "";
  bloodCategory.value = "";
  transferDirection.value = "outbound";
  currentPage.value = 1;
};

const handleExport = () => {
  return true;
};
</script>

<template>
  <div class="blood-transfer-statistics">
    <div class="filter-bar">
      <label class="date-filter">
        <span class="filter-label">调拨日期</span>
        <el-date-picker v-model="dateRange" class="date-range" type="daterange" range-separator="-" format="YYYY/MM/DD" value-format="YYYY/MM/DD" :prefix-icon="Calendar" />
      </label>
      <span class="filter-label">机构</span>
      <!-- 机构分页接口使用 records 列表及 pageNum、pageSize 参数。 -->
      <HttpSelect v-model="organization" class="organization-select" :http-fn="getPrganizationPage" label="orgName" value="id" list-name="records" page-key="pageNum" page-size-key="pageSize" placeholder="请选择" clearable />
      <span class="filter-label">血液大类</span>
      <el-select v-model="bloodCategory" class="blood-category-select" placeholder="请选择" clearable>
        <el-option v-for="item in dicts.blood_category" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <el-radio-group v-model="transferDirection" class="direction-group">
        <el-radio value="outbound">调拨出库</el-radio>
        <el-radio value="inbound">调拨入库</el-radio>
      </el-radio-group>
      <div class="button-group">
        <el-button type="primary" class="query-button" @click="handleSearch">查询</el-button>
        <el-button class="reset-button" @click="handleReset">重置</el-button>
        <el-button class="export-button" @click="handleExport">导出</el-button>
      </div>
    </div>

    <div class="table-wrap">
      <el-table :data="reportRows" border class="report-table" height="100%">
        <el-table-column prop="organization" label="机构" min-width="100" align="center" />
        <el-table-column prop="bloodName" label="血液名称" min-width="174" />
        <el-table-column label="A型" align="center">
          <el-table-column prop="aVolume" label="血量" min-width="52" align="center" />
          <el-table-column prop="aCount" label="袋数" min-width="52" align="center" />
          <el-table-column prop="aAmount" label="金额" min-width="74" align="center" />
        </el-table-column>
        <el-table-column label="B型" align="center">
          <el-table-column prop="bVolume" label="血量" min-width="52" align="center" />
          <el-table-column prop="bCount" label="袋数" min-width="52" align="center" />
          <el-table-column prop="bAmount" label="金额" min-width="74" align="center" />
        </el-table-column>
        <el-table-column label="AB型" align="center">
          <el-table-column prop="abVolume" label="血量" min-width="52" align="center" />
          <el-table-column prop="abCount" label="袋数" min-width="52" align="center" />
          <el-table-column prop="abAmount" label="金额" min-width="74" align="center" />
        </el-table-column>
        <el-table-column label="O型" align="center">
          <el-table-column prop="oVolume" label="血量" min-width="52" align="center" />
          <el-table-column prop="oCount" label="袋数" min-width="52" align="center" />
          <el-table-column prop="oAmount" label="金额" min-width="74" align="center" />
        </el-table-column>
        <el-table-column label="合计" align="center">
          <el-table-column prop="totalVolume" label="血量" min-width="52" align="center" />
          <el-table-column prop="totalCount" label="袋数" min-width="52" align="center" />
          <el-table-column prop="totalAmount" label="金额" min-width="74" align="center" />
        </el-table-column>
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
.blood-transfer-statistics {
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

.date-filter {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
}

.filter-label {
  color: #374151;
  line-height: 32px;
}

.date-range {
  width: 150px;
}

.organization-select {
  width: 124px;
}

.blood-category-select {
  width: 124px;
}

.direction-group {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 6px;
  margin-left: 2px;
}

.direction-group :deep(.el-radio) {
  margin-right: 0;
  color: #4b5563;
}

.filter-bar :deep(.el-input__wrapper),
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
  margin-left: 0;
}

.button-group {
  display: flex;
  gap: 8px;
}

.button-group :deep(.el-button + .el-button) {
  margin-left: 0 !important;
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

.report-table {
  width: 100%;
  color: #263445;
  font-size: 12px;
}

.report-table :deep(.el-table__inner-wrapper::before) {
  background: #e5e7eb;
}

.report-table :deep(th.el-table__cell) {
  height: 29px;
  padding: 0;
  color: #334155;
  background: #f2f5f9;
  font-weight: 600;
}

.report-table :deep(td.el-table__cell) {
  height: 32px;
  padding: 0;
}

.report-table :deep(.cell) {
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
