<template>
  <el-dialog v-model="visible" class="jzpx-stock-dialog" title="库存列表" width="90vw" top="5vh" append-to-body destroy-on-close>
    <div class="stock-dialog-content">
      <div class="stock-toolbar">
        <el-button type="primary" @click="handleImport">引入</el-button>

        <div class="flex-1"></div>

        <div class="filter-item">
          <span class="filter-label">血液品种</span>
          <el-select v-model="bloodProduct" class="product-select" placeholder="请选择" clearable>
            <el-option v-for="item in bloodProductOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </div>

        <div class="filter-item">
          <span class="filter-label">ABO血型</span>
          <el-select v-model="aboBloodTypeName" class="blood-type-select" placeholder="请选择" clearable>
            <el-option v-for="item in aboBloodTypeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </div>

        <div class="filter-item">
          <span class="filter-label">RhD血型</span>
          <el-select v-model="rhdBloodTypeName" class="blood-type-select" placeholder="请选择" clearable>
            <el-option v-for="item in rhdBloodTypeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </div>

        <div class="filter-item">
          <span class="filter-label">Rh表型</span>
          <el-select v-model="rhPhenotype" class="phenotype-select" placeholder="请选择" clearable>
            <el-option v-for="item in rhPhenotypeOptions" :key="item" :label="item" :value="item" />
          </el-select>
        </div>

        <el-input v-model="keyword" class="!w-[240px]" placeholder="请输入或扫描血袋号/产品码" clearable>
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
      </div>

      <div class="stock-table-wrapper">
        <ShowTable
          :columns="stockColumns"
          :data="visibleStockRows"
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
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const keyword = ref("");
const bloodProduct = ref("");
const aboBloodTypeName = ref("");
const rhdBloodTypeName = ref("");
const rhPhenotype = ref("");
const selectedRows = ref([]);

const bloodProductOptions = ["去白细胞悬浮红细胞", "病毒灭活冰冻血浆", "单采血小板"];
const aboBloodTypeOptions = ["A型", "B型", "AB型", "O型"];
const rhdBloodTypeOptions = ["阳性", "阴性"];
const rhPhenotypeOptions = ["CCDee", "CcDee", "ccDEE"];

const stockRows = ref([
  {
    id: 1,
    bagCode: "0291126012606",
    componentCode: "P0065V00",
    bloodName: "去白细胞悬浮红细胞 100ML",
    rhPhenotype: "",
    aboBloodTypeName: "A型",
    rhdBloodTypeName: "阳性",
    price: "460",
    bloodVolume: "2",
    bloodUnitName: "U",
    expiryTime: "2026-04-03 13:01",
    preparationTime: "2026-04-03 13:01",
    bagTemperature: "",
    bloodSourceName: "",
    aboRecheck: ""
  },
  {
    id: 2,
    bagCode: "0291126012607",
    componentCode: "P0065V00",
    bloodName: "去白细胞悬浮红细胞 100ML",
    rhPhenotype: "",
    aboBloodTypeName: "A型",
    rhdBloodTypeName: "阳性",
    price: "460",
    bloodVolume: "2",
    bloodUnitName: "U",
    expiryTime: "2026-04-03 13:01",
    preparationTime: "2026-04-03 13:01",
    bagTemperature: "",
    bloodSourceName: "",
    aboRecheck: ""
  },
  {
    id: 3,
    bagCode: "0291126012608",
    componentCode: "P0065V00",
    bloodName: "去白细胞悬浮红细胞 100ML",
    rhPhenotype: "",
    aboBloodTypeName: "A型",
    rhdBloodTypeName: "阳性",
    price: "460",
    bloodVolume: "2",
    bloodUnitName: "U",
    expiryTime: "2026-04-03 13:01",
    preparationTime: "2026-04-03 13:01",
    bagTemperature: "",
    bloodSourceName: "",
    aboRecheck: ""
  },
  {
    id: 4,
    bagCode: "0291126012609",
    componentCode: "P0065V00",
    bloodName: "去白细胞悬浮红细胞 100ML",
    rhPhenotype: "",
    aboBloodTypeName: "A型",
    rhdBloodTypeName: "阳性",
    price: "460",
    bloodVolume: "2",
    bloodUnitName: "U",
    expiryTime: "2026-04-03 13:01",
    preparationTime: "2026-04-03 13:01",
    bagTemperature: "",
    bloodSourceName: "",
    aboRecheck: ""
  },
  {
    id: 5,
    bagCode: "0291126012610",
    componentCode: "P0065V00",
    bloodName: "去白细胞悬浮红细胞 100ML",
    rhPhenotype: "",
    aboBloodTypeName: "A型",
    rhdBloodTypeName: "阳性",
    price: "460",
    bloodVolume: "2",
    bloodUnitName: "U",
    expiryTime: "2026-04-03 13:01",
    preparationTime: "2026-04-03 13:01",
    bagTemperature: "",
    bloodSourceName: "",
    aboRecheck: ""
  },
  {
    id: 6,
    bagCode: "0291126012611",
    componentCode: "P0065V00",
    bloodName: "去白细胞悬浮红细胞 100ML",
    rhPhenotype: "",
    aboBloodTypeName: "A型",
    rhdBloodTypeName: "阳性",
    price: "460",
    bloodVolume: "2",
    bloodUnitName: "U",
    expiryTime: "2026-04-03 13:01",
    preparationTime: "2026-04-03 13:01",
    bagTemperature: "",
    bloodSourceName: "",
    aboRecheck: ""
  },
  {
    id: 7,
    bagCode: "0291126012612",
    componentCode: "P0065V00",
    bloodName: "去白细胞悬浮红细胞 100ML",
    rhPhenotype: "",
    aboBloodTypeName: "A型",
    rhdBloodTypeName: "阳性",
    price: "460",
    bloodVolume: "2",
    bloodUnitName: "U",
    expiryTime: "2026-04-03 13:01",
    preparationTime: "2026-04-03 13:01",
    bagTemperature: "",
    bloodSourceName: "",
    aboRecheck: ""
  }
]);

const stockColumns = [
  { prop: "bagCode", label: "血袋号", minWidth: 150 },
  { prop: "componentCode", label: "产品码", minWidth: 120 },
  { prop: "bloodName", label: "血液名称", minWidth: 260, showOverflowTooltip: false },
  { prop: "rhPhenotype", label: "Rh表型", minWidth: 100 },
  { prop: "aboBloodTypeName", label: "ABO", minWidth: 80 },
  { prop: "rhdBloodTypeName", label: "RhD", minWidth: 80 },
  { prop: "price", label: "价格", minWidth: 90 },
  { prop: "bloodVolume", label: "血量", minWidth: 80 },
  { prop: "bloodUnitName", label: "单位", minWidth: 80 },
  { prop: "expiryTime", label: "失效时间", minWidth: 160 },
  { prop: "preparationTime", label: "制备时间", minWidth: 160 },
  { prop: "bagTemperature", label: "血袋温度", minWidth: 100 },
  { prop: "bloodSourceName", label: "血液来源", minWidth: 130 },
  { prop: "aboRecheck", label: "ABO血型复检", minWidth: 130 }
];

// 根据筛选项和血袋号/产品码过滤静态库存数据。
const visibleStockRows = computed(() => {
  const searchKeyword = keyword.value.trim();
  return stockRows.value.filter((row) => {
    if (bloodProduct.value && row.bloodName.indexOf(bloodProduct.value) == -1) return false;
    if (aboBloodTypeName.value && row.aboBloodTypeName != aboBloodTypeName.value) return false;
    if (rhdBloodTypeName.value && row.rhdBloodTypeName != rhdBloodTypeName.value) return false;
    if (rhPhenotype.value && row.rhPhenotype != rhPhenotype.value) return false;
    if (searchKeyword && row.bagCode.indexOf(searchKeyword) == -1 && row.componentCode.indexOf(searchKeyword) == -1) return false;
    return true;
  });
});

// 记录库存表格当前勾选的数据。
const handleSelectionChange = (rows) => {
  selectedRows.value = rows;
};

// 静态页面先完成选择反馈，后续接入库存引入接口时沿用当前选中数据。
const handleImport = () => {
  if (!selectedRows.value.length) return ElMessage.warning("请选择要引入的血袋");
  ElMessage.success(`已选择 ${selectedRows.value.length} 袋血液`);
  visible.value = false;
};

// 打开库存弹窗并恢复默认筛选条件。
const open = () => {
  keyword.value = "";
  bloodProduct.value = "";
  aboBloodTypeName.value = "";
  rhdBloodTypeName.value = "";
  rhPhenotype.value = "";
  selectedRows.value = [];
  visible.value = true;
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
  height: 70vh;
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
