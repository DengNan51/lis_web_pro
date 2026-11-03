<template>
  <div class="w-full h-full p-[12px] flex flex-col">
    <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <span class="text-sm text-gray-600">终审时间</span>
        <el-date-picker
          v-model="query.date"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          format="YYYY-MM-DD"
          value-format="YYYY-MM-DD"
          class="!w-[250px]"
          :default-time="defaultTime"
        />

        <span class="text-sm text-gray-600">检验组</span>
        <searchSelectVal
          v-model="query.testGroupId"
          placeholder="请选择"
          clearable
          class="!w-[180px]"
          :httpFn="jyzsz_getTableList"
          :sendData="{ status: 1 }"
          label="tname"
          value="id"
          listName="records"
          pageSizeKey="pageSize"
          pageKey="pageNum"
          :includeKeyword="true"
          :defaults="[]"
        />

        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button class="!ml-[0]" @click="handleReset">重置</el-button>
        <el-button class="!ml-[0]" @click="handleExport">导出</el-button>
      </div>
    </div>

    <div class="flex-1 mt-2 overflow-hidden">
      <ShowTable
        ref="tableRef"
        class="w-full h-full"
        :columns="columns"
        :pagination-is-show="false"
        :index-type="false"
        :get-list-api="getListApi"
        :is-loading="true"
        :cell-style="cellStyle"
      />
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
import { review_doctor_stat_api, review_doctor_stat_export_api } from "@/api/server/tjfx";

const columns = [
  {
    prop: "reviewDoctorName",
    label: "审核人员",
    minWidth: 0,
    align: "center",
    format: (row) => getFirstValue(row, ["reviewDoctorName", "reviewDoctor", "reviewerName", "reviewUserName", "name"])
  },
  { prop: "personTime", label: "人次", minWidth: 0, align: "center", format: (row) => getFirstValue(row, ["personTime", "reviewCount", "count"]) },
  { prop: "amount", label: "金额", minWidth: 0, align: "center", format: (row) => getFirstValue(row, ["amount", "chargeAmount", "totalAmount"]) },
  { prop: "workload", label: "工作量", minWidth: 0, align: "center", format: (row) => getFirstValue(row, ["workload", "workLoad"]) }
];

function getFirstValue(row, keys) {
  const key = keys.find((item) => row?.[item] !== undefined && row?.[item] !== null);
  return key ? row[key] : "";
}

const tableRef = ref();
const defaultTime = [dayjs("2000-02-01 00:00:00").toDate(), dayjs("2000-02-01 23:59:59").toDate()];
const createQuery = () => ({
  date: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
  testGroupId: ""
});
const query = ref(createQuery());

const getRequestParams = () => ({
  startTime: query.value.date?.[0],
  stopTime: query.value.date?.[1],
  testGroupId: query.value.testGroupId || undefined
});

const getListApi = async () => {
  const res = await review_doctor_stat_api(getRequestParams());
  if (res.code == 200) {
    return { code: 200, data: res.data };
  }
  return res;
};

const cellStyle = ({ row }) => {
  if (["reviewDoctorName", "reviewDoctor", "reviewerName", "reviewUserName", "name"].some((key) => row[key] === "合计")) {
    return { fontWeight: "600" };
  }
  return {};
};

const handleSearch = () => nextTick(() => tableRef.value?.getList?.());

const handleReset = () => {
  query.value = createQuery();
  nextTick(() => tableRef.value?.getList?.());
};

const handleExport = async () => {
  try {
    const res = await review_doctor_stat_export_api(getRequestParams());
    if (res instanceof Blob) {
      saveAs(res, `审核医师工作量统计_${dayjs().format("YYYYMMDDHHmmss")}.xlsx`);
      ElMessage.success("导出成功");
    } else {
      ElMessage.error("导出失败：未获取到文件数据");
    }
  } catch (error) {
    console.error("审核医师工作量统计导出失败:", error);
    ElMessage.error("导出失败");
  }
};

onMounted(() => tableRef.value?.getList?.());
</script>
