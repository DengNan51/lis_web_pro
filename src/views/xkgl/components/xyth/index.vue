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
        <el-select v-model="queryForm.returnStatus" placeholder="请选择" clearable>
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>

      <div class="query-item blood-type-query">
        <span class="query-label">血液成分</span>
        <el-select v-model="queryForm.componentCode" placeholder="请选择" clearable>
          <el-option v-for="item in bloodProducts" :key="item.code" :label="item.bloodProduct" :value="item.code" />
        </el-select>
      </div>

      <div class="query-item report-date-query">
        <span class="query-label">上报日期</span>
        <el-date-picker
          v-model="queryForm.dateRange"
          type="daterange"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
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
      <ShowTable
        ref="tableRef"
        class="return-table"
        :columns="columns"
        :get-list-api="getListApi"
        :highlight-current-row="true"
        :index-type="true"
        :pagination-is-show="true"
        :page-size="20"
        row-key="id"
        @handle-current-change="handleCurrentChange"
        @handle-row-click="handleRowClick"
      >
        <template #operation="{ row }">
          <el-button type="primary" link @click.stop="handleOpenDetailDialog(row)">查看详情</el-button>
        </template>
        <template #returnStatus="{ row }">
          <el-tag :type="getStatusTagType(row.returnStatus)" effect="light" size="small">{{ getStatusName(row) }}</el-tag>
        </template>
      </ShowTable>
    </section>

    <XythAddDialog ref="addDialogRef" @saved="handleSaved" />
    <XythAuditDialog ref="auditDialogRef" @audited="handleAudited" />
    <XythDetailDialog ref="detailDialogRef" />
    <XythEditDialog ref="editDialogRef" @saved="handleEditSaved" />
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { Delete, DocumentChecked, EditPen, Plus, Refresh, Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import { getBloodReturnPage } from "@/api/server/xkgl/bloodReturn";
import { getEnabledBloodProductList } from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";
import { useDicts } from "@/hooks/useDicts";
import XythAuditDialog from "./XythAuditDialog.vue";
import XythAddDialog from "./XythAddDialog.vue";
import XythDetailDialog from "./XythDetailDialog.vue";
import XythEditDialog from "./XythEditDialog.vue";

const tableRef = ref();
const { dicts } = useDicts(["blood_abo_type", "blood_rhd_type", "blood_product_unit"]);
const bloodProducts = ref([]);
const statusOptions = [
  { label: "待审批", value: 0 },
  { label: "已驳回", value: 2 },
  { label: "已审批", value: 1 }
];
const queryForm = ref({
  returnStatus: "",
  componentCode: "",
  dateRange: [],
  keyword: ""
});

// 根据接口状态码展示状态名称。
const getStatusName = (item) => {
  const statusNameMap = {
    0: "待审批",
    1: "已审批",
    2: "已驳回"
  };
  return item.returnStatusName || statusNameMap[item.returnStatus];
};

// 根据血库字典编码展示字典名称。
const getDictName = (dict, value) => dict?.find((item) => item.value == value)?.name || value;

// 组装分页接口请求参数，字段与 BloodReturnPageDTO 保持一致。
const getPageParams = (params = {}) => {
  const dateRange = queryForm.value.dateRange || [];
  return {
    pageNum: params.pageNum || 1,
    pageSize: params.pageSize || 20,
    keyword: queryForm.value.keyword,
    returnStatus: queryForm.value.returnStatus,
    componentCode: queryForm.value.componentCode,
    startDate: dateRange[0],
    endDate: dateRange[1]
  };
};

// ShowTable 的分页查询函数，直接返回接口字段和分页结构。
const getListApi = (params = {}) => getBloodReturnPage(getPageParams(params));

// 加载启用的血液品种，编码用于接口筛选，名称用于页面展示。
const getBloodProducts = async () => {
  const res = await getEnabledBloodProductList();
  bloodProducts.value = res.data;
};

// 将血量单位编码转换为列表展示名称。
const getBloodUnitName = (row) => getDictName(dicts.value.blood_product_unit, row.bloodUnit);

// 将 ABO 编码转换为列表展示名称。
const getAboBloodTypeName = (row) => getDictName(dicts.value.blood_abo_type, row.aboBloodType);

// 将 RhD 编码转换为列表展示名称。
const getRhdBloodTypeName = (row) => getDictName(dicts.value.blood_rhd_type, row.rhdBloodType);

// 根据接口状态展示对应标签颜色。
const getStatusTagType = (status) => {
  if (status == 1 || status == "已审批" || status == "已审核") return "success";
  if (status == 2 || status == "已驳回") return "danger";
  return "warning";
};

const columns = [
  { prop: "operation", label: "操作", width: 110, align: "center", showOverflowTooltip: false },
  { prop: "returnStatus", label: "状态", width: 90, align: "center", showOverflowTooltip: false },
  { prop: "bagCode", label: "血袋号", width: 150 },
  { prop: "componentCode", label: "产品码", width: 150 },
  { prop: "bloodName", label: "血液品种", width: 190 },
  { prop: "bloodVolume", label: "血量", width: 70, align: "center" },
  { prop: "bloodUnit", label: "单位", width: 70, align: "center", format: getBloodUnitName },
  { prop: "aboBloodType", label: "ABO", width: 78, align: "center", format: getAboBloodTypeName },
  { prop: "rhdBloodType", label: "Rh", width: 78, align: "center", format: getRhdBloodTypeName },
  { prop: "expiryTime", label: "失效时间", width: 160 },
  { prop: "returnReasonName", label: "退回原因", width: 140 },
  { prop: "returnRemark", label: "退回说明", width: 220 },
  { prop: "reportOperatorName", label: "上报人", width: 100 },
  { prop: "reportTime", label: "上报时间", width: 160 },
  { prop: "auditOpinion", label: "审核意见", width: 180 }
];

const addDialogRef = ref();
const auditDialogRef = ref();
const detailDialogRef = ref();
const editDialogRef = ref();
const currentRow = ref();

// 通过子组件暴露的方法打开新增退回弹窗。
const handleOpenAddDialog = () => {
  addDialogRef.value?.open?.();
};

// 查询按钮将 ShowTable 当前页恢复到第一页。
const handleSearch = () => {
  tableRef.value?.getList?.({}, true);
};

// 重置筛选条件并恢复默认分页。
const handleReset = () => {
  queryForm.value = {
    returnStatus: "",
    componentCode: "",
    dateRange: [],
    keyword: ""
  };
  tableRef.value?.getList?.({}, true);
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
  auditDialogRef.value?.open?.(getDialogRow(row));
};

// 打开当前行详情弹窗。
const handleOpenDetailDialog = (row) => {
  detailDialogRef.value?.open?.(getDialogRow(row));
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
  editDialogRef.value?.open?.(getDialogRow(row));
};

// 将接口列表字段转换为原型弹窗字段，弹窗暂不接入保存类接口。
const getDialogRow = (row) => ({
  ...row,
  bloodBagNo: row.bagCode,
  productCode: row.componentCode,
  bloodType: row.bloodName,
  volume: row.bloodVolume,
  unit: getBloodUnitName(row),
  abo: getAboBloodTypeName(row),
  rh: getRhdBloodTypeName(row),
  returnReason: row.returnReasonName,
  returnDescription: row.returnRemark,
  reporter: row.reportOperatorName,
  reportDate: row.reportTime,
  status: getStatusName(row)
});

// 按当前对象回写原型交互后的当前行数据。
const updateCurrentRow = (data) => {
  if (!currentRow.value) return;
  Object.assign(currentRow.value, data);
};

// 审核通过后更新状态和审核意见。
const handleAudited = (auditForm) => {
  updateCurrentRow({ returnStatus: 1, returnStatusName: "已审批", auditOpinion: auditForm.auditOpinion });
  ElMessage.success("审批成功");
};

// 修改确认后回写当前记录。
const handleEditSaved = (editForm) => {
  updateCurrentRow(editForm);
  ElMessage.success("修改成功");
};

// 新增弹窗保存后重新查询接口列表。
const handleSaved = () => {
  tableRef.value?.getList?.({}, true);
};

onMounted(() => {
  getBloodProducts();
});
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

@media (max-width: 1380px) {
  .query-panel {
    gap: 12px;
  }

  .keyword-query {
    width: 250px;
  }
}
</style>
