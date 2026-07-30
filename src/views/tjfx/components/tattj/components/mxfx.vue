<script setup>
import { nextTick, onMounted, ref } from "vue";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { useDicts } from "@/hooks/useDicts";
import { tat_monitor_detail_api } from "@/api/server/tjfx";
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

const urgentOptions = [
  { label: "否", value: 0 },
  { label: "是", value: 1 }
];

const columns = [
  { prop: "barCode", label: "条码号", minWidth: 150, showOverflowTooltip: true },
  { prop: "visitNo", label: "登记号", minWidth: 120, showOverflowTooltip: true },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "genderName", label: "性别", minWidth: 80 },
  { prop: "age", label: "年龄", minWidth: 90 },
  { prop: "applyDeptName", label: "科室", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 110, showOverflowTooltip: true },
  { prop: "sampleNo", label: "样本号", minWidth: 110, showOverflowTooltip: true },
  { prop: "testGroupName", label: "检验小组", minWidth: 120, showOverflowTooltip: true },
  { prop: "startTime", label: "开始时间", minWidth: 170, showOverflowTooltip: true },
  { prop: "endTime", label: "结束时间", minWidth: 170, showOverflowTooltip: true },
  { prop: "timeDifference", label: "时间差", minWidth: 110 },
  { prop: "isOverTimeText", label: "是否超时", minWidth: 110 }
];

const createEmptyForm = () => ({
  timeTypeOne: 0,
  timeTypeTwo: 2,
  groupId: "",
  sampleType: "",
  applyDeptCode: "",
  itemId: "",
  date: [dayjs().startOf("month").format("YYYY-MM-DD"), dayjs().endOf("month").format("YYYY-MM-DD")],
  urgentFlag: ""
});

const query = ref(createEmptyForm());
const tableRef = ref(null);
const { dicts } = useDicts(["dept", "sample_type"]);

// 组件职责：复用批量复制的小组接口，统一检验小组下拉数据源
const getTatGroupOptions = (params) => {
  return getCurrentUserCheckGroup({
    ...params,
    // spcialtyType: 1
  });
};

// 组件职责：组装明细查询参数，并将接口分页结果转成表格可直接渲染的数据
const getListApi = async (params = {}) => {
  const [startTime, endTime] = query.value.date || [];
  const requestData = {
    startTime: startTime || "",
    endTime: endTime || "",
    timeTypeOne: query.value.timeTypeOne,
    timeTypeTwo: query.value.timeTypeTwo,
    groupId: query.value.groupId || "",
    sampleType: query.value.sampleType || "",
    applyDeptCode: query.value.applyDeptCode || "",
    itemId: query.value.itemId || "",
    statisticsType: 0,
    urgentFlag: query.value.urgentFlag,
    pageNum: params.pageNum || params.currentPage || 1,
    pageSize: params.pageSize || 20
  };
  const res = await tat_monitor_detail_api(requestData);
  const records = (res.data?.records || []).map((item) => ({
    ...item,
    isOverTimeText: item.isOverTime ? "是" : "否"
  }));
  return {
    code: res.code,
    data: {
      ...res.data,
      records,
      total: res.data?.total || 0
    }
  };
};

const refreshTable = () => {
  nextTick(() => {
    tableRef.value?.getList?.({}, true);
  });
};

const handleSearch = () => {
  refreshTable();
};

const handleReset = () => {
  query.value = createEmptyForm();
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

        <div class="tat-field">
          <span class="tat-label tat-label-wide">样本类型</span>
          <el-select v-model="query.sampleType" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="(item, index) in dicts.sample_type" :key="index" :label="item.name" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field">
          <span class="tat-label">科室</span>
          <el-select v-model="query.applyDeptCode" placeholder="全部" class="tat-select" clearable>
            <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name" :value="item.code" />
          </el-select>
        </div>

        <div class="tat-field">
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

        <div class="tat-field">
          <span class="tat-label">开始时间</span>
          <el-select v-model="query.timeTypeOne" placeholder="开单时间" class="tat-select">
            <el-option v-for="item in timeFieldOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>

        <div class="tat-field">
          <span class="tat-label">结束时间</span>
          <el-select v-model="query.timeTypeTwo" placeholder="送检时间" class="tat-select">
            <el-option v-for="item in timeFieldOptions" :key="item.value" :label="item.label" :value="item.value" />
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
        :pagination-is-show="true"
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
