<template>
  <div class="return-page">
    <section class="page-toolbar">
      <div class="toolbar-actions flex gap-2">
        <el-button type="primary" :icon="Plus" @click="handleOpenAddDialog">新增退回</el-button>
        <el-button type="primary" plain :icon="DocumentChecked" @click="handleOpenAuditDialog">审批</el-button>
        <el-button type="primary" plain :icon="EditPen" @click="handleOpenEditDialog">修改</el-button>
        <el-button type="danger" plain :icon="Delete" @click="handleVoid">作废</el-button>
      </div>
    </section>

    <section class="query-panel">
      <div class="query-item status-query">
        <span class="query-label">状态</span>
        <el-select v-model="queryForm.status" placeholder="请选择" clearable>
          <el-option v-for="item in statusOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </div>

      <div class="query-item blood-type-query">
        <span class="query-label">血液成分</span>
        <el-select v-model="queryForm.bloodType" placeholder="请选择" clearable>
          <el-option v-for="item in bloodTypeOptions" :key="item" :label="item" :value="item" />
        </el-select>
      </div>

      <div class="query-item report-date-query">
        <span class="query-label">上报日期</span>
        <el-date-picker
          v-model="queryForm.dateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          format="YYYY/MM/DD"
          range-separator="至"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
        />
      </div>

      <el-input v-model="queryForm.keyword" class="keyword-query" placeholder="请输入出库单/入库单/献血码/成分码" :suffix-icon="Search" clearable />
      <div class="query-actions flex gap-2">
        <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
        <el-button :icon="Refresh" @click="handleReset">重置</el-button>
      </div>
    </section>

    <section class="table-panel">
      <el-table
        class="return-table"
        :data="pagedRows"
        height="100%"
        border
        highlight-current-row
        @current-change="handleCurrentChange"
        @row-click="handleRowClick"
      >
        <el-table-column prop="serialNumber" label="序号" width="64" align="center" />
        <el-table-column label="操作" width="110" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click.stop="handleOpenDetailDialog(row)">查看详情</el-button>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" effect="light" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="bloodBagNo" label="血袋号" width="150" />
        <el-table-column prop="productCode" label="产品码" width="150" />
        <el-table-column prop="bloodType" label="血液品种" width="190" />
        <el-table-column prop="volume" label="血量" width="70" align="center" />
        <el-table-column prop="unit" label="单位" width="70" align="center" />
        <el-table-column prop="abo" label="ABO" width="78" align="center" />
        <el-table-column prop="rh" label="Rh" width="78" align="center" />
        <el-table-column prop="expiryTime" label="失效时间" width="160" />
        <el-table-column prop="returnReason" label="退回原因" width="140" />
        <el-table-column prop="returnDescription" label="退回说明" width="220" />
        <el-table-column prop="reporter" label="上报人" width="100" />
        <el-table-column prop="reportDate" label="上报时间" width="160" />
        <el-table-column prop="auditOpinion" label="审核意见" width="180" />
        <el-table-column prop="auditor" label="审核人" width="100" />
        <el-table-column prop="auditTime" label="审核时间" width="160" />
      </el-table>
    </section>

    <footer class="pagination-bar">
      <el-pagination
        background
        :current-page="currentPage"
        :page-size="pageSize"
        :page-sizes="[20, 50, 100]"
        :pager-count="7"
        :total="filteredRows.length"
        layout="total, sizes, prev, pager, next, jumper"
        @current-change="handlePageChange"
        @size-change="handlePageSizeChange"
      />
    </footer>

    <XythAddDialog ref="addDialogRef" @saved="handleSaved" />
    <XythAuditDialog ref="auditDialogRef" @audited="handleAudited" />
    <XythDetailDialog ref="detailDialogRef" />
    <XythEditDialog ref="editDialogRef" @saved="handleEditSaved" />
  </div>
</template>

<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import { Delete, DocumentChecked, EditPen, Plus, Refresh, Search } from "@element-plus/icons-vue";
import XythAuditDialog from "./XythAuditDialog.vue";
import XythAddDialog from "./XythAddDialog.vue";
import XythDetailDialog from "./XythDetailDialog.vue";
import XythEditDialog from "./XythEditDialog.vue";

const statusOptions = ["待审批", "已驳回", "已作废", "已审批"];
const bloodTypeOptions = ["去白细胞悬浮红细胞", "冰冻血浆", "单采血小板", "冷沉淀凝血因子"];
const queryForm = ref({
  status: "",
  bloodType: "",
  dateRange: ["2025-08-09", "2025-09-09"],
  keyword: ""
});
const currentPage = ref(1);
const pageSize = ref(20);

// 静态页面使用原型中的示例记录展示表格结构。
const rows = ref([
  {
    serialNumber: 1,
    status: "待审批",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    volume: "2",
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    expiryTime: "2026-04-03 13:01",
    returnReason: "临床未使用",
    returnDescription: "患者用血计划调整",
    reporter: "张艳",
    reportDate: "2025-09-09 13:01",
    auditOpinion: ""
  },
  {
    serialNumber: 2,
    status: "待审批",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    volume: "2",
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    expiryTime: "2026-04-03 13:01",
    returnReason: "临床未使用",
    returnDescription: "患者用血计划调整",
    reporter: "张艳",
    reportDate: "2025-09-09 13:01",
    auditOpinion: ""
  },
  {
    serialNumber: 3,
    status: "已驳回",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    volume: "2",
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    expiryTime: "2026-04-03 13:01",
    returnReason: "临床未使用",
    returnDescription: "患者用血计划调整",
    reporter: "张艳",
    reportDate: "2025-08-12 08:30",
    auditOpinion: "信息完整，审核通过"
  },
  {
    serialNumber: 4,
    status: "已作废",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    volume: "2",
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    expiryTime: "2026-04-03 13:01",
    returnReason: "临床未使用",
    returnDescription: "患者用血计划调整",
    reporter: "张艳",
    reportDate: "2025-09-09 13:01",
    auditOpinion: "信息完整，审核通过"
  },
  {
    serialNumber: 5,
    status: "已审批",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    volume: "2",
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    expiryTime: "2026-04-03 13:01",
    returnReason: "临床未使用",
    returnDescription: "患者用血计划调整",
    reporter: "张艳",
    reportDate: "2025-09-09 13:01",
    auditOpinion: "信息完整，审核通过"
  },
  {
    serialNumber: 6,
    status: "已审批",
    bloodBagNo: "0291126012606",
    productCode: "0291126012606",
    bloodType: "去白细胞悬浮红细胞",
    volume: "2",
    unit: "U",
    abo: "AB型",
    rh: "阳性",
    expiryTime: "2026-04-03 13:01",
    returnReason: "临床未使用",
    returnDescription: "患者用血计划调整",
    reporter: "张艳",
    reportDate: "2025-09-09 13:01",
    auditOpinion: "信息完整，审核通过"
  }
]);

// 根据查询条件筛选静态列表数据。
const filteredRows = computed(() => {
  const { status, bloodType, dateRange, keyword } = queryForm.value;
  return rows.value.filter((row) => {
    if (status && row.status != status) return false;
    if (bloodType && row.bloodType != bloodType) return false;
    if (keyword && ![row.bloodBagNo, row.productCode].some((item) => item && String(item).includes(keyword))) return false;
    if (dateRange && dateRange.length == 2 && dateRange[0] && dateRange[1] && row.reportDate) {
      const reportDate = row.reportDate.slice(0, 10);
      if (reportDate < dateRange[0] || reportDate > dateRange[1]) return false;
    }
    return true;
  });
});

// 根据当前页和分页大小生成表格数据。
const pagedRows = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  return filteredRows.value.slice(start, start + pageSize.value);
});

// 根据原型状态展示对应颜色。
const getStatusTagType = (status) => {
  if (status == "已审批" || status == "已审核") return "success";
  if (status == "已驳回") return "danger";
  if (status == "已作废") return "info";
  return "warning";
};

const addDialogRef = ref();
const auditDialogRef = ref();
const detailDialogRef = ref();
const editDialogRef = ref();
const currentRow = ref();

// 通过子组件暴露的方法打开新增退回弹窗。
const handleOpenAddDialog = () => {
  addDialogRef.value?.open?.();
};

// 查询按钮将当前页恢复到第一页。
const handleSearch = () => {
  currentPage.value = 1;
};

// 重置筛选条件并恢复默认分页。
const handleReset = () => {
  queryForm.value = {
    status: "",
    bloodType: "",
    dateRange: ["2025-08-09", "2025-09-09"],
    keyword: ""
  };
  currentPage.value = 1;
  pageSize.value = 20;
};

// 切换当前页。
const handlePageChange = (page) => {
  currentPage.value = page;
};

// 切换每页数量并回到第一页。
const handlePageSizeChange = (size) => {
  pageSize.value = size;
  currentPage.value = 1;
};

// 同步表格当前行，供审核和修改按钮使用。
const handleCurrentChange = (row) => {
  currentRow.value = row || null;
};

const handleRowClick = (row) => {
  currentRow.value = row;
};

// 校验当前是否已选中记录。
const getCurrentRow = () => {
  if (!currentRow.value) {
    ElMessage.warning("请选择一条记录");
    return null;
  }
  return currentRow.value;
};

// 打开审核弹窗并回填当前行。
const handleOpenAuditDialog = () => {
  const row = getCurrentRow();
  if (!row) return;
  auditDialogRef.value?.open?.(row);
};

// 打开当前行详情弹窗。
const handleOpenDetailDialog = (row) => {
  detailDialogRef.value?.open?.(row);
};

// 将当前选中记录标记为作废。
const handleVoid = () => {
  const row = getCurrentRow();
  if (!row) return;
  updateCurrentRow({ status: "已作废" });
  ElMessage.success("作废成功");
};

// 打开修改弹窗并回填当前行。
const handleOpenEditDialog = () => {
  const row = getCurrentRow();
  if (!row) return;
  editDialogRef.value?.open?.(row);
};

// 按当前对象回写审核或修改后的静态列表数据。
const updateCurrentRow = (data) => {
  const index = rows.value.findIndex((item) => item == currentRow.value);
  if (index < 0) return;
  rows.value[index] = { ...rows.value[index], ...data };
  currentRow.value = rows.value[index];
};

// 审核通过后更新状态和审核意见。
const handleAudited = (auditForm) => {
  updateCurrentRow({ status: "已审批", auditOpinion: auditForm.auditOpinion });
  ElMessage.success("审批成功");
};

// 修改确认后回写当前记录。
const handleEditSaved = (editForm) => {
  updateCurrentRow(editForm);
  ElMessage.success("修改成功");
};

// 当前没有血液退回保存接口，先把确认数据回填到原型列表中。
const handleSaved = (returnForm) => {
  rows.value.unshift({
    serialNumber: 0,
    status: "待审批",
    bloodBagNo: returnForm.bloodBagNo,
    productCode: returnForm.productCode,
    bloodType: returnForm.bloodType,
    volume: returnForm.volume,
    unit: returnForm.unit,
    abo: returnForm.abo,
    rh: returnForm.rh,
    expiryTime: returnForm.expiryTime,
    inboundTime: returnForm.inboundTime,
    bloodSource: returnForm.bloodSource,
    returnReason: returnForm.returnReason,
    returnDescription: returnForm.returnDescription,
    reporter: returnForm.reporter,
    reportDate: returnForm.reportDate,
    auditOpinion: "",
    auditor: "",
    auditTime: ""
  });
  rows.value = rows.value.map((item, index) => ({ ...item, serialNumber: index + 1 }));
};
</script>

<style scoped lang="scss">
.return-page {
  display: flex;
  width: 100%;
  height: 100%;
  min-width: 1120px;
  flex-direction: column;
  overflow: hidden;
  background: #fff;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
}

.page-toolbar,
.query-panel {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  box-sizing: border-box;
}

.page-toolbar {
  justify-content: space-between;
  padding: 12px 16px 8px;
}

.toolbar-actions,
.query-actions {
  display: flex;
  align-items: center;
}

.toolbar-actions :deep(.el-button),
.query-actions :deep(.el-button) {
  margin-left: 0;
}

.query-panel {
  gap: 18px;
  min-height: 58px;
  padding: 10px 16px;
  border-top: 1px solid #eef0f4;
  border-bottom: 1px solid #e5e7eb;
  background: #f8fafc;
}

.query-item {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
}

.status-query {
  width: 210px;
}

.blood-type-query {
  width: 240px;
}

.report-date-query {
  width: 340px;
}

.query-label {
  flex-shrink: 0;
  color: rgba(0, 0, 0, 0.72);
  font-size: 14px;
  line-height: 22px;
  white-space: nowrap;
}

.query-item :deep(.el-select),
.query-item :deep(.el-date-editor) {
  min-width: 0;
  flex: 1;
}

.keyword-query {
  width: 300px;
}

.query-panel :deep(.el-input__wrapper),
.query-panel :deep(.el-select__wrapper) {
  min-height: 32px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #d9dce3 inset;
}

.table-panel {
  min-height: 0;
  flex: 1;
  padding: 10px 16px 0;
  overflow: hidden;
}

.return-table {
  width: 100%;
  height: 100%;
  font-size: 14px;
}

.return-table :deep(.el-table) {
  color: rgba(0, 0, 0, 0.9);
}

.return-table :deep(.el-table th.el-table__cell) {
  height: 42px;
  padding: 0 12px;
  color: rgba(0, 0, 0, 0.72);
  font-weight: 600;
  background: #f3f5f8;
}

.return-table :deep(.el-table td.el-table__cell) {
  height: 42px;
  padding: 0 12px;
}

.return-table :deep(.el-table .cell) {
  padding: 0;
  line-height: 22px;
  white-space: nowrap;
}

.pagination-bar {
  display: flex;
  flex-shrink: 0;
  justify-content: flex-end;
  padding: 12px 16px 16px;
}

.pagination-bar :deep(.el-pagination) {
  width: 100%;
}

.pagination-bar :deep(.el-pagination .el-pagination__total) {
  margin-right: auto;
  color: rgba(0, 0, 0, 0.55);
}

@media (max-width: 1380px) {
  .query-panel {
    gap: 12px;
  }

  .keyword-query {
    width: 250px;
  }
}
</style>
