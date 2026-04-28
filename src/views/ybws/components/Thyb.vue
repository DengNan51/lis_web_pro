<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="h-[56px] bg-[#f9fafb] px-[12px] flex items-center gap-[12px] border-b border-[#e7e7e7]">
      <el-input v-model="queryForm.keyword" placeholder="请输入患者条码号,门诊号,住院号" clearable class="w-[273px]" />
      <div class="flex items-center gap-[8px] w-[323px]">
        <span class="text-[14px] text-[rgba(0,0,0,0.6)]">日期范围</span>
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
        <el-table :data="returnTableData" border height="100%" class="ybws-table">
          <el-table-column prop="statusText" label="状态" width="95" cell-class-name="status-col-cell">
            <template #default>
              <span class="status-cell status-cell-return">退回</span>
            </template>
          </el-table-column>
          <el-table-column prop="barcode" label="条码号" width="126" />
          <el-table-column prop="packageNo" label="包裹号" />
          <el-table-column prop="returnTime" label="退回时间" />
          <el-table-column prop="returnReason" label="退回原因" />
          <el-table-column prop="outboundTime" label="外送时间" width="154" />
          <el-table-column prop="outboundOrg" label="外送机构" width="154" />
          <el-table-column prop="patientName" label="姓名" />
          <el-table-column prop="gender" label="性别" />
          <el-table-column prop="registerNo" label="登记号" />
          <el-table-column prop="sampleType" label="样本类型" />
          <el-table-column prop="visitType" label="就诊类型" />
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";

const queryForm = ref({
  keyword: "",
  dateRange: ["2022/10/24", "2022/11/15"]
});
const returnTableData = ref([
  { statusText: "退回", barcode: "10001", packageNo: "PKG-001", returnTime: "2022-11-11 09:20", returnReason: "标本异常", outboundTime: "2022-11-10 10:20", outboundOrg: "XX检测中心", patientName: "张三", gender: "男", registerNo: "DJ1001", sampleType: "血液", visitType: "门诊" },
  { statusText: "退回", barcode: "10002", packageNo: "PKG-002", returnTime: "2022-11-11 10:00", returnReason: "信息不完整", outboundTime: "2022-11-10 11:20", outboundOrg: "XX检测中心", patientName: "李四", gender: "女", registerNo: "DJ1002", sampleType: "尿液", visitType: "住院" }
]);

// 查询按钮事件
const handleSearch = () => {
  console.log("查询外送退回", queryForm.value);
};

// 重置按钮事件
const handleReset = () => {
  queryForm.value = {
    keyword: "",
    dateRange: ["2022/10/24", "2022/11/15"]
  };
};

// 重打条码按钮事件
const handlePrintBarcode = () => {
  console.log("重打条码");
};

// 退回样本按钮事件
const handleReturnSample = () => {
  console.log("退回样本");
};
</script>

<style scoped>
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
.status-cell {
  display: flex;
  align-items: center;
  width: 100%;
  height: 100%;
  padding: 0 12px;
}
.status-cell-return {
  background: #fff0ed;
  color: #d54941;
}
.ybws-table :deep(td.status-col-cell.el-table__cell) {
  padding: 0;
}
.ybws-table :deep(.el-table__header th.el-table__cell) {
  background: #f3f3f3;
}
</style>
