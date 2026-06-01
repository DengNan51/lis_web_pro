<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 未采样列表页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-[12px] flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <!-- 左侧筛选条件 -->
      <el-input v-model="query.barCode" placeholder="请输入条码号" clearable class="w-[150px]" @keyup.enter="handleSearch" />

      <el-select v-model="query.dateType" placeholder="检验日期" clearable class="w-[150px]">
        <el-option label="申请日期" value="1"></el-option>
        <el-option label="检验日期" value="2"></el-option>
        <el-option label="核收日期" value="3"></el-option>
        <el-option label="审核日期" value="4"></el-option>
      </el-select>

      <el-date-picker
        v-model="query.dateRange"
        type="datetimerange"
        range-separator="-"
        start-placeholder="开始日期"
        end-placeholder="结束日期"
        value-format="YYYY-MM-DD HH:mm:ss"
        format="YYYY-MM-DD HH:mm:ss"
        class="!w-[250px]"
        :default-time="[dayjs().format('YYYY-MM-DD 00:00:00'), dayjs().format('YYYY-MM-DD 23:59:59')]"
      />

      <div class="flex items-center">
        <span class="text-sm text-gray-600">科室</span>
        <el-select v-model="query.applyDeptId" placeholder="请选择科室" class="w-[150px] ml-2" clearable>
          <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name" :value="item.value" />
        </el-select>
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600">患者搜索</span>
        <el-input v-model="query.keyword" placeholder="请输入姓名/就诊号" class="w-[150px] ml-2" clearable></el-input>
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600">打印状态</span>
        <el-select v-model="query.isPrinted" placeholder="请选择" class="w-[150px] ml-2" clearable value-on-clear="">
          <el-option label="全部" value=""></el-option>
          <el-option label="未打印" value="0"></el-option>
          <el-option label="已打印" value="1"></el-option>
        </el-select>
      </div>

      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset" class="!m-0">重置</el-button>
      <el-button @click="handleOpenLzrz" class="!m-0">流转日志</el-button>
      <el-button @click="handleTransferOrder" class="!m-0">转运单</el-button>
      <el-button @click="handleImagePrint" class="!m-0">批量打印</el-button>
      <el-button @click="handlePrintReport" class="!m-0">查看报告单</el-button>
    </div>

    <!-- 流程步骤-->
    <lzrz-steps :id="labApplyId" :report-id="reportId"></lzrz-steps>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <div class="h-full w-full flex gap-[12px]">
        <div class="flex-1 min-w-0 h-full">
          <ShowTable ref="tableRef" :indexType="false" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" :row-style="getRowStyle" @handleSelectionChange="handleSelectionChange" @handleCurrentChange="handleCurrentChange">
            <template #urgentFlag="{ row }">
              <el-tag type="danger" v-if="row.urgentFlag" size="small">急</el-tag>
              <span v-else></span>
            </template>
          </ShowTable>
        </div>
        <div class="w-[420px] h-full border border-[#DCDFE6] rounded-[4px] overflow-hidden flex flex-col">
          <div class="flex-1 min-h-0">
            <ShowTable ref="detailTableRef" :index-type="false" :columns="detailColumns" :pagination-is-show="false" :get-list-api="getDetailListApi" :is-loading="true" />
          </div>
        </div>
      </div>
    </div>

    <!-- 流转日志弹窗 -->
    <LzrzDialog ref="lzrzDialogRef"></LzrzDialog>

    <!-- 图片打印组件 -->
    <ImagePrint ref="imagePrintRef" />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { useDicts } from "@/hooks/useDicts";
import dayjs from "dayjs";
import { useBusinessPermission } from "@/hooks/useDicts";
import LzrzSteps from "@/views/bgsz/components/lzrz-steps.vue";
import LzrzDialog from "./components/lzrz_dialog.vue";
import { getSampleList, getLabApplyItemDetail } from "@/api/server/bgsz/bgsz.js";
import ImagePrint from "@/components/ImagePrint/index.vue";

const labApplyId = ref();
const reportId = ref("");
const currentRow = ref(null);
const lzrzDialogRef = ref();

const { businessPermission } = useBusinessPermission([
  "qcl_001", //确认条码
  "qcl_006" //是否启用打印回执单功能
]);

const { dicts } = useDicts([
  "dept", //科室
  "visitType",
  "age_unit",
  "gender"
]);

const tableRef = ref();
const detailTableRef = ref();
const selectedRows = ref([]);
const imagePrintRef = ref(); // 图片打印组件引用

const query = ref({
  barCode: "",
  dateType: "",
  dateRange: [dayjs().format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认当天
  applyDeptId: "",
  keyword: "",
  isPrinted: ""
});

const columns = [
  { prop: "visitNo", label: "就诊号", minWidth: 120 }, // 对应 visitNo
  { prop: "bedNo", label: "床号", minWidth: 100 }, // 对应 bedNo
  { prop: "patientName", label: "姓名", minWidth: 100 }, // 对应 patientName
  { prop: "patientSex", label: "性别", minWidth: 60, format: (row) => dicts.value.gender?.find((item) => item.value == row.patientSex)?.name || "" }, // 对应 patientSex
  { prop: "age", label: "年龄", minWidth: 70, format: (row) => (row.age && row.ageUnit ? `${row.age}${dicts.value.age_unit?.find((item) => item.value == row.ageUnit)?.name || ""}` : "") }, // 对应 age
  { prop: "sampleGroupName", label: "检验类型", minWidth: 120 }, // 对应 sampleGroupName
  { prop: "sampleType", label: "样本类型", minWidth: 100 }, // 对应 sampleType
  { prop: "barCode", label: "条码号", minWidth: 140 }, // 对应 barCode
  { prop: "urgentFlag", label: "急", minWidth: 90 }, // 对应 urgentFlag（加急标识）
  { prop: "labApplyItem", label: "申请项目", minWidth: 150, showOverflowTooltip: true }, // 对应 labApplyItem
  { prop: "status", label: "样本状态", minWidth: 100 }, // 对应 status5
  { prop: "testGroupName", label: "检验组", minWidth: 100 }, //
  { prop: "finalReviewTime", label: "报告时间", minWidth: 160 }, // 对应 finalReviewTime
  { prop: "acceptTime", label: "核收时间", minWidth: 160 }, // 对应 acceptTime
  { prop: "inspectionTime", label: "检验时间", minWidth: 160 }, // 对应 inspectionTime
  { prop: "inspectTime", label: "送检时间", minWidth: 160 }, // 对应 inspectTime
  { prop: "orderTime", label: "申请时间", minWidth: 160 }, // 申请时间 对应 orderTime
  { prop: "applyDeptName", label: "申请科室", minWidth: 160 }, // 对应 applyDeptName
  { prop: "applyUserName", label: "申请医生", minWidth: 160 }, // 对应 applyUserName
  { prop: "applyCode", label: "申请单号", minWidth: 160 }, // 对应 applyCode
  { prop: "visitType", label: "病人类型", minWidth: 100, format: (row) => dicts.value.visitType?.find((item) => item.value == row.visitType)?.name || "" }, // 对应 visitType
  { prop: "wardName", label: "病区", minWidth: 120 }, // 对应 wardName
  { prop: "phone", label: "联系电话", minWidth: 120 }, // 对应 phone
  { prop: "diagnosis", label: "诊断", minWidth: 120 } // 对应 diagnosis
];
const detailColumns = [
  { prop: "itemName", label: "检验项目名称", minWidth: 140 },
  { prop: "itemShortName", label: "检验项目简称", minWidth: 120 },
  { prop: "itemStatus", label: "检验项目状态", minWidth: 120 }
];

// 行样式函数 - 根据状态设置背景色
const getRowStyle = ({ row }) => {
  const styles = {
    2: { backgroundColor: "#D1FAE5" }, // 浅绿色 - 条码已确认
    9: { backgroundColor: "#FCA5A5" } // 红色 - 作废
  };
  return styles[row.status] || {};
};

// 获取列表数据
const getListApi = (params) => {
  return getSampleList({
    ...params,
    ...query.value,
    startTime: query.value.dateRange?.[0],
    stopTime: query.value.dateRange?.[1],
    dateRange: null
  });
};

// 查询右侧申请项目明细
const getDetailListApi = async () => {
  if (!labApplyId.value) {
    return { code: 0, data: [] };
  }
  return await getLabApplyItemDetail({
    labApplyId: labApplyId.value,
    reportId: reportId.value
  });
};

// 查询右侧申请项目明细
const getItemDetailList = async () => {
  await detailTableRef.value?.getList({}, true);
};

// 左侧当前行切换时，同步右侧明细
const handleCurrentChange = (row) => {
  currentRow.value = row;
  if (!row) {
    labApplyId.value = "";
    reportId.value = "";
    getItemDetailList();
    return;
  }
  labApplyId.value = row.id;
  reportId.value = row.reportId || "";
  getItemDetailList();
};

const handleOpenLzrz = () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条样本数据");
    return;
  }
  lzrzDialogRef.value.open(currentRow.value);
};

// 查询
const handleSearch = async () => {
  await tableRef.value?.getList({}, true);
  currentRow.value = null;
  labApplyId.value = "";
  reportId.value = "";
  getItemDetailList();

  // 如果没有选中任何行，默认选中第一行
  if (tableRef.value && !labApplyId.value) {
    const tableData = tableRef.value.tableData;
    if (tableData && tableData.length > 0) {
      tableRef.value.$refs.elTableRef?.setCurrentRow(tableData[0]);
    }
  }
};

// 重置查询条件
const handleReset = () => {
  Object.assign(query.value, {
    barCode: "",
    dateType: "",
    dateRange: [dayjs().format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认当天
    applyDeptId: "",
    keyword: "",
    isPrinted: ""
  });
  handleSearch();
};

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

/**
 * 转运单按钮
 */
const handleTransferOrder = () => {
  ElMessage.warning("转运单功能暂未接入");
};

/**
 * 打印按钮 - 批量打印 PDF
 */
const handleImagePrint = () => {
  if (!selectedRows.value?.length) {
    ElMessage.warning("请选择要打印的数据");
    return;
  }

  // 从选中的行数据中提取报告 URL（PDF 链接）
  const pdfUrls = selectedRows.value.map((row) => row.reportUrl).filter((url) => url); // 过滤空值

  if (!pdfUrls.length) {
    ElMessage.warning("选中数据中没有可打印的报告");
    return;
  }

  // 调用 PDF 打印（逐个打印）
  imagePrintRef.value?.printPdf(pdfUrls);
};

/**
 * 报告单按钮 - 预览报告 PDF
 */
const handlePrintReport = () => {
  if (!selectedRows.value?.length) {
    ElMessage.warning("请选择要预览的数据");
    return;
  }

  if (selectedRows.value.length > 1) {
    ElMessage.warning("报告预览只能选择单条数据，请重新选择");
    return;
  }

  const pdfUrl = selectedRows.value[0].reportUrl;

  if (!pdfUrl) {
    ElMessage.warning("选中数据中没有可预览的报告");
    return;
  }

  // 调用 PDF 预览弹窗
  imagePrintRef.value?.previewPdf(pdfUrl, "报告单预览");
};

// 组件挂载时加载数据
onMounted(() => {
  handleSearch();
});
</script>

<style scoped></style>
