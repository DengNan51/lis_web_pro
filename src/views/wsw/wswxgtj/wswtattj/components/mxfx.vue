<script setup>
import { onMounted, nextTick, ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { deptOptions, projectOptions, sampleTypeOptions, tatDetailApi, testGroupOptions, urgentOptions } from "@/api/server/wsw/wswxgtj/tattj.js";

const startFieldOptions = [
  { label: "开单时间", value: "orderTime" },
  { label: "送检时间", value: "submitTime" },
  { label: "签收时间", value: "signTime" }
];

const endFieldOptions = [
  { label: "送检时间", value: "submitTime" },
  { label: "签收时间", value: "signTime" },
  { label: "报告时间", value: "reportTime" }
];

// 明细分析表格列
const columns = [
  { prop: "barCode", label: "条码号", minWidth: 150, showOverflowTooltip: true },
  { prop: "patientId", label: "登记号", minWidth: 120, showOverflowTooltip: true },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别", minWidth: 80 },
  { prop: "age", label: "年龄", minWidth: 90 },
  { prop: "deptName", label: "科室", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleType", label: "样本类型", minWidth: 110, showOverflowTooltip: true },
  { prop: "sampleNo", label: "样本号", minWidth: 110, showOverflowTooltip: true },
  { prop: "testGroupName", label: "检验小组", minWidth: 120, showOverflowTooltip: true },
  { prop: "startTime", label: "开始时间", minWidth: 170, showOverflowTooltip: true },
  { prop: "endTime", label: "结束时间", minWidth: 170, showOverflowTooltip: true },
  { prop: "timeDiff", label: "时间差", minWidth: 110 },
  { prop: "timeoutText", label: "是否超时", minWidth: 110 }
];

// 初始化查询条件
const createEmptyForm = () => ({
  testGroupName: "",
  sampleType: "",
  deptName: "",
  projectName: "",
  startField: "orderTime",
  endField: "submitTime",
  date: ["2022-10-24", "2022-11-15"],
  urgentOnly: "no"
});

const query = ref(createEmptyForm());
const tableRef = ref(null);

// 明细查询入口，后续直接替换为真实接口即可
const getListApi = async (params = {}) => {
  return tatDetailApi({
    ...query.value,
    pageNum: params.pageNum || params.currentPage || 1,
    pageSize: params.pageSize || 20
  });
};

// 刷新表格
const refreshTable = () => {
  nextTick(() => {
    tableRef.value?.getList?.({}, true);
  });
};

const handleSearch = () => {
  refreshTable();
};

const handleReset = () => {
  Object.assign(query.value, createEmptyForm());
  refreshTable();
};

onMounted(() => {
  refreshTable();
});
</script>

<template>
  <div class="w-full h-full flex flex-col overflow-hidden">
    <div class="tat-filter">
      <div class="tat-filter-row tat-filter-row-main">
        <div class="tat-field">
          <span class="tat-label">检验小组</span>
          <el-select v-model="query.testGroupName" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="item in testGroupOptions" :key="item.value || 'all-group'" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field">
          <span class="tat-label tat-label-wide">样本类型</span>
          <el-select v-model="query.sampleType" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="item in sampleTypeOptions" :key="item.value || 'all-sample-type'" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field">
          <span class="tat-label">科室</span>
          <el-select v-model="query.deptName" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="item in deptOptions" :key="item.value || 'all-dept'" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field">
          <span class="tat-label">项目</span>
          <el-select v-model="query.projectName" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="item in projectOptions" :key="item.value || 'all-project'" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field">
          <span class="tat-label">开始时间</span>
          <el-select v-model="query.startField" placeholder="开单时间" class="tat-select">
            <el-option v-for="item in startFieldOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field">
          <span class="tat-label">结束时间</span>
          <el-select v-model="query.endField" placeholder="送检时间" class="tat-select">
            <el-option v-for="item in endFieldOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>
      </div>

      <div class="tat-filter-row">
        <div class="tat-field tat-field-time">
          <span class="tat-label tat-label-time">时间</span>
          <el-date-picker
            v-model="query.date"
            type="daterange"
            range-separator="-"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY/MM/DD"
            value-format="YYYY-MM-DD"
            class="tat-date-picker"
          />
        </div>

        <div class="tat-field tat-field-time">
          <span class="tat-label">仅统计急诊标本</span>
          <el-select v-model="query.urgentOnly" placeholder="否" class="tat-select">
            <el-option v-for="item in urgentOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-actions">
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
        </div>
      </div>
    </div>

    <div class="tat-table-wrap flex-1 min-h-0">
      <ShowTable
        ref="tableRef"
        class="w-full h-full"
        :columns="columns"
        :pagination-is-show="false"
        :index-type="false"
        :get-list-api="getListApi"
        :is-loading="true"
        empty-description="暂无TAT明细数据"
      />
    </div>
  </div>
</template>

<style scoped>
.tat-filter {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  background: #f9fafb;
  border-top: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
}

.tat-filter-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.tat-filter-row-main .tat-field {
  flex: 1 1 0;
  min-width: 220px;
}

.tat-field {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.tat-field-time {
  width: 276px;
}

.tat-label {
  font-size: 14px;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.9);
  white-space: nowrap;
}

.tat-label-wide {
  width: 98px;
  text-align: right;
}

.tat-label-time {
  width: 56px;
  text-align: right;
}

.tat-select,
.tat-date-picker {
  flex: 1;
  min-width: 0;
}

.tat-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.tat-table-wrap {
  padding: 12px;
  background: #ffffff;
  box-sizing: border-box;
}
</style>
