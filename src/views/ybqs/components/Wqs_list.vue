<!--
 * @Description: 未签收列表页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-[12px] flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-button type="primary">样本签收</el-button>
        <el-input v-model="query.keyword" placeholder="条码号/包裹号" clearable class="w-[180px]" @change="handleSearch"></el-input>
        <span class="text-sm text-gray-600">送检时间</span>
        <el-date-picker v-model="query.deliveryDate" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="!w-[240px]" />

        <span class="text-sm text-gray-600">送检机构</span>
        <el-select v-model="query.receiveType" placeholder="全部" clearable class="w-[180px]">
          <el-option label="全部" value="" />
          <el-option label="类型1" value="1" />
          <el-option label="类型2" value="2" />
        </el-select>

        <span class="text-sm text-gray-600">送检科室</span>
        <el-select v-model="query.dept" placeholder="全部" clearable class="w-[180px]">
          <el-option label="全部" value="" />
          <el-option label="内科" value="1" />
          <el-option label="外科" value="2" />
        </el-select>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <div class="flex items-center gap-2">
        <el-button @click="handelConfig('qrqs')">确认签收</el-button>
        <el-button @click="handelConfig('sqd')">申请单</el-button>
        <el-button @click="handelConfig('ysd')">运送单</el-button>
        <el-button @click="handelConfig('print_zdzm')">重打条码</el-button>
        <el-button @click="handelConfig('tbsb')">退回标本</el-button>
      </div>

      <!-- 统计信息 -->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2">
          <div class="w-[14px] h-[14px] bg-[#FCD34D]"></div>
          <span class="text-sm">尿常规 {{ statistics.yellow }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-[14px] h-[14px] bg-[#9CA3AF]"></div>
          <span class="text-sm">粪便 {{ statistics.gray }}</span>
        </div>
        <div class="flex items-center gap-2">
          <div class="w-[14px] h-[14px] bg-[#FCA5A5]"></div>
          <span class="text-sm">临检血液 {{ statistics.pink }}</span>
        </div>
        <el-tag type="danger" size="small">签收失败({{ statistics.fail }})</el-tag>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" :row-style="getRowStyle" @selection-change="handleSelectionChange" />
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybqs_wqsList_getTableList, ybqs_wqsList_transferReceive, ybqs_wqsList_open, ybqs_wqsList_checkbox } from "@/api/server/ybcj/ybcj.js";

const tableRef = ref();
const selectedRows = ref([]);

const query = reactive({
  keyword: "",
  deliveryDate: [],
  receiveType: "",
  dept: ""
});

const statistics = reactive({
  yellow: 210,
  gray: 100,
  pink: 420,
  fail: 5
});

const columns = [
  { prop: "barcode", label: "条码号", width: 140 },
  { prop: "registrationNo", label: "登记号", width: 120 },
  { prop: "bedNo", label: "床号", width: 80 },
  { prop: "patientName", label: "姓名", width: 100 },
  { prop: "gender", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 70 },
  { prop: "tubeType", label: "分管类型", width: 100 },
  { prop: "sampleType", label: "样本类型", width: 100 },
  { prop: "isEmergency", label: "急", width: 60 },
  { prop: "testItem", label: "申请项目", minWidth: 120, showOverflowTooltip: true },
  { prop: "sampleStatus", label: "样本状态", width: 100 },
  { prop: "deliveryTime", label: "送检时间", width: 160 },
  { prop: "deliveryOrg", label: "送检机构", width: 120 },
  { prop: "deliveryDept", label: "送检科室", width: 120 },
  { prop: "outpatientNo", label: "门诊号", width: 100 },
  { prop: "inpatientNo", label: "住院号", width: 100 },
  { prop: "sampleTime", label: "采样时间", width: 160 },
  { prop: "applyTime", label: "申请时间", width: 160 },
  { prop: "applyDept", label: "申请科室", width: 120 },
  { prop: "applyDoctor", label: "申请医师", width: 100 },
  { prop: "applyOrderNo", label: "申请单号", width: 140 },
  { prop: "visitType", label: "就诊类型", width: 100 },
  { prop: "phone", label: "联系电话", width: 120 },
  { prop: "diagnosis", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];

// 行样式函数
const getRowStyle = ({ row }) => {
  const styles = {
    1: { backgroundColor: "#FEF3C7" }, // 黄色
    2: { backgroundColor: "#E5E7EB" }, // 灰色
    3: { backgroundColor: "#FECACA" } // 粉红色
  };
  return styles[row.status] || {};
};

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  const res = await ybqs_wqsList_getTableList({
    pageNum,
    pageSize,
    ...query
  });
  return res;
};

const handleSearch = () => {
  tableRef.value?.getList({}, true);
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 转至签收
const handleTransfer = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);
    await ybqs_wqsList_transferReceive({ ids });
    ElMessage.success("转至签收成功");
    handleSearch();
  } catch (error) {
    console.error("操作失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 打开
const handleOpen = async () => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择记录");
    return;
  }

  try {
    const ids = selectedRows.value.map((row) => row.id);
    await ybqs_wqsList_open({ ids });
    ElMessage.success("打开成功");
  } catch (error) {
    console.error("操作失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};

// 重置
const handleReset = () => {
  query.keyword = "";
  query.deliveryDate = [];
  query.receiveType = "";
  query.dept = "";
  handleSearch();
};

// 统一操作处理
const handelConfig = async (type) => {
  if (!selectedRows.value || selectedRows.value.length === 0) {
    ElMessage.warning("请选择记录");
    return;
  }

  const ids = selectedRows.value.map((row) => row.id);

  try {
    switch (type) {
      case "qrqs":
        // 确认签收
        await ybqs_wqsList_transferReceive({ ids });
        ElMessage.success("确认签收成功");
        break;
      case "sqd":
        // 申请单
        await ybqs_wqsList_checkbox({ ids });
        ElMessage.success("申请单操作成功");
        break;
      case "ysd":
        // 运送单
        ElMessage.info("运送单功能待开发");
        return;
      case "print_zdzm":
        // 重打条码
        await ybqs_wqsList_open({ ids });
        ElMessage.success("重打条码成功");
        break;
      case "tbsb":
        // 退回标本
        await ybqs_wqsList_checkbox({ ids });
        ElMessage.success("退回标本成功");
        break;
    }
    handleSearch();
  } catch (error) {
    console.error("操作失败:", error);
    ElMessage.error(error?.message || "操作失败");
  }
};
</script>

<style scoped></style>
