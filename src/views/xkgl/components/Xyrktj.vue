<script setup>
import { ref } from "vue";
import dayjs from "dayjs";
import { ArrowLeft, ArrowRight, Calendar, CaretBottom } from "@element-plus/icons-vue";
import { useDicts } from "@/hooks/useDicts";

const { dicts } = useDicts(["blood_category", "blood_abo_type", "blood_rhd_type"]);

const activeTab = ref("detail");
const dateRange = ref(["2025/09/09", "2025/09/16"]);
const bloodCategory = ref("");
const aboType = ref("");
const rhdType = ref("");
const bloodStatus = ref("");
const pageSize = ref(20);
const currentPage = ref(52);

// 入库明细静态数据，用于还原页面视觉结构。
const detailRows = ref([
  {
    bloodName: "辐照悬浮去白细胞红细胞 1.5U",
    bloodCode: "0291125015946",
    productCode: "P0065V00",
    abo: "A型",
    rhd: "阳性",
    volume: "1.5U",
    inboundTime: "2026-01-01 12:00",
    expiryTime: "2028-01-01 12:00",
    operator: "迪丽热巴",
    temperature: "6.0",
    status: "在库"
  },
  {
    bloodName: "去白细胞悬浮红细胞 1.5U",
    bloodCode: "红细胞",
    productCode: "U",
    abo: "200",
    rhd: "7",
    volume: "",
    inboundTime: "",
    expiryTime: "",
    operator: "",
    temperature: "",
    status: "已出库"
  },
  {
    bloodName: "滤白解冻红细胞 1.5U",
    bloodCode: "红细胞",
    productCode: "U",
    abo: "200",
    rhd: "7",
    volume: "",
    inboundTime: "",
    expiryTime: "",
    operator: "",
    temperature: "",
    status: "已发血"
  },
  {
    bloodName: "洗涤红细胞 1.5U",
    bloodCode: "红细胞",
    productCode: "U",
    abo: "200",
    rhd: "7",
    volume: "",
    inboundTime: "",
    expiryTime: "",
    operator: "",
    temperature: "",
    status: "已回收"
  },
  {
    bloodName: "冰冻解冻去甘油红细胞 1.5U",
    bloodCode: "红细胞",
    productCode: "U",
    abo: "200",
    rhd: "7",
    volume: "",
    inboundTime: "",
    expiryTime: "",
    operator: "",
    temperature: "",
    status: "已销毁"
  },
  {
    bloodName: "解冻红细胞 1.5U",
    bloodCode: "红细胞",
    productCode: "U",
    abo: "200",
    rhd: "7",
    volume: "",
    inboundTime: "",
    expiryTime: "",
    operator: "",
    temperature: "",
    status: ""
  }
]);

// 入库报表静态分组数据，使用多级表头还原血型统计布局。
const reportRows = ref([
  {
    category: "红细胞",
    bloodName: "辐照去白细胞悬浮红细胞 1U",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: false
  },
  {
    category: "",
    bloodName: "辐照去白细胞悬浮红细胞 2U",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: false
  },
  {
    category: "",
    bloodName: "辐照去白细胞悬浮红细胞 1.5U",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: false
  },
  {
    category: "",
    bloodName: "合计",
    aPositive: 6,
    aNegative: 0,
    bPositive: 3,
    bNegative: 0,
    abPositive: 6,
    abNegative: 0,
    oPositive: 6,
    oNegative: 0,
    totalVolume: 31,
    totalCount: 12,
    amount: "2970.00",
    isTotal: true
  },
  {
    category: "血浆",
    bloodName: "病毒灭活冰冻血浆 70ML",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: false
  },
  {
    category: "",
    bloodName: "病毒灭活冰冻血浆 80ML",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: false
  },
  {
    category: "",
    bloodName: "病毒灭活冰冻血浆 90ML",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: false
  },
  {
    category: "",
    bloodName: "合计",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: true
  },
  {
    category: "冷沉淀",
    bloodName: "冷沉淀凝血因子 0.75U",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: false
  },
  {
    category: "",
    bloodName: "冷沉淀凝血因子 1U",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: false
  },
  {
    category: "",
    bloodName: "合计",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: true
  },
  {
    category: "血小板",
    bloodName: "单采少白细胞的血小板 1治疗量",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: false
  },
  {
    category: "",
    bloodName: "合计",
    aPositive: 2,
    aNegative: 0,
    bPositive: 1,
    bNegative: 0,
    abPositive: 2,
    abNegative: 0,
    oPositive: 2,
    oNegative: 0,
    totalVolume: 7,
    totalCount: 4,
    amount: "990.00",
    isTotal: true
  }
]);

const handleSearch = () => {
  currentPage.value = 1;
};

const handleReset = () => {
  dateRange.value = ["2025/09/09", "2025/09/16"];
  bloodCategory.value = "";
  aboType.value = "";
  rhdType.value = "";
  bloodStatus.value = "";
  currentPage.value = 1;
};

const handleExport = () => {
  return true;
};
</script>

<template>
  <div class="blood-inbound-statistics">
    <el-tabs v-model="activeTab" class="statistics-tabs">
      <el-tab-pane label="入库明细" name="detail" />
      <el-tab-pane label="入库报表" name="report" />
    </el-tabs>

    <div class="filter-bar">
      <span class="filter-label">入库时间</span>
      <div>
        <el-date-picker
          v-model="dateRange"
          class="date-range"
          type="daterange"
          range-separator="-"
          format="YYYY/MM/DD"
          value-format="YYYY/MM/DD"
          :prefix-icon="Calendar"
        />
      </div>
      <span class="filter-label">血液大类</span>
      <el-select v-model="bloodCategory" class="filter-select" placeholder="请选择" clearable>
        <el-option v-for="item in dicts.blood_category" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <span class="filter-label">ABO血型</span>
      <el-select v-model="aboType" class="filter-select" placeholder="请选择" clearable>
        <el-option v-for="item in dicts.blood_abo_type" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <span class="filter-label">RhD血型</span>
      <el-select v-model="rhdType" class="filter-select" placeholder="请选择" clearable>
        <el-option v-for="item in dicts.blood_rhd_type" :key="item.value" :label="item.name" :value="item.value" />
      </el-select>
      <span v-if="activeTab == 'detail'" class="filter-label">血袋状态</span>
      <el-select v-if="activeTab == 'detail'" v-model="bloodStatus" class="filter-select status-select" placeholder="请选择" clearable>
        <el-option label="在库" value="在库" />
        <el-option label="已出库" value="已出库" />
        <el-option label="已发血" value="已发血" />
      </el-select>
      <el-button type="primary" class="query-button" @click="handleSearch">查询</el-button>
      <el-button class="reset-button" @click="handleReset">重置</el-button>
      <el-button class="export-button" @click="handleExport">导出</el-button>
    </div>

    <div v-if="activeTab == 'detail'" class="table-wrap detail-table-wrap">
      <el-table :data="detailRows" border class="statistics-table" height="100%">
        <el-table-column type="index" label="序号" width="48" />
        <el-table-column prop="bloodName" label="血袋名称" min-width="220" show-overflow-tooltip />
        <el-table-column prop="bloodCode" label="血袋号" min-width="138" />
        <el-table-column prop="productCode" label="产品码" min-width="106" />
        <el-table-column prop="abo" label="ABO血型" min-width="108" />
        <el-table-column prop="rhd" label="RhD血型" min-width="108" />
        <el-table-column prop="volume" label="血量" min-width="86" />
        <el-table-column prop="inboundTime" label="入库时间" min-width="134" />
        <!-- 失效时间展示到分，与登记时的选择精度保持一致。 -->
        <el-table-column prop="expiryTime" label="失效时间" min-width="134">
          <template #default="{ row }">{{ row.expiryTime && dayjs(row.expiryTime).format("YYYY-MM-DD HH:mm") }}</template>
        </el-table-column>
        <el-table-column prop="operator" label="入库人" min-width="94" />
        <el-table-column prop="temperature" label="温度" min-width="70" />
        <el-table-column prop="status" label="血袋状态" min-width="92" />
      </el-table>
    </div>

    <div v-else class="table-wrap report-table-wrap">
      <el-table
        :data="reportRows"
        border
        class="statistics-table report-table"
        height="100%"
        :row-class-name="({ row }) => (row.isTotal ? 'report-total-row' : '')"
      >
        <el-table-column prop="category" label="血液大类" width="100" align="center" />
        <el-table-column prop="bloodName" label="血液名称" width="174" show-overflow-tooltip />
        <el-table-column label="血量" align="center">
          <el-table-column label="A型" align="center">
            <el-table-column prop="aPositive" label="阳性" min-width="54" align="center" />
            <el-table-column prop="aNegative" label="阴性" min-width="54" align="center" />
          </el-table-column>
          <el-table-column label="B型" align="center">
            <el-table-column prop="bPositive" label="阳性" min-width="54" align="center" />
            <el-table-column prop="bNegative" label="阴性" min-width="54" align="center" />
          </el-table-column>
          <el-table-column label="AB型" align="center">
            <el-table-column prop="abPositive" label="阳性" min-width="54" align="center" />
            <el-table-column prop="abNegative" label="阴性" min-width="54" align="center" />
          </el-table-column>
          <el-table-column label="O型" align="center">
            <el-table-column prop="oPositive" label="阳性" min-width="54" align="center" />
            <el-table-column prop="oNegative" label="阴性" min-width="54" align="center" />
          </el-table-column>
        </el-table-column>
        <el-table-column label="总计" align="center">
          <el-table-column prop="totalVolume" label="血量" min-width="72" align="center" />
          <el-table-column prop="totalCount" label="袋数" min-width="72" align="center" />
          <el-table-column prop="amount" label="金额" min-width="90" align="center" />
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
.blood-inbound-statistics {
  position: relative;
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

.statistics-tabs {
  flex-shrink: 0;
  height: 38px;
}

.statistics-tabs :deep(.el-tabs__header) {
  margin: 0;
}

.statistics-tabs :deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background: #edf0f5;
}

.statistics-tabs :deep(.el-tabs__item) {
  height: 38px;
  padding: 0 28px;
  color: #4b5563;
  font-size: 14px;
}

.statistics-tabs :deep(.el-tabs__item.is-active) {
  color: #1268dd;
  font-weight: 600;
}

.statistics-tabs :deep(.el-tabs__active-bar) {
  height: 2px;
  background: #1268dd;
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

.filter-label {
  color: #374151;
  line-height: 32px;
}

.date-range {
  width: 150px;
}

.filter-select {
  width: 124px;
}

.status-select {
  width: 126px;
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

.statistics-table {
  width: 100%;
  color: #263445;
  font-size: 12px;
}

.statistics-table :deep(.el-table__inner-wrapper::before) {
  background: #e5e7eb;
}

.statistics-table :deep(th.el-table__cell) {
  height: 32px;
  padding: 0;
  color: #334155;
  background: #f2f5f9;
  font-weight: 600;
}

.statistics-table :deep(td.el-table__cell) {
  height: 32px;
  padding: 0;
}

.statistics-table :deep(.cell) {
  padding: 0 8px;
  line-height: 20px;
  white-space: nowrap;
}

.report-table :deep(th.el-table__cell) {
  height: 31px;
}

.report-table :deep(td.el-table__cell) {
  height: 30px;
}

.report-table :deep(.report-total-row td.el-table__cell) {
  background: #fff3ed;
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

@media (max-width: 1450px) {
  .filter-bar {
    gap: 5px;
  }

  .filter-select,
  .status-select {
    width: 106px;
  }
}
</style>
