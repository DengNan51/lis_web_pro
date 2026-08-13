<template>
  <div class="w-full h-full p-[12px] flex flex-col">
    <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <span class="text-sm text-gray-600">报告审核时间</span>
        <el-date-picker v-model="query.date" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" class="!w-[250px]" :default-time="defaultTime" />

        <span class="text-sm text-gray-600">检验组</span>
        <searchSelectVal v-model="query.testGroupId" placeholder="请选择" clearable class="!w-[150px]" :httpFn="jyzsz_getTableList" :sendData="{ status: 1 }" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" :defaults="[]" />

        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
        <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
      </div>
    </div>

    <div class="flex-1 mt-2 overflow-hidden">
      <ShowTable ref="tableRef" class="w-full h-full" :columns="columns" :pagination-is-show="false" :index-type="false" :get-list-api="getListApi" :is-loading="true" :cell-style="cellStyle" />
    </div>
  </div>
</template>

<script setup>
import dayjs from "dayjs";
import { ElMessage } from "element-plus";
import { nextTick, onMounted, ref } from "vue";
import { saveAs } from "file-saver";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
import { patient_category_stat_api, patient_category_stat_export_api } from "@/api/server/tjfx";

const columns = [
  { prop: "name", label: "名称", minWidth: 0, align: "center" },
  { prop: "personTime", label: "人次", minWidth: 0, align: "center" },
  { prop: "chargeAmount", label: "收费", minWidth: 0, align: "center" },
  { prop: "workload", label: "工作量", minWidth: 0, align: "center" }
];

const tableRef = ref();
const defaultTime = [dayjs("2000-02-01 00:00:00").toDate(), dayjs("2000-02-01 23:59:59").toDate()];

// 创建页面默认查询条件
const createQuery = () => ({
  date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
  testGroupId: ""
});

const query = ref(createQuery());

// 查询病人类别统计数据
const getListApi = async () => {
  const res = await patient_category_stat_api({ startTime: query.value.date?.[0], stopTime: query.value.date?.[1], testGroupId: query.value.testGroupId });

  if (res.code == 200) {
    return {
      code: 200,
      data: res.data
    };
  }

  return res;
};

// 设置合计行样式
const cellStyle = ({ row }) => {
  if (row.name == "合计") {
    return { fontWeight: "600" };
  }
  return {};
};

// 执行查询并刷新表格
const handleSearch = () => {
  nextTick(() => tableRef.value?.getList?.());
};

// 重置筛选条件并刷新表格
const handleReset = () => {
  query.value = createQuery();
  nextTick(() => tableRef.value?.getList?.());
};

// 导出当前筛选条件下的统计结果
const handleExport = async () => {
  const [startTime, stopTime] = query.value.date;
  const res = await patient_category_stat_export_api({ startTime, stopTime, testGroupId: query.value.testGroupId });

  if (res instanceof Blob) {
    saveAs(res, `病人类别统计_${dayjs().format("YYYYMMDDHHmmss")}.xlsx`);
    ElMessage.success("导出成功");
  } else {
    ElMessage.error("导出失败：未获取到文件数据");
  }
};

// 页面挂载后加载默认统计数据
onMounted(() => {
  tableRef.value?.getList?.();
});
</script>
