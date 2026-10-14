<template>
  <el-dialog v-model="visible" class="jzpx-stock-dialog" title="库存列表" width="90vw" top="5vh" append-to-body destroy-on-close>
    <div class="stock-dialog-content">
      <div class="stock-toolbar">
        <el-button type="primary" @click="handleImport">引入</el-button>

        <div class="flex-1"></div>

        <div class="filter-item">
          <span class="filter-label">血液品种</span>
          <searchSelectVal
            v-model="bloodProductId"
            class="product-select"
            placeholder="请选择"
            clearable
            :httpFn="getBloodProductPage"
            :sendData="{ status: 1 }"
            :defaults="bloodProductDefaults"
            label="bloodProduct"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            @change="handleSearch"
          />
        </div>

        <div class="filter-item">
          <span class="filter-label">ABO血型</span>
          <el-select v-model="aboBloodType" class="blood-type-select" placeholder="请选择" clearable @change="handleSearch">
            <el-option v-for="item in dicts.blood_abo_type" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
        </div>

        <div class="filter-item">
          <span class="filter-label">RhD血型</span>
          <el-select v-model="rhdBloodType" class="blood-type-select" placeholder="请选择" clearable @change="handleSearch">
            <el-option v-for="item in dicts.blood_rhd_type" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
        </div>

        <div class="filter-item">
          <span class="filter-label">Rh表型</span>
          <el-select v-model="rhPhenotype" class="phenotype-select" placeholder="请选择" clearable @change="handleSearch">
            <el-option v-for="item in dicts.blood_rh_phenotype" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
        </div>

        <el-input v-model="keyword" class="!w-[240px]" placeholder="请输入或扫描血袋号/产品码" clearable @keyup.enter="handleSearch" @clear="handleSearch">
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>

      <div class="stock-table-wrapper">
        <ShowTable
          ref="tableRef"
          :columns="stockColumns"
          :get-list-api="getListApi"
          :pagination-is-show="false"
          :index-type="true"
          :is-show-selection="true"
          @handleSelectionChange="handleSelectionChange"
        />
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, ref } from "vue";
import dayjs from "dayjs";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { useDicts } from "@/hooks/useDicts";
import { addCrossMatchingBloodBags, getCrossMatchingInventoryList } from "@/api/server/xkgl/bloodCrossMatching";
import { getBloodProductPage } from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";

const emits = defineEmits(["imported"]);
const visible = ref(false);
const keyword = ref("");
const bloodApplyId = ref("");
const bloodProductId = ref("");
const bloodProductName = ref("");
const aboBloodType = ref("");
const rhdBloodType = ref("");
const rhPhenotype = ref("");
const selectedRows = ref([]);
const tableRef = ref();
const { dicts } = useDicts(["blood_abo_type", "blood_rhd_type", "blood_rh_phenotype"]);

// 为默认血液品种提供下拉选项，确保回显详情接口返回的品种名称。
const bloodProductDefaults = computed(() => {
  if (!bloodProductId.value) return [];
  return [{ id: bloodProductId.value, bloodProduct: bloodProductName.value }];
});

const stockColumns = [
  { prop: "bagCode", label: "血袋号", minWidth: 150 },
  { prop: "componentCode", label: "产品码", minWidth: 120 },
  { prop: "bloodName", label: "血液名称", minWidth: 260, showOverflowTooltip: false },
  { prop: "rhPhenotypeName", label: "Rh表型", minWidth: 100 },
  { prop: "aboBloodTypeName", label: "ABO", minWidth: 80 },
  { prop: "rhdBloodTypeName", label: "RhD", minWidth: 80 },
  { prop: "price", label: "价格", minWidth: 90 },
  { prop: "bloodVolume", label: "血量", minWidth: 80 },
  { prop: "bloodUnitName", label: "单位", minWidth: 80 },
  // 失效时间仅展示到分，保留接口原值。
  { prop: "expiryTime", label: "失效时间", minWidth: 160, format: (row) => row.expiryTime && dayjs(row.expiryTime).format("YYYY-MM-DD HH:mm") },
  // 制备时间仅展示到分，保留接口原值。
  { prop: "preparationTime", label: "制备时间", minWidth: 160, format: (row) => row.preparationTime && dayjs(row.preparationTime).format("YYYY-MM-DD HH:mm") },
  {
    prop: "bagTemperature",
    label: "血袋温度",
    minWidth: 100,
    format: (row) => (row.bagTemperature || row.bagTemperature == 0 ? `${row.bagTemperature}°C` : "")
  },
  { prop: "bloodSourceName", label: "血液来源", minWidth: 130 },
  { prop: "aboRecheckName", label: "ABO血型复检", minWidth: 130 },
  { prop: "rhdRecheckName", label: "RhD血型复检", minWidth: 130 },
  { prop: "antiRbcAntibodyName", label: "抗红细胞抗体", minWidth: 140 },
  { prop: "recheckOperatorName", label: "复检人", minWidth: 100 },
  { prop: "recheckTime", label: "复检时间", minWidth: 160 },
  { prop: "inboundNo", label: "入库单号", minWidth: 130 },
  { prop: "inboundOperatorName", label: "入库人", minWidth: 100 },
  { prop: "inboundTime", label: "入库时间", minWidth: 160 },
  { prop: "remark", label: "备注", minWidth: 120 }
];

// 按接口字段查询库存，血袋号和产品码仅对接口返回结果做本地检索。
const getListApi = async () => {
  const res = await getCrossMatchingInventoryList({
    aboBloodType: aboBloodType.value,
    rhdBloodType: rhdBloodType.value,
    rhPhenotype: rhPhenotype.value,
    bloodProductId: bloodProductId.value
  });
  const searchKeyword = keyword.value.trim();
  if (!searchKeyword) return res;
  return {
    ...res,
    data: res.data.filter((row) => row.bagCode.indexOf(searchKeyword) != -1 || row.componentCode.indexOf(searchKeyword) != -1)
  };
};

// 重新查询库存并清空已选血袋。
const handleSearch = () => {
  selectedRows.value = [];
  tableRef.value?.elTableRef?.clearSelection?.();
  tableRef.value?.getList?.();
};

// 记录库存表格当前勾选的数据。
const handleSelectionChange = (rows) => {
  selectedRows.value = rows;
};

// 提交选中血袋号，将库存血袋引入当前交叉配血申请单。
const handleImport = async () => {
  if (!selectedRows.value.length) return ElMessage.warning("请选择要引入的血袋");
  if (!bloodApplyId.value) return ElMessage.warning("当前未选择输血申请单");

  await addCrossMatchingBloodBags({
    bloodApplyId: bloodApplyId.value,
    bagCodes: selectedRows.value.map((row) => row.bagCode)
  });

  emits("imported");
  ElMessage.success(`成功引入 ${selectedRows.value.length} 袋血液`);
  visible.value = false;
};

// 打开库存弹窗并根据当前患者信息初始化筛选条件。
const open = (options) => {
  keyword.value = "";
  bloodApplyId.value = options.bloodApplyId;
  bloodProductId.value = options.bloodProductId;
  bloodProductName.value = options.bloodProductName;
  aboBloodType.value = options.aboBloodType;
  rhdBloodType.value = options.rhdBloodType;
  rhPhenotype.value = "";
  selectedRows.value = [];
  visible.value = true;
  nextTick(() => tableRef.value?.getList?.());
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.jzpx-stock-dialog :deep(.el-dialog) {
  overflow: hidden;
  border-radius: 8px;
}

.jzpx-stock-dialog :deep(.el-dialog__header) {
  margin-right: 0;
  padding: 16px 20px 12px;
  border-bottom: 1px solid #e6e6e6;
}

.jzpx-stock-dialog :deep(.el-dialog__title) {
  color: rgba(0, 0, 0, 0.9);
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.jzpx-stock-dialog :deep(.el-dialog__headerbtn) {
  top: 16px;
  right: 20px;
}

.jzpx-stock-dialog :deep(.el-dialog__body) {
  display: flex;
  height: 68vh;
  min-height: 0;
  padding: 16px 20px 20px;
  overflow: hidden;
}

.stock-dialog-content {
  display: flex;
  min-width: 0;
  min-height: 0;
  height: calc(100vh - 20vh);
  flex: 1;
  flex-direction: column;
  font-family: "PingFang SC", sans-serif;
}

.stock-toolbar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding-bottom: 16px;
  min-width: 0;
}

.stock-toolbar :deep(.el-button) {
  height: 32px;
  margin: 0;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
}

.stock-toolbar :deep(.el-button--primary) {
  background: #3562ec;
  border-color: #3562ec;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.filter-label {
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
}

.product-select {
  width: 210px;
}

.blood-type-select {
  width: 140px;
}

.phenotype-select {
  width: 150px;
}

.stock-keyword {
  min-width: 240px;
  flex: 1;
}

.stock-toolbar :deep(.el-input__wrapper),
.stock-toolbar :deep(.el-select__wrapper) {
  min-height: 32px;
  border-radius: 4px;
}

.stock-toolbar :deep(.el-input__inner),
.stock-toolbar :deep(.el-select__selected-item) {
  font-size: 14px;
}

.stock-table-wrapper {
  display: flex;
  min-width: 0;
  min-height: 0;
  flex: 1;
  overflow: hidden;
  border: 1px solid #e7e7e7;
  border-radius: 4px;
}

.stock-table-wrapper :deep(.el-table) {
  color: #303133;
  font-size: 14px;
}

.stock-table-wrapper :deep(.el-table th.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  background: #f3f6fc;
  color: rgba(0, 0, 0, 0.9);
  font-weight: 400;
  text-align: left;
}

.stock-table-wrapper :deep(.el-table td.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  color: rgba(0, 0, 0, 0.9);
}

.stock-table-wrapper :deep(.el-table td.el-table__cell),
.stock-table-wrapper :deep(.el-table th.el-table__cell.is-leaf) {
  border-right: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
}
</style>
