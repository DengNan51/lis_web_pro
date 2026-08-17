<script setup>
import { ref } from "vue";
import { Search } from "@element-plus/icons-vue";

const status = ref("");
const dateRange = ref(["2025-08-09", "2025-09-09"]);
const keyword = ref("");
const currentPage = ref(52);
const pageSize = ref(20);

const tableData = ref([
  {
    id: 1,
    status: "已回收",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    amount: 2,
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    patientName: "",
    department: "",
    ward: "",
    bedNo: "",
    issueTime: "",
    recycler: "",
    recycleTime: ""
  },
  {
    id: 2,
    status: "已销毁",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    amount: 2,
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    patientName: "",
    department: "",
    ward: "",
    bedNo: "",
    issueTime: "",
    recycler: "",
    recycleTime: ""
  },
  {
    id: 3,
    status: "已销毁",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    amount: 2,
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    patientName: "",
    department: "",
    ward: "",
    bedNo: "",
    issueTime: "",
    recycler: "",
    recycleTime: ""
  },
  {
    id: 4,
    status: "已销毁",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    amount: 2,
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    patientName: "",
    department: "",
    ward: "",
    bedNo: "",
    issueTime: "",
    recycler: "",
    recycleTime: ""
  },
  {
    id: 5,
    status: "已销毁",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    amount: 2,
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    patientName: "",
    department: "",
    ward: "",
    bedNo: "",
    issueTime: "",
    recycler: "",
    recycleTime: ""
  },
  {
    id: 6,
    status: "待回收",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    amount: 2,
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    patientName: "",
    department: "",
    ward: "",
    bedNo: "",
    issueTime: "",
    recycler: "",
    recycleTime: ""
  }
]);
</script>

<template>
  <div class="blood-bag-page">
    <div class="toolbar">
      <div class="toolbar-actions">
        <el-button type="primary">回收</el-button>
        <el-button type="primary">销毁</el-button>
        <el-button type="primary">回收并销毁</el-button>
      </div>

      <div class="toolbar-filters">
        <div class="filter-item status-filter">
          <span class="filter-label">状态</span>
          <el-select v-model="status" class="status-select" placeholder="全部">
            <el-option label="全部" value="" />
            <el-option label="待回收" value="待回收" />
            <el-option label="已回收" value="已回收" />
            <el-option label="已销毁" value="已销毁" />
          </el-select>
        </div>

        <div class="filter-item issue-date-filter">
          <span class="filter-label">发血时间</span>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY/MM/DD"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="issue-date-picker"
          />
        </div>

        <el-input v-model="keyword" class="bag-search" placeholder="请输入/扫描血袋号">
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" class="query-button">查询</el-button>
        <el-button class="reset-button">重置</el-button>
      </div>
    </div>

    <div class="table-wrapper">
      <el-table
        :data="tableData"
        row-key="id"
        current-row-key="2"
        highlight-current-row
        height="100%"
        class="blood-bag-table"
      >
        <el-table-column type="selection" width="48" align="center" />
        <el-table-column prop="id" label="序号" width="76" />
        <el-table-column label="状态" width="150">
          <template #default="scope">
            <el-tag :type="scope.row.status == '已回收' ? 'warning' : scope.row.status == '已销毁' ? 'success' : 'info'" effect="light" size="small">
              {{ scope.row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="bloodBagNo" label="血袋号" width="160" show-overflow-tooltip />
        <el-table-column prop="productCode" label="产品码" width="160" show-overflow-tooltip />
        <el-table-column prop="bloodType" label="血液品种" width="180" show-overflow-tooltip />
        <el-table-column prop="amount" label="血量" width="80" />
        <el-table-column prop="unit" label="单位" width="80" />
        <el-table-column prop="abo" label="ABO" width="90" />
        <el-table-column prop="rh" label="Rh" width="90" />
        <el-table-column prop="patientName" label="患者姓名" width="140" />
        <el-table-column prop="department" label="科室" width="140" />
        <el-table-column prop="ward" label="病区" width="140" />
        <el-table-column prop="bedNo" label="床号" width="120" />
        <el-table-column prop="issueTime" label="发血时间" width="140" />
        <el-table-column prop="recycler" label="回收人" width="140" />
        <el-table-column prop="recycleTime" label="回收时间" width="140" />
      </el-table>
    </div>

    <div class="pagination-wrapper">
      <span class="total-count">共 658 项数据</span>
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[20, 50, 100]"
        :total="1800"
        :pager-count="7"
        layout="sizes, prev, pager, next, jumper"
        background
      />
    </div>
  </div>
</template>

<style scoped lang="scss">
.blood-bag-page {
  width: 100%;
  height: 100%;
  min-width: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  color: #303133;
}

.toolbar {
  min-height: 58px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 8px 12px;
  box-sizing: border-box;
  flex-shrink: 0;
}

.toolbar-actions,
.toolbar-filters,
.filter-item {
  display: flex;
  align-items: center;
}

.toolbar-actions {
  gap: 8px;
  flex-shrink: 0;
}

.toolbar-actions :deep(.el-button),
.query-button,
.reset-button {
  margin: 0;
}

.toolbar-filters {
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.filter-item {
  gap: 10px;
  flex-shrink: 0;
}

.filter-label {
  color: #303133;
  white-space: nowrap;
  font-size: 14px;
}

.status-select {
  width: 166px;
}

.issue-date-picker {
  width: 294px;
}

.bag-search {
  width: 250px;
  flex-shrink: 1;
}

.table-wrapper {
  flex: 1;
  min-height: 0;
  padding: 0 12px;
  overflow: hidden;
}

.blood-bag-table {
  width: 100%;
}

.pagination-wrapper {
  min-height: 52px;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 12px;
  box-sizing: border-box;
  flex-shrink: 0;
}

.total-count {
  color: #606266;
  font-size: 14px;
  white-space: nowrap;
}

.pagination-wrapper :deep(.el-pagination) {
  flex: 1;
  justify-content: flex-end;
  padding: 0;
}

.pagination-wrapper :deep(.el-pagination .el-pagination__sizes) {
  margin-right: 16px;
}

.pagination-wrapper :deep(.el-pagination.is-background .el-pager li.is-active) {
  background-color: #3562ec;
}

.pagination-wrapper :deep(.el-pagination.is-background .el-pager li:not(.is-disabled):hover) {
  color: #3562ec;
}

.blood-bag-table :deep(.el-table__header-wrapper th) {
  color: #333;
  font-weight: 600;
}

.blood-bag-table :deep(.el-table__body tr.current-row > td.el-table__cell) {
  background-color: #b8cff7;
}

.blood-bag-table :deep(.el-table__body tr:hover > td.el-table__cell) {
  background-color: #d7e4fa;
}

@media (max-width: 1200px) {
  .toolbar {
    align-items: flex-start;
    flex-direction: column;
  }

  .toolbar-filters {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .table-wrapper {
    padding-top: 8px;
  }
}
</style>
