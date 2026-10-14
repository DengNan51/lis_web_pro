<script setup>
import dayjs from "dayjs";
import { onMounted, ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { destroyBloodBags, getBloodRecyclePage, recycleBloodBags, recycleAndDestroyBloodBags } from "@/api/server/xkgl/bloodRecycle";
import ShowTable from "@/components/showTable/index.vue";
import { useDicts } from "@/hooks/useDicts";

const status = ref(0);
const dateRange = ref([]);
const keyword = ref("");
const currentPage = ref(1);
const pageSize = ref(20);
const tableData = ref([]);
const total = ref(0);
const selectedRows = ref([]);
const tableRef = ref();
const { dicts } = useDicts(["blood_product_unit", "blood_abo_type", "blood_rhd_type"]);

// 根据字典编码获取表格展示名称。
const getDictName = (dict, value) => dict.find((item) => item.value == value)?.name;
// 将单位、ABO 和 RhD 编码转换为表格展示名称。
const getBloodUnitName = (row) => getDictName(dicts.value.blood_product_unit, row.bloodUnit);
const getAboBloodTypeName = (row) => getDictName(dicts.value.blood_abo_type, row.aboBloodType);
const getRhdBloodTypeName = (row) => getDictName(dicts.value.blood_rhd_type, row.rhdBloodType);

const columns = [
  { prop: "bagStatusName", label: "状态", minWidth: 150 },
  { prop: "bagCode", label: "血袋号", minWidth: 160 },
  { prop: "componentCode", label: "产品码", minWidth: 160 },
  { prop: "bloodName", label: "血液品种", minWidth: 180 },
  { prop: "bloodVolume", label: "血量", minWidth: 80 },
  { prop: "bloodUnit", label: "单位", minWidth: 80, format: getBloodUnitName },
  { prop: "aboBloodType", label: "ABO", minWidth: 90, format: getAboBloodTypeName },
  { prop: "rhdBloodType", label: "RhD", minWidth: 90, format: getRhdBloodTypeName },
  { prop: "patientName", label: "患者姓名", minWidth: 140 },
  { prop: "patientDept", label: "科室", minWidth: 140 },
  { prop: "patientWard", label: "病区", minWidth: 140 },
  { prop: "patientBed", label: "床号", minWidth: 120 },
  // 时间列预留完整年月日时分秒的展示宽度。
  { prop: "outTime", label: "发血时间", minWidth: 180 },
  { prop: "recycleOperatorName", label: "回收人", minWidth: 140 },
  { prop: "recycleTime", label: "回收时间", minWidth: 180 }
];

// 将页面日期范围转换为接口要求的完整时间范围。
const getDateRangeParams = () => ({
  startDate: dateRange.value[0] ? dayjs(dateRange.value[0]).startOf("day").format("YYYY-MM-DD HH:mm:ss") : undefined,
  endDate: dateRange.value[1] ? dayjs(dateRange.value[1]).endOf("day").format("YYYY-MM-DD HH:mm:ss") : undefined
});

// 清空表格选中行，避免分页或操作后继续使用旧数据。
const clearSelection = () => {
  selectedRows.value = [];
  if (tableRef.value && tableRef.value.elTableRef) tableRef.value.elTableRef.clearSelection();
};

// 按当前筛选条件加载血袋回收与销毁列表。
const loadList = async () => {
  const res = await getBloodRecyclePage({
    pageNum: currentPage.value,
    pageSize: pageSize.value,
    keyword: keyword.value.trim(),
    bagStatus: status.value,
    ...getDateRangeParams()
  });
  tableData.value = res.data.records;
  total.value = res.data.total;
  clearSelection();
};

// 执行查询并回到第一页。
const handleSearch = async () => {
  currentPage.value = 1;
  await loadList();
};

// 恢复默认筛选条件并重新查询。
const handleReset = async () => {
  status.value = 0;
  dateRange.value = [];
  keyword.value = "";
  currentPage.value = 1;
  await loadList();
};

// 保存当前页的选中血袋。
const handleSelectionChange = (rows) => {
  selectedRows.value = rows;
};

// 校验回收操作的选中状态并调用批量回收接口。
const handleRecycle = async () => {
  if (!selectedRows.value.length) return ElMessage.warning("请选择要回收的血袋");
  if (!selectedRows.value.every((item) => item.bagStatus == 2)) return ElMessage.warning("仅可回收已发血的血袋");
  const confirmed = await ElMessageBox.confirm(`确认回收选中的 ${selectedRows.value.length} 个血袋吗？`, "回收确认", {
    type: "warning",
    confirmButtonText: "确认回收",
    cancelButtonText: "取消"
  }).catch(() => false);
  if (!confirmed) return;
  await recycleBloodBags({ ids: selectedRows.value.map((item) => item.id) });
  ElMessage.success("血袋回收成功");
  await loadList();
};

// 校验销毁操作的选中状态并调用批量销毁接口。
const handleDestroy = async () => {
  if (!selectedRows.value.length) return ElMessage.warning("请选择要销毁的血袋");
  if (!selectedRows.value.every((item) => item.bagStatus == 3)) return ElMessage.warning("仅可销毁已回收的血袋");
  const confirmed = await ElMessageBox.confirm(`确认销毁选中的 ${selectedRows.value.length} 个血袋吗？销毁后不可恢复。`, "销毁确认", {
    type: "warning",
    confirmButtonText: "确认销毁",
    cancelButtonText: "取消"
  }).catch(() => false);
  if (!confirmed) return;
  await destroyBloodBags({ ids: selectedRows.value.map((item) => item.id) });
  ElMessage.success("血袋销毁成功");
  await loadList();
};

// 待回收、已回收血袋均可回收并销毁，已回收血袋仅执行销毁。
const handleRecycleAndDestroy = async () => {
  if (!selectedRows.value.length) return ElMessage.warning("请选择要回收并销毁的血袋");
  if (!selectedRows.value.every((item) => item.bagStatus == 2 || item.bagStatus == 3)) return ElMessage.warning("请选择待回收或已回收的血袋");
  const confirmed = await ElMessageBox.confirm(`确认回收并销毁选中的 ${selectedRows.value.length} 个血袋吗？销毁后不可恢复。`, "回收并销毁确认", {
    type: "warning",
    confirmButtonText: "确认销毁",
    cancelButtonText: "取消"
  }).catch(() => false);
  if (!confirmed) return;
  await recycleAndDestroyBloodBags({ ids: selectedRows.value.map((item) => item.id) });
  ElMessage.success("血袋回收并销毁成功");
  await loadList();
};

// 处理分页页码变化。
const handlePageChange = async (page) => {
  currentPage.value = page;
  await loadList();
};

// 处理分页条数变化并回到第一页。
const handlePageSizeChange = async (size) => {
  pageSize.value = size;
  currentPage.value = 1;
  await loadList();
};

// 根据接口状态值计算状态标签样式。
const getStatusTagType = (row) => (row.bagStatus == 3 ? "warning" : row.bagStatus == 4 ? "success" : "info");

onMounted(() => {
  loadList();
});
</script>

<template>
  <div class="blood-bag-page">
    <div class="toolbar">
      <div class="toolbar-actions">
        <el-button type="primary" :disabled="!selectedRows.length" @click="handleRecycle">回收</el-button>
        <el-button type="primary" :disabled="!selectedRows.length" @click="handleDestroy">销毁</el-button>
        <el-button type="primary" :disabled="!selectedRows.length" @click="handleRecycleAndDestroy">回收并销毁</el-button>
      </div>

      <div class="toolbar-filters">
        <div class="filter-item status-filter">
          <span class="filter-label">状态</span>
          <el-select v-model="status" class="status-select" placeholder="全部">
            <el-option label="全部" :value="0" />
            <el-option label="待回收" :value="2" />
            <el-option label="已回收" :value="3" />
            <el-option label="已销毁" :value="4" />
          </el-select>
        </div>

        <div class="filter-item issue-date-filter">
          <span class="filter-label">发血时间</span>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            value-format="YYYY-MM-DD"
            format="YYYY-MM-DD"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            class="issue-date-picker"
          />
        </div>

        <el-input v-model="keyword" class="bag-search" placeholder="请输入/扫描血袋号" @keyup.enter="handleSearch">
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button type="primary" class="query-button" @click="handleSearch">查询</el-button>
        <el-button class="reset-button" @click="handleReset">重置</el-button>
      </div>
    </div>

    <div class="table-wrapper">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :data="tableData"
        class="blood-bag-table"
        row-key="id"
        :index-type="true"
        :is-show-selection="true"
        :selection-width="48"
        :pagination-is-show="false"
        :highlight-current-row="false"
        @handleSelectionChange="handleSelectionChange"
      >
        <template #bagStatusName="{ row }">
          <el-tag :type="getStatusTagType(row)" effect="light" size="small">
            {{ row.bagStatusName }}
          </el-tag>
        </template>
      </ShowTable>
    </div>

    <div class="pagination-wrapper">
      <span class="total-count">共 {{ total }} 项数据</span>
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[20, 50, 100]"
        :total="total"
        :pager-count="7"
        layout="sizes, prev, pager, next, jumper"
        background
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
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
