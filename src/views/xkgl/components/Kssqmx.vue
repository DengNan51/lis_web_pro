<script setup>
import { ref } from "vue";
import { ArrowLeft, ArrowRight, Calendar, CaretBottom, Search } from "@element-plus/icons-vue";
import { useDicts } from "@/hooks/useDicts";

const { dicts } = useDicts(["dept", "blood_category", "blood_abo_type", "blood_rhd_type"]);

const dateRange = ref(["2025/09/09", "2025/09/16"]);
const department = ref("");
const keyword = ref("");
const pageSize = ref(20);
const currentPage = ref(52);

// 科室申请明细静态数据，用于还原原型图中的表格结构。
const detailRows = ref([
  { applyNo: "", applyType: "常规", applyTime: "", applyDoctor: "", diagnosis: "", bloodName: "去白细胞悬浮红细胞 2U；病毒灭活冰冻血浆 400 ML", patientName: "", gender: "", age: "", inpatientNo: "", department: "", ward: "", abo: "", rhd: "" },
  { applyNo: "", applyType: "紧急", applyTime: "", applyDoctor: "", diagnosis: "", bloodName: "", patientName: "", gender: "", age: "", inpatientNo: "", department: "", ward: "", abo: "", rhd: "" },
  { applyNo: "", applyType: "", applyTime: "", applyDoctor: "", diagnosis: "", bloodName: "", patientName: "", gender: "", age: "", inpatientNo: "", department: "", ward: "", abo: "", rhd: "" },
  { applyNo: "", applyType: "", applyTime: "", applyDoctor: "", diagnosis: "", bloodName: "", patientName: "", gender: "", age: "", inpatientNo: "", department: "", ward: "", abo: "", rhd: "" },
  { applyNo: "", applyType: "", applyTime: "", applyDoctor: "", diagnosis: "", bloodName: "", patientName: "", gender: "", age: "", inpatientNo: "", department: "", ward: "", abo: "", rhd: "" },
  { applyNo: "", applyType: "", applyTime: "", applyDoctor: "", diagnosis: "", bloodName: "", patientName: "", gender: "", age: "", inpatientNo: "", department: "", ward: "", abo: "", rhd: "" }
]);

const handleSearch = () => {
  currentPage.value = 1;
};

const handleReset = () => {
  dateRange.value = ["2025/09/09", "2025/09/16"];
  department.value = "";
  keyword.value = "";
  currentPage.value = 1;
};

const handleExport = () => {
  return true;
};
</script>

<template>
  <div class="department-application-detail">
    <div class="filter-bar">
      <label class="stored-filter">
        <span class="stored-filter-label">申请时间</span>
        <el-date-picker v-model="dateRange" class="date-range" type="daterange" range-separator="-" format="YYYY/MM/DD" value-format="YYYY/MM/DD" :prefix-icon="Calendar" />
      </label>
      <span class="filter-label">科室</span>
      <el-select v-model="department" class="department-select" placeholder="请选择" clearable>
        <el-option v-for="item in dicts.dept" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <el-input v-model="keyword" class="keyword-input" placeholder="请输入患者姓名/住院号/血袋号" :suffix-icon="Search" clearable @keyup.enter="handleSearch" />
      <el-button type="primary" class="query-button" @click="handleSearch">查询</el-button>
      <el-button class="reset-button" @click="handleReset">重置</el-button>
      <el-button class="export-button" @click="handleExport">导出</el-button>
    </div>

    <div class="table-wrap">
      <el-table :data="detailRows" border class="detail-table" height="100%">
        <el-table-column type="index" label="序号" width="48" />
        <el-table-column prop="applyNo" label="申请单号" min-width="100" />
        <el-table-column prop="applyType" label="申请类型" min-width="100" />
        <el-table-column prop="applyTime" label="申请时间" min-width="134" />
        <el-table-column prop="applyDoctor" label="申请医生" min-width="100" />
        <el-table-column prop="diagnosis" label="临床诊断" min-width="120" />
        <el-table-column prop="bloodName" label="血液名称" min-width="220">
          <template #default="{ row }">
            <div class="blood-name-cell">{{ row.bloodName }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="patientName" label="患者姓名" min-width="100" />
        <el-table-column prop="gender" label="性别" min-width="70" />
        <el-table-column prop="age" label="年龄" min-width="70" />
        <el-table-column prop="inpatientNo" label="住院号" min-width="108" />
        <el-table-column prop="department" label="科室" min-width="100" />
        <el-table-column prop="ward" label="病区" min-width="100" />
        <el-table-column prop="abo" label="ABO血型" min-width="100" />
        <el-table-column prop="rhd" label="RhD血型" min-width="100" />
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
.department-application-detail {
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

.stored-filter {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
}

.stored-filter-label,
.filter-label {
  color: #374151;
  line-height: 32px;
}

.date-range {
  width: 150px;
}

.department-select {
  width: 132px;
}

.keyword-input {
  width: 244px;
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

.blood-name-cell {
  overflow: hidden;
  line-height: 18px;
  white-space: normal;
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
