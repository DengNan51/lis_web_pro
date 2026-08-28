<template>
  <div class="stored-content">
    <div class="stored-toolbar">
      <div class="stored-toolbar-left flex gap-2">
        <label class="stored-filter">
          <span class="stored-filter-label">血液品种</span>
          <searchSelectVal
            v-model="bloodType"
            class="stored-select"
            placeholder="全部"
            clearable
            :httpFn="getBloodProductPage"
            :sendData="{ status: 1 }"
            label="bloodProduct"
            value="code"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            aria-label="血液品种"
            @change="handleSearch"
          />
        </label>

        <label class="stored-filter">
          <span class="stored-filter-label">入库日期</span>
          <el-date-picker v-model="dateRange" class="stored-date-input" style="" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" clearable aria-label="入库日期" @change="handleSearch" />
        </label>

        <el-input v-model="keyword" class="w-[200px]" placeholder="请输入入库单号/献血码/成分码" :suffix-icon="Search" clearable aria-label="入库单号/献血码/成分码" @keyup.enter="handleSearch" @change="handleSearch" />

        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <el-button type="primary" plain @click="handleExport">导出</el-button>
      </div>

    </div>

    <div class="stored-table-wrap">
      <ShowTable ref="tableRef" class="" :columns="columns" :get-list-api="getListApi" :is-loading="true" :index-type="true" :pagination-is-show="true" row-key="id">
        <template #rhdBloodType="{ row }">
          <span :class="{ 'is-negative': getRhdBloodTypeName(row) == '阴性' }">{{ getRhdBloodTypeName(row) }}</span>
        </template>
      </ShowTable>
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref } from "vue";
import dayjs from "dayjs";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { exportBloodInboundConfirmed, getBloodInboundConfirmedPage } from "@/api/server/xkgl/xyrk/bloodInbound";
import { getBloodProductPage } from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";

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
// 已入库查询条件。
const bloodType = ref("");
// 获取入库日期默认值，按当天范围查询。
const getTodayDate = () => dayjs().format("YYYY-MM-DD");
const dateRange = ref([getTodayDate(), getTodayDate()]);
const keyword = ref("");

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

// 请求接口时将入库日期转换为完整的时分秒格式。
const getDateRangeParams = () => {
  if (!dateRange.value?.length) {
    return {};
  }

  return {
    startDate: dayjs(dateRange.value[0]).startOf("day").format("YYYY-MM-DD HH:mm:ss"),
    endDate: dayjs(dateRange.value[1]).endOf("day").format("YYYY-MM-DD HH:mm:ss")
  };
};

// 根据 ShowTable 传入的分页参数查询已入库数据。
const getListApi = (params = {}) => {
  return getBloodInboundConfirmedPage({
    pageNum: params.pageNum,
    pageSize: params.pageSize,
    ...getDateRangeParams(),
    bloodProduct: bloodType.value,
    keyword: keyword.value
  });
};

// 按当前筛选条件刷新已入库列表。
const handleSearch = () => {
  tableRef.value?.getList?.({}, true);
};

// 清空筛选条件并刷新列表。
const handleReset = () => {
  bloodType.value = "";
  dateRange.value = [getTodayDate(), getTodayDate()];
  keyword.value = "";
  handleSearch();
};

// 导出当前筛选条件下的已入库数据。
const handleExport = () => {
  exportBloodInboundConfirmed({
    pageNum: 1,
    pageSize: 20,
    ...getDateRangeParams(),
    bloodProduct: bloodType.value,
    keyword: keyword.value
  });
};

onMounted(() => {
  tableRef.value?.getList?.();
});

// 已入库页按当前页面紧凑风格收敛列宽，同时保留原字段顺序。
const columns = [
  { prop: "inboundNo", label: "入库单号", minWidth: 138 },
  { prop: "donationCode", label: "献血码", minWidth: 136 },
  { prop: "componentCode", label: "成分码", minWidth: 100 },
  { prop: "bloodProduct", label: "血液成分", minWidth: 153, format: getBloodProductName },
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
  { prop: "inboundOperatorName", label: "入库人", minWidth: 100 },
  { prop: "inboundTime", label: "入库时间", minWidth: 157 },
  { prop: "remark", label: "备注", minWidth: 100 }
];
</script>

<style scoped lang="scss">
.stored-content {
  display: flex;
  min-height: 0;
  flex: 1 1 auto;
  flex-direction: column;
  padding: 8px 12px 0;
  overflow: hidden;
}

.stored-toolbar {
  display: flex;
  min-width: 0;
  min-height: 32px;
  flex-shrink: 0;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.stored-toolbar-left {
  display: flex;
  align-items: center;
}

.stored-toolbar-left {
  min-width: 0;
  flex: 1 1 auto;
  align-content: flex-start;
  flex-wrap: wrap;
  overflow: visible;
}

.stored-filter {
  display: flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
}

.stored-filter-label {
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}

.stored-select,
.stored-date-input,
.stored-search {
  position: relative;
  display: block;
  height: 32px;
}

.stored-select {
  width: 132px;
}

.stored-date-input {
  flex: 0 0 180px;
}

.stored-search {
  width: 251px;
  flex: 0 0 251px;
}

.stored-toolbar-left :deep(.el-button) {
  margin-left: 0;
}

.stored-table-wrap {
  min-height: 0;
  flex: 1 1 auto;
  margin-top: 8px;
  overflow: hidden;
}

.stored-table {
  width: 100%;
  height: 100%;
}

.stored-table :deep(.el-table) {
  width: 100%;
  height: 100%;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 14px;
}

.stored-table :deep(.el-table__inner-wrapper::before) {
  background: #e7e7e7;
}

.stored-table :deep(.el-table th.el-table__cell),
.stored-table :deep(.el-table td.el-table__cell) {
  height: 40px;
  padding: 0;
  border-right-color: #e7e7e7;
  border-bottom-color: #e7e7e7;
}

.stored-table :deep(.el-table th.el-table__cell) {
  background: #f3f3f3;
  font-weight: 600;
}

.stored-table :deep(.el-table th.el-table__cell .cell),
.stored-table :deep(.el-table td.el-table__cell .cell) {
  box-sizing: border-box;
  padding: 0 12px;
  overflow: hidden;
  line-height: 22px;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.stored-table :deep(.el-table__body tr) {
  height: 40px;
}

.stored-table :deep(.el-table__body-wrapper .el-scrollbar__wrap) {
  overflow-x: auto;
}

.stored-table :deep(.el-table__body-wrapper .el-scrollbar__bar.is-horizontal) {
  height: 6px;
}

.stored-table :deep(.el-table__body-wrapper .el-scrollbar__thumb) {
  background: #bfc4cd;
}

.is-negative {
  color: #d54941;
}
</style>
