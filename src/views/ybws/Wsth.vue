<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="h-[48px] flex-shrink-0 bg-[#f9fafb] px-[12px] flex items-center gap-[12px] border-b border-[#e7e7e7]">
      <el-input v-model="queryForm.keyword" :suffixIcon="Search" placeholder="请输入患者条码号,门诊号,包裹号，姓名" clearable class="w-[273px]" />
      <div class="flex items-center gap-[8px] w-[323px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.6)]">日期范围</span>
        <el-date-picker v-model="queryForm.dateRange" type="daterange" range-separator="~" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY/MM/DD" class="w-[260px]" />
      </div>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="px-[12px] py-[12px] flex-1 overflow-hidden flex flex-col">
      <div class="flex items-center justify-between mb-[12px]">
        <div class="flex items-center gap-[12px]">
          <el-button @click="handlePrintBarcode">重打条码</el-button>
          <el-button class="danger-outline-btn" @click="handleReturnSample">退回样本</el-button>
        </div>
        <div class="text-[14px] text-[#d54941]">外送退回样本 50 例</div>
      </div>

      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" class="ybws-table h-full" :columns="returnColumns" :pagination-is-show="false" :indexType="false" :cell-style="getCellStyle" :is-loading="true" :get-list-api="getListApi" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import { Search } from "@element-plus/icons-vue";
import { ybws_getDeliveryList } from "@/api/server/ybws/ybws";

const queryForm = ref({
  keyword: "",
  dateRange: ["2022/10/24", "2022/11/15"]
});
const tableRef = ref();
const returnColumns = ref([
  { prop: "sendStatusName", label: "状态", width: 95 },
  { prop: "barCode", label: "条码号", width: 126 },
  { prop: "packageNo", label: "包裹号" },
  { prop: "deliveryTime", label: "外送时间", width: 154 },
  { prop: "sendOrgName", label: "外送机构", width: 154 },
  { prop: "patientName", label: "姓名" },
  { prop: "patientSexName", label: "性别" },
  { prop: "patientId", label: "登记号" },
  { prop: "sampleTypeName", label: "样本类型" },
  { prop: "visitTypeName", label: "就诊类型" }
]);
// 表体单元格样式
// 仅对状态列设置整格背景色和文字色
const getCellStyle = ({ column }) => {
  if (column.property == "sendStatusName") {
    return {
      background: "#fff0ed",
      color: "#d54941"
    };
  }
  return {};
};
// 表格查询接口，退回样本使用 isSend=2 查询
const getListApi = async () => {
  const response = await ybws_getDeliveryList({
    barCode: queryForm.value.keyword,
    startTime: queryForm.value.dateRange[0],
    endTime: queryForm.value.dateRange[1],
    isSend: 2
  });
  return {
    ...response,
    data: {
      records: response.data.vos,
      total: response.data.totalSampleNum
    }
  };
};

// 查询按钮事件
const handleSearch = () => {
  tableRef.value.getList();
};

// 重置按钮事件
const handleReset = () => {
  queryForm.value = {
    keyword: "",
    dateRange: ["2022/10/24", "2022/11/15"]
  };
  tableRef.value.getList();
};

// 重打条码按钮事件
const handlePrintBarcode = () => {
  console.log("重打条码");
};

// 退回样本按钮事件
const handleReturnSample = () => {
  console.log("退回样本");
};
// 组件初始化
// 首次进入页面主动触发表格查询
onMounted(() => {
  tableRef.value.getList();
});
</script>

<style scoped lang="scss">
.danger-outline-btn {
  border: 1px solid #d54941;
  color: #d54941;
  background: #fff;
}
.danger-outline-btn:hover {
  color: #d54941;
  border-color: #d54941;
  background: #fff;
}
.ybws-table :deep(.el-table__header th.el-table__cell) {
  background: #f3f3f3;
}
</style>
