<template>
  <div class="unstored-content">
    <div class="unstored-toolbar">
      <div class="unstored-actions flex gap-2">
        <el-button type="primary" @click="handleOpenEntryDialog">入库登记</el-button>
        <el-button type="success" @click="handleConfirmInbound">确认入库</el-button>
        <el-button type="primary" plain @click="handleEdit">编辑</el-button>
        <el-button type="danger" plain @click="handleRemove">删除</el-button>
        <el-button plain @click="showImportDialog = true">导入</el-button>
        <el-button plain @click="handleDownloadTemplate">模板下载</el-button>
      </div>

      <el-input
        v-model="keyword"
        class="w-[250px]"
        placeholder="请输入血液品种/献血码/成分码"
        :suffix-icon="Search"
        clearable
        aria-label="血液品种/献血码/成分码"
        @keyup.enter="refreshTable(true)"
        @change="refreshTable(true)"
      />
    </div>

    <div class="unstored-table-wrap">
      <ShowTable
        :columns="columns"
        ref="tableRef"
        :get-list-api="getListApi"
        :is-loading="true"
        :is-show-selection="true"
        :selection-width="40"
        :index-type="true"
        :pagination-is-show="true"
        row-key="id"
        @handleSelectionChange="handleSelectionChange"
      >
        <template #rhdBloodType="{ row }">
          <span :class="{ 'is-negative': getRhdBloodTypeName(row) == '阴性' }">{{ getRhdBloodTypeName(row) }}</span>
        </template>
      </ShowTable>
    </div>

    <DialogXyrkRk ref="entryDialogRef" @saved="refreshTable" />
    <DialogXyrkEdit ref="editDialogRef" @saved="refreshTable" />
    <DictImport v-model="showImportDialog" model-name="导入" @import="handleImport" />
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import DictImport from "@/components/DictImport/index.vue";
import DialogXyrkRk from "@/views/xkgl/components/xyrk/Dialog_xyrk_rk.vue";
import DialogXyrkEdit from "@/views/xkgl/components/xyrk/Dialog_xyrk_edit.vue";
import {
  confirmBloodInbound,
  getBloodInboundPendingPage,
  downloadBloodInboundTemplate,
  importBloodInbound,
  removeBloodInbound
} from "@/api/server/xkgl/xyrk/bloodInbound";

const props = defineProps({
  dicts: {
    type: Object,
    required: true
  },
  bloodProducts: {
    type: Array,
    required: true
  }
});

const tableRef = ref(null);
const entryDialogRef = ref(null);
const editDialogRef = ref(null);
const keyword = ref("");
const selectedRows = ref([]);
const showImportDialog = ref(false);

// 根据字典编码获取列表展示名称。
const getDictName = (dict, value) => dict.find((item) => item.value == value)?.name;
// 将血液品种编码转换为列表展示名称。
const getBloodProductName = (row) => props.bloodProducts.find((item) => item.code == row.bloodProduct)?.bloodProduct;
// 将血量单位编码转换为列表展示名称。
const getBloodUnitName = (row) => getDictName(props.dicts.blood_product_unit, row.bloodUnit);
// 将 ABO 血型编码转换为列表展示名称。
const getAboBloodTypeName = (row) => getDictName(props.dicts.blood_abo_type, row.aboBloodType);
// 将 RhD 血型编码转换为列表展示名称。
const getRhdBloodTypeName = (row) => getDictName(props.dicts.blood_rhd_type, row.rhdBloodType);
// 将血液来源编码转换为列表展示名称。
const getBloodSourceName = (row) => getDictName(props.dicts.blood_source, row.bloodSource);

// 调用入库登记弹窗暴露的 open 方法。
const handleOpenEntryDialog = () => entryDialogRef.value?.open?.();

// 根据 ShowTable 传入的分页参数查询未入库数据。
const getListApi = (params = {}) => {
  return getBloodInboundPendingPage({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    keyword: keyword.value
  });
};

// 查询条件变化时刷新列表并回到第一页。
const refreshTable = (reset = false) => {
  tableRef.value?.getList?.({ keyword: keyword.value }, reset);
  selectedRows.value = [];
};

// 保存当前选中的未入库记录。
const handleSelectionChange = (rows) => {
  selectedRows.value = rows || [];
};

// 编辑选中的未入库数据，只允许单条记录进入编辑弹窗。
const handleEdit = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning("请选择要编辑的数据");
    return;
  }
  if (selectedRows.value.length > 1) {
    ElMessage.warning("编辑时只能选择一条数据");
    return;
  }
  editDialogRef.value?.open?.(selectedRows.value[0]);
};

// 批量确认选中的未入库数据。
const handleConfirmInbound = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning("请选择要确认入库的数据");
    return;
  }
  await confirmBloodInbound({ ids: selectedRows.value.map((row) => row.id) });
  ElMessage.success("确认入库成功");
  tableRef.value?.elTableRef?.clearSelection?.();
  refreshTable(true);
};

// 批量删除选中的未入库数据。
const handleRemove = async () => {
  if (!selectedRows.value.length) {
    ElMessage.warning("请选择要删除的数据");
    return;
  }
  const confirmed = await ElMessageBox.confirm(`确认删除选中的 ${selectedRows.value.length} 条血液入库数据吗？`, "删除确认", {
    type: "warning",
    confirmButtonText: "删除",
    cancelButtonText: "取消"
  }).catch(() => false);
  if (!confirmed) return;
  await removeBloodInbound({ ids: selectedRows.value.map((row) => row.id) });
  ElMessage.success("删除成功");
  tableRef.value?.elTableRef?.clearSelection?.();
  refreshTable(true);
};

// 上传 Excel 文件并刷新未入库列表。
const handleImport = async (file) => {
  const formData = new FormData();
  formData.append("file", file);
  await importBloodInbound(formData);
  ElMessage.success("导入成功");
  refreshTable(true);
};

// 下载血液入库导入模板。
const handleDownloadTemplate = () => downloadBloodInboundTemplate({}, "血液入库导入模板");

onMounted(() => tableRef.value?.getList?.());

// Keep the Figma column order and widths so the existing table wrapper owns horizontal scrolling.
const columns = [
  { prop: "donationCode", label: "献血码", minWidth: 136 },
  { prop: "componentCode", label: "成分码", minWidth: 100 },
  { prop: "bloodProduct", label: "血液品种", minWidth: 153, format: getBloodProductName },
  { prop: "bloodVolume", label: "血量", minWidth: 63 },
  { prop: "bloodUnit", label: "单位", minWidth: 69, format: getBloodUnitName },
  { prop: "aboBloodType", label: "ABO", minWidth: 100, format: getAboBloodTypeName },
  { prop: "rhdBloodType", label: "RhD", minWidth: 100, format: getRhdBloodTypeName },
  { prop: "price", label: "价格", minWidth: 100 },
  { prop: "bloodTypeCode", label: "血型码", minWidth: 100 },
  { prop: "expiryCode", label: "失效码", minWidth: 100 },
  { prop: "expiryTime", label: "失效时间", minWidth: 157 },
  { prop: "preparationTime", label: "制备时间", minWidth: 157 },
  // 表格展示时给血袋温度补充摄氏度单位。
  { prop: "bagTemperature", label: "血袋温度", minWidth: 100, format: (row) => (row.bagTemperature || row.bagTemperature == 0 ? `${row.bagTemperature}°C` : "") },
  { prop: "bloodSource", label: "血液来源", minWidth: 100, format: getBloodSourceName },
  { prop: "remark", label: "备注", minWidth: 100 }
];
</script>

<style scoped lang="scss">
.unstored-content {
  display: flex;
  min-height: 0;
  flex: 1 1 auto;
  flex-direction: column;
  padding: 8px 12px 0;
  overflow: hidden;
}

.unstored-toolbar {
  display: flex;
  height: 32px;
  flex-shrink: 0;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.unstored-actions {
  display: flex;
  align-items: center;
}

.unstored-actions :deep(.el-button) {
  margin-left: 0;
}

.unstored-search {
  position: relative;
  display: block;
  width: 251px;
  height: 32px;
  flex-shrink: 0;
}

.unstored-table-wrap {
  min-height: 0;
  flex: 1 1 auto;
  margin-top: 8px;
  overflow: hidden;
}

.unstored-table {
  width: 100%;
  height: 100%;
}

.unstored-table :deep(.el-table) {
  width: 100%;
  height: 100%;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 14px;
}

.unstored-table :deep(.el-table__inner-wrapper::before) {
  background: #e7e7e7;
}

.unstored-table :deep(.el-table th.el-table__cell),
.unstored-table :deep(.el-table td.el-table__cell) {
  height: 40px;
  padding: 0;
  border-right-color: #e7e7e7;
  border-bottom-color: #e7e7e7;
}

.unstored-table :deep(.el-table th.el-table__cell) {
  background: #f3f3f3;
  font-weight: 600;
}

.unstored-table :deep(.el-table th.el-table__cell .cell),
.unstored-table :deep(.el-table td.el-table__cell .cell) {
  box-sizing: border-box;
  padding: 0 12px;
  overflow: hidden;
  line-height: 22px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.unstored-table :deep(.el-table-column--selection .cell) {
  padding: 0;
  text-align: center;
}

.unstored-table :deep(.el-table__body tr) {
  height: 40px;
}

.unstored-table :deep(.el-table__body-wrapper .el-scrollbar__wrap) {
  overflow-x: auto;
}

.unstored-table :deep(.el-table__body-wrapper .el-scrollbar__bar.is-horizontal) {
  height: 6px;
}

.unstored-table :deep(.el-table__body-wrapper .el-scrollbar__thumb) {
  background: #bfc4cd;
}

.is-negative {
  color: #d54941;
}

</style>
