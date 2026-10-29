<template>
  <div class="inventory-page">
    <div class="filter-bar flex-wrap">
      <div class="filter-group">
        <span class="filter-label">血袋状态</span>
        <el-select
          v-model="query.bagStatus"
          class="filter-control"
          placeholder="请选择"
          multiple
          collapse-tags
          collapse-tags-tooltip
          @change="handleSearch"
        >
          <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>
      <div class="filter-group">
        <span class="filter-label">交叉类型</span>
        <el-select v-model="query.crossType" class="filter-control" placeholder="请选择" clearable @change="handleSearch">
          <el-option v-for="item in crossTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>
      <div class="filter-group date-group">
        <span class="filter-label">入库日期</span>
        <el-date-picker
          v-model="query.dateRange"
          class="filter-control"
          type="daterange"
          value-format="YYYY-MM-DD"
          format="YYYY-MM-DD"
          range-separator="~"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          @change="handleSearch"
        />
      </div>
      <div class="filter-group">
        <span class="filter-label">血液大类</span>
        <el-select v-model="query.category" class="filter-control" placeholder="请选择" clearable @change="handleSearch">
          <el-option v-for="item in categoryOptions" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </div>
      <div class="filter-group">
        <span class="filter-label abo-label">ABO血型</span>
        <el-select v-model="query.abo" class="filter-control" placeholder="请选择" clearable @change="handleSearch">
          <el-option v-for="item in aboOptions" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </div>
      <el-input
        v-model="query.keyword"
        class="w-[250px]"
        placeholder="请输入血液名称/入库单号/献血码/成分码"
        :suffix-icon="Search"
        clearable
        size="small"
        @keyup.enter="handleSearch"
      />

      <el-checkbox-group v-model="query.checked" class="status-checkboxes" @change="handleSearch">
        <el-checkbox label="已复检" value="已复检" />
        <el-checkbox label="已过期" value="已过期" />
        <el-checkbox label="RhD阴性" value="RhD阴性" />
      </el-checkbox-group>
      <div class="filter-actions flex gap-2">
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <div class="toolbar flex gap-2">
      <el-button type="primary" @click="openBloodInfoEdit">血袋信息修改</el-button>
      <el-button type="primary" @click="openBloodTypeReview">血型复检</el-button>
      <el-button class="danger-button" @click="handleDelete">删除</el-button>
      <el-button class="plain-button" @click="openBloodTracking">血袋跟踪</el-button>
      <el-button class="plain-button" @click="handleExport">导出</el-button>
    </div>

    <div class="table-panel">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :get-list-api="getListApi"
        :pagination-is-show="true"
        :index-type="true"
        :page-size="20"
        :highlight-current-row="true"
        row-key="id"
        @handle-current-change="handleCurrentChange"
      >
        <template #bloodName="{ row }">
          <div class="blood-name-cell">
            <el-tag v-if="row.recheckInconsistent == 1" type="danger" effect="dark" size="small" class="blood-tag">复检不一致</el-tag>
            <el-tag v-if="row.antiRbcAntibodyPositive == 1" type="danger" effect="dark" size="small" class="blood-tag">抗红细胞抗体阳性</el-tag>
            <el-tag v-if="row.transferredOut == 1" type="success" effect="dark" size="small" class="blood-tag">调出</el-tag>
            <el-tag v-if="row.transferredIn == 1" type="primary" effect="dark" size="small" class="blood-tag">调入</el-tag>
            <span>{{ row.bloodName }}</span>
          </div>
        </template>
        <template #expiryTime="{ row }">
          <!-- 失效时间仅展示到分，预警颜色仍使用接口状态。 -->
          <span :class="{ 'expiry-time-expired': row.expired == 1, 'expiry-time-warning': row.expired != 1 && row.expiryWarning == 1 }">{{ row.expiryTime && dayjs(row.expiryTime).format("YYYY-MM-DD HH:mm") }}</span>
        </template>
      </ShowTable>
    </div>

    <BloodBagTrackingDialog ref="bloodTrackingDialogRef" />
    <BloodBagInfoEditDialog ref="bloodInfoEditDialogRef" :blood-data="selectedBloodData" @saved="handleDialogSaved" />
    <BloodTypeReviewDialog ref="bloodTypeReviewDialogRef" @saved="handleDialogSaved" @go-return="handleGoReturn" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import dayjs from "dayjs";
import { Search } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useDicts } from "@/hooks/useDicts";
import { deleteBloodInventory, exportBloodInventory, getBloodInventoryPage } from "@/api/server/xkgl/bloodInventory";
import ShowTable from "@/components/showTable/index.vue";
import BloodBagInfoEditDialog from "./BloodBagInfoEditDialog.vue";
import BloodBagTrackingDialog from "./BloodBagTrackingDialog.vue";
import BloodTypeReviewDialog from "./BloodTypeReviewDialog.vue";

const emit = defineEmits(["go-return"]);
const tableRef = ref();
const selectedRows = ref([]);
const selectedBloodData = ref({});
const { dicts } = useDicts(["blood_category", "blood_abo_type"]);

const statusOptions = [
  { value: 0, label: "库存" },
  { value: 1, label: "已出库" },
  { value: 2, label: "已发血" },
  { value: 3, label: "已回收" },
  { value: 4, label: "已消耗" },
  { value: 5, label: "已退回" },
  { value: 6, label: "已删除" }
  // { value: 7, label: "库存锁定" }
];
// 交叉类型传枚举编码，与血液品种维护保持一致。
const crossTypeOptions = [
  { value: "1", label: "交叉类" },
  { value: "2", label: "非交叉类" }
];
const categoryOptions = computed(() => dicts.value.blood_category);
const aboOptions = computed(() => dicts.value.blood_abo_type);

// ShowTable 使用的表格列配置，宽度与 Figma 设计稿保持一致。
const columns = [
  { prop: "bloodName", label: "血液名称", minWidth: 355 },
  { prop: "bagStatusName", label: "血袋状态", minWidth: 100 },
  { prop: "bagCode", label: "献血码", minWidth: 153 },
  { prop: "componentCode", label: "产品码", minWidth: 93 },
  { prop: "bloodVolume", label: "血量", minWidth: 69 },
  { prop: "bloodUnitName", label: "单位", minWidth: 68 },
  { prop: "aboBloodTypeName", label: "ABO", minWidth: 69 },
  { prop: "rhdBloodTypeName", label: "RhD", minWidth: 65 },
  { prop: "price", label: "价格", minWidth: 100 },
  // 制备时间仅展示到分，保留接口原值。
  { prop: "preparationTime", label: "制备时间", minWidth: 150, format: (row) => row.preparationTime && dayjs(row.preparationTime).format("YYYY-MM-DD HH:mm") },
  { prop: "expiryTime", label: "失效时间", minWidth: 154 },
  { prop: "inboundOperatorName", label: "入库人", minWidth: 71 },
  { prop: "inboundTime", label: "入库时间", minWidth: 163 },
  { prop: "inboundNo", label: "入库单号", minWidth: 108 },
  { prop: "bloodSourceName", label: "血液来源", minWidth: 132 },
  {
    prop: "bagTemperature",
    label: "血袋温度",
    minWidth: 143,
    format: (row) => (row.bagTemperature || row.bagTemperature == 0 ? `${row.bagTemperature}°C` : "")
  },
  { prop: "aboRecheckName", label: "ABO血型复检", minWidth: 143 },
  { prop: "rhdRecheckName", label: "RhD血型复检", minWidth: 143 },
  { prop: "rhPhenotypeName", label: "Rh表型", minWidth: 100 },
  { prop: "antiRbcAntibodyName", label: "抗红细胞抗体", minWidth: 143 },
  { prop: "recheckOperatorName", label: "复检人", minWidth: 143 },
  { prop: "recheckTime", label: "复检时间", minWidth: 74 },
  { prop: "outOperatorName", label: "出库人", minWidth: 74 },
  { prop: "outTime", label: "出库时间", minWidth: 74 },
  { prop: "remark", label: "备注", minWidth: 100 }
];

// 创建库存查询条件，首次进入不限制入库日期。
const createQuery = () => ({
  bagStatus: [0],
  crossType: "",
  dateRange: [],
  category: "",
  abo: "",
  keyword: "",
  checked: []
});

const query = ref(createQuery());

const bloodTrackingDialogRef = ref();
const bloodInfoEditDialogRef = ref();
const bloodTypeReviewDialogRef = ref();

// 生成接口要求的入库日期参数。
const getDateRangeParams = () => {
  if (!query.value.dateRange?.length) return {};
  return {
    startDate: dayjs(query.value.dateRange[0]).startOf("day").format("YYYY-MM-DD HH:mm:ss"),
    endDate: dayjs(query.value.dateRange[1]).endOf("day").format("YYYY-MM-DD HH:mm:ss")
  };
};

// 将页面筛选条件转换为库存查询参数。
const getQueryParams = (params = {}) => {
  const data = {
    pageNum: params.pageNum || 1,
    pageSize: params.pageSize || 20,
    bagStatus: query.value.bagStatus,
    crossType: query.value.crossType,
    bloodCategory: query.value.category,
    aboBloodType: query.value.abo,
    keyword: query.value.keyword,
    ...getDateRangeParams()
  };
  if (query.value.checked.includes("已复检")) data.rechecked = true;
  if (query.value.checked.includes("已过期")) data.expired = true;
  if (query.value.checked.includes("RhD阴性")) data.rhdNegative = true;
  return data;
};

// 请求当前筛选条件下的库存数据。
const getListApi = (params = {}) => {
  return getBloodInventoryPage(getQueryParams(params));
};

// 查询当前筛选条件下的库存数据。
const handleSearch = () => {
  tableRef.value?.getList?.({}, true);
};

// 重置筛选条件并重新查询库存。
const handleReset = () => {
  query.value = createQuery();
  handleSearch();
};

// 保存当前点击的库存血袋。
const handleCurrentChange = (row) => {
  selectedRows.value = row ? [row] : [];
  selectedBloodData.value = row || {};
};

// 清空当前行，避免操作完成后继续使用旧数据。
const clearSelection = () => {
  selectedRows.value = [];
  selectedBloodData.value = {};
  tableRef.value?.elTableRef?.setCurrentRow();
};

// 获取单个选中的血袋，编辑和跟踪操作不允许多选。
const getSingleSelectedRow = (message) => {
  if (!selectedRows.value.length) {
    ElMessage.warning(message);
    return;
  }
  if (selectedRows.value.length > 1) {
    ElMessage.warning("该操作只能选择一个血袋");
    return;
  }
  return selectedRows.value[0];
};

// 批量删除选中的库存血袋。
const handleDelete = async () => {
  if (!selectedRows.value.length) return ElMessage.warning("请选择要删除的血袋");
  const confirmed = await ElMessageBox.confirm(`确认删除选中的 ${selectedRows.value.length} 个血袋吗？`, "删除确认", {
    type: "warning",
    confirmButtonText: "确认删除",
    cancelButtonText: "取消"
  })
    .then(() => true)
    .catch(() => false);
  if (!confirmed) return;
  await deleteBloodInventory({ ids: selectedRows.value.map((item) => item.id) });
  ElMessage.success("删除成功");
  clearSelection();
  tableRef.value?.getList?.();
};

// 导出当前筛选条件下的库存数据。
const handleExport = () => {
  exportBloodInventory(getQueryParams({ pageNum: 1, pageSize: 20 }));
};

// 打开血袋跟踪弹窗，时间线数据由弹窗组件统一维护。
const openBloodTracking = () => {
  const row = getSingleSelectedRow("请选择要查看跟踪记录的血袋");
  if (!row) return;
  bloodTrackingDialogRef.value.open(row);
};

// 打开血袋信息修改弹窗。
const openBloodInfoEdit = () => {
  const row = getSingleSelectedRow("请选择要修改的血袋");
  if (!row) return;
  selectedBloodData.value = row;
  bloodInfoEditDialogRef.value.open(row);
};

// 打开血型复检弹窗并查询独立复检列表。
const openBloodTypeReview = () => {
  bloodTypeReviewDialogRef.value.open();
};

// 弹窗保存成功后刷新库存列表。
const handleDialogSaved = () => {
  clearSelection();
  tableRef.value?.getList?.();
};

// 将复检弹窗的立即处理操作继续传递给库存管理根组件。
const handleGoReturn = () => emit("go-return");

onMounted(() => {
  tableRef.value?.getList?.();
});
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
}

.toolbar {
  display: flex;
  flex: 0 0 32px;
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

.expiry-time-expired {
  color: #f56c6c;
}

.expiry-time-warning {
  color: #e6a23c;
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
