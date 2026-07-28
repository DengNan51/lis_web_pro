<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { useDicts } from "@/hooks/useDicts";
import { tat_monitor_time_node_api } from "@/api/server/tjfx";
import { getCurrentUserCheckGroup } from "@/api/server/ybjy/ybjy_left_yb";
import { xmsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";

const timeFieldOptions = [
  { label: "开单时间", value: 0 },
  { label: "采样时间", value: 1 },
  { label: "送检时间", value: 2 },
  { label: "签收时间", value: 3 },
  { label: "核收时间", value: 4 },
  { label: "接收结果时间", value: 5 },
  { label: "审核时间", value: 6 }
];

const thresholdColumnMap = {
  timeNodeOne: { prop: "timeNodeOne", minWidth: 120 },
  timeNodeTwo: { prop: "timeNodeTwo", minWidth: 120 },
  timeNodeThree: { prop: "timeNodeThree", minWidth: 120 }
};

const baseColumns = [
  { prop: "statisticsType", label: "统计类型", minWidth: 160 },
  { prop: "count", label: "数量", minWidth: 120 },
  { prop: "averageTime", label: "平均时间", minWidth: 140 },
  { prop: "maxTime", label: "最大时间", minWidth: 140 },
  { prop: "minTime", label: "最小时间", minWidth: 140 }
];

const statisticTypeOptions = [
  { label: "小组", value: 0 },
  { label: "样本类型", value: 1 },
  { label: "就诊类型", value: 2 },
  { label: "项目", value: 3 },
  { label: "科室", value: 4 }
];

const urgentOptions = [
  { label: "否", value: 0 },
  { label: "是", value: 1 }
];

// 创建默认时效分析时间段
const createDefaultThresholdRanges = () => [
  { key: "timeNodeOne", enabled: true, start: "0", end: "30" },
  { key: "timeNodeTwo", enabled: true, start: "31", end: "90" },
  { key: "timeNodeThree", enabled: true, start: "91", end: "180" }
];

// 根据前一个结束值自动回填开始值，保持时间段连续
const syncThresholdRangeStarts = () => {
  thresholdRanges.value.forEach((item, index) => {
    if (!index) return;
    const prevEnd = Number(thresholdRanges.value[index - 1].end);
    item.start = String(prevEnd + 1);
  });
};

// 计算默认时间范围：当月1号至当天
const createDefaultDateRange = () => {
  const today = dayjs();
  return [today.startOf("month").format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
};

const createEmptyForm = () => ({
  timeTypeOne: 0,
  timeTypeTwo: 2,
  date: createDefaultDateRange(),
  groupId: "",
  sampleType: "",
  applyDeptCode: "",
  itemId: "",
  statisticsType: 0,
  urgentFlag: ""
});

const query = ref(createEmptyForm());
const thresholdRanges = ref(createDefaultThresholdRanges());
const searchQuery = ref(createEmptyForm());
const appliedThresholdRanges = ref([]);
const tableRef = ref(null);
const { dicts } = useDicts(["dept", "sample_type"]);

// 校验已启用的时效分析时间段，空值放行，非空必须是整数
const validateThresholdRanges = () => {
  const enabledRanges = thresholdRanges.value.filter((item) => item.enabled);
  if (!enabledRanges.length) {
    ElMessage.warning("请至少启用一个时效分析时间段");
    return false;
  }
  const isValidNumber = (value) => value == "" || !isNaN(value);
  for (const item of enabledRanges) {
    if (!isValidNumber(item.start) || !isValidNumber(item.end)) {
      ElMessage.warning("时效分析时间段不为空时必须为数字");
      return false;
    }
  }
  return true;
};

// 组件职责：复用批量复制的小组接口，统一检验小组下拉数据源
const getTatGroupOptions = (params) => {
  return getCurrentUserCheckGroup({
    ...params,
    // spcialtyType: 1
  });
};

// 组件职责：将查询条件转换为接口 DTO，并渲染时效分析结果
const buildTimeNodeRequest = () => {
  const [startTime, endTime] = searchQuery.value.date || [];
  const requestData = {
    startTime: startTime || "",
    endTime: endTime || "",
    timeTypeOne: searchQuery.value.timeTypeOne,
    timeTypeTwo: searchQuery.value.timeTypeTwo,
    groupId: searchQuery.value.groupId,
    sampleType: searchQuery.value.sampleType,
    applyDeptCode: searchQuery.value.applyDeptCode,
    itemId: searchQuery.value.itemId,
    statisticsType: searchQuery.value.statisticsType,
    urgentFlag: searchQuery.value.urgentFlag
  };
  appliedThresholdRanges.value.forEach((item) => {
    requestData[`${item.key}Start`] = item.start ? Number(item.start) : "";
    requestData[`${item.key}End`] = item.end ? Number(item.end) : "";
  });
  return requestData;
};

// 组装查询时生效的时间段参数
const getEnabledThresholdRanges = () =>
  thresholdRanges.value
    .filter((item) => item.enabled)
    .map((item) => ({
      key: item.key,
      start: item.start,
      end: item.end
    }));

// 生成时效分析列标题，和查询生效的时间段保持一致
const getThresholdLabel = (item) => {
  if (!item.start && item.end) return `≤${item.end}`;
  if (item.start && !item.end) return `≥${item.start}`;
  if (!item.start && !item.end) return "";
  return `${item.start}-${item.end}`;
};

// 表格列跟随查询时生效的时间段动态显示
const columns = computed(() => {
  const thresholdColumns = appliedThresholdRanges.value
    .map((item) => {
      const column = thresholdColumnMap[item.key];
      if (!column) return null;
      return {
        ...column,
        label: getThresholdLabel(item)
      };
    })
    .filter((item) => item);
  return [baseColumns[0], ...thresholdColumns, ...baseColumns.slice(1)];
});

// 表格查询：按接口字段发起请求，并转换成 ShowTable 需要的 records 结构
const getListApi = async () => {
  const res = await tat_monitor_time_node_api(buildTimeNodeRequest());
  return {
    code: res.code,
    data: {
      records: res.data || [],
      total: Array.isArray(res.data) ? res.data.length : 0
    }
  };
};

const refreshTable = () => {
  nextTick(() => {
    tableRef.value?.getList?.({}, true);
  });
};

const handleSearch = () => {
  if (!validateThresholdRanges()) return;
  searchQuery.value = { ...query.value };
  appliedThresholdRanges.value = getEnabledThresholdRanges();
  refreshTable();
};

const handleReset = () => {
  query.value = createEmptyForm();
  thresholdRanges.value = createDefaultThresholdRanges();
  searchQuery.value = { ...query.value };
  appliedThresholdRanges.value = getEnabledThresholdRanges();
  refreshTable();
};

const thresholdRangeEnds = computed(() => thresholdRanges.value.map((item) => item.end));

watch(
  thresholdRangeEnds,
  () => {
    syncThresholdRangeStarts();
  },
  { immediate: true }
);

onMounted(() => {
  searchQuery.value = { ...query.value };
  appliedThresholdRanges.value = getEnabledThresholdRanges();
  refreshTable();
});
</script>

<template>
  <div class="w-full h-full flex flex-col overflow-hidden">
    <div class="tat-threshold-bar">
      <span class="tat-threshold-title">时效分析时间段</span>
      <div class="tat-threshold-list">
        <div v-for="item in thresholdRanges" :key="item.key" class="tat-threshold-item">
          <el-checkbox v-model="item.enabled">时间段</el-checkbox>
          <el-input v-model="item.start" class="tat-threshold-start" readonly />
          <span class="tat-threshold-separator" />
          <el-input v-model="item.end" class="tat-threshold-end">
            <template #append>分钟</template>
          </el-input>
        </div>
      </div>
    </div>

    <div class="tat-filter">
      <div class="tat-filter-row">
        <div class="tat-field tat-field-period">
          <el-select v-model="query.timeTypeOne" placeholder="开单时间" class="tat-select">
            <el-option v-for="item in timeFieldOptions" :key="`start-${item.value}`" :label="item.label" :value="item.value" />
          </el-select>
          <span class="tat-field-separator" />
          <el-select v-model="query.timeTypeTwo" placeholder="送检时间" class="tat-select">
            <el-option v-for="item in timeFieldOptions" :key="`end-${item.value}`" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field tat-field-fixed">
          <span class="tat-label tat-label-wide">时间</span>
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

        <div class="tat-field tat-field-fluid">
          <span class="tat-label">检验小组</span>
          <searchSelectVal
            v-model="query.groupId"
            placeholder="请选择"
            clearable
            class="tat-select"
            :httpFn="getTatGroupOptions"
            :sendData="{}"
            label="tname"
            value="id"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            :defaults="[]"
          />
        </div>

        <div class="tat-field tat-field-fluid tat-field-right">
          <span class="tat-label">样本类型</span>
          <el-select v-model="query.sampleType" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="(item, index) in dicts.sample_type" :key="index" :label="item.name" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field tat-field-fluid">
          <span class="tat-label">科室</span>
          <el-select v-model="query.applyDeptCode" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name" :value="item.value" />
          </el-select>
        </div>
      </div>

      <div class="tat-filter-row">
        <div class="tat-field tat-field-short">
          <span class="tat-label">项目</span>
          <searchSelectVal
            v-model="query.itemId"
            placeholder="请选择"
            clearable
            class="tat-select"
            :httpFn="xmsz_getTableList"
            :sendData="{ status: 1, isMicrobe: 0 }"
            label="tname"
            value="id"
            listName="records"
            pageSizeKey="pageSize"
            pageKey="pageNum"
            :includeKeyword="true"
            :defaults="[]"
          />
        </div>

        <div class="tat-field tat-field-medium">
          <span class="tat-label">统计类型</span>
          <el-select v-model="query.statisticsType" placeholder="小组" class="tat-select">
            <el-option v-for="item in statisticTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field tat-field-fixed">
          <span class="tat-label">是否急诊</span>
          <el-select v-model="query.urgentFlag" placeholder="全部" class="tat-select" clearable>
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
        empty-description="暂无TAT统计数据"
      />
    </div>
  </div>
</template>

<style scoped>
.tat-threshold-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  min-height: 56px;
  background: #ffffff;
}

.tat-threshold-title {
  font-size: 14px;
  font-weight: 600;
  line-height: 22px;
  color: rgba(0, 0, 0, 0.9);
  white-space: nowrap;
}

.tat-threshold-list {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.tat-threshold-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.tat-threshold-start {
  width: 70px;
}

.tat-threshold-end {
  width: 131px;
}

.tat-threshold-separator,
.tat-field-separator {
  width: 30px;
  height: 1px;
  background: rgba(0, 0, 0, 0.4);
}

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

.tat-field {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.tat-field-period {
  width: 508px;
}

.tat-field-fixed {
  width: 318px;
}

.tat-field-fluid {
  flex: 1 1 220px;
}

.tat-field-right {
  justify-content: flex-end;
}

.tat-field-short {
  width: 220px;
}

.tat-field-medium {
  width: 272px;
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
