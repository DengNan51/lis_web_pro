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
        <el-select v-model="query.isPrinted" placeholder="请选择" class="w-[150px] ml-2" clearable value-on-clear="" :empty-values="[null, undefined]">
          <el-option label="全部" value=""></el-option>
          <el-option label="未打印" value="0"></el-option>
          <el-option label="已打印" value="1"></el-option>
        </el-select>
      </div>

      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset" class="!m-0">重置</el-button>
      <el-button @click="() => lzrzDialogRef.open()" class="!m-0">流转日期</el-button>
      <el-button @click="" class="!m-0">转运单</el-button>
      <el-button @click="handleImagePrint" class="!m-0">批量打印</el-button>
      <el-button @click="handlePrintReport" class="!m-0">查看报告单</el-button>
    </div>

    <!-- 流程步骤-->
    <lzrz-steps :id="labApplyId"></lzrz-steps>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable
        ref="tableRef"
        :indexType="false"
        :columns="columns"
        :highlight-current-row="true"
        :pagination-is-show="true"
        :get-list-api="getListApi"
        :is-show-selection="true"
        :row-style="getRowStyle"
        @handleSelectionChange="handleSelectionChange"
        @handleCurrentChange="
          (row) => {
            labApplyId = row?.id;
          }
        "
      >
        <template #urgentFlag="{ row }">
          <el-tag type="danger" v-if="row.urgentFlag" size="small">急</el-tag>
          <span v-else></span>
        </template>
      </ShowTable>
    </div>

    <!-- PDF预览弹窗 -->
    <PdfViewerDialog ref="pdfViewerDialogRef" />

    <!-- 流转日期弹窗 -->
    <LzrzDialog ref="lzrzDialogRef"></LzrzDialog>

    <!-- 图片打印组件 -->
    <ImagePrint ref="imagePrintRef" />

    <!-- TemplatePrint 组件 -->
    <DialogTemplatePrint ref="templatePrintRef" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { useDicts } from "@/hooks/useDicts";
import dayjs from "dayjs";
import { useBusinessPermission } from "@/hooks/useDicts";
import LzrzSteps from "@/views/bgsz/components/lzrz-steps.vue";
import PdfViewerDialog from "@/components/PdfViewerDialog/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import LzrzDialog from "./components/lzrz_dialog.vue";
import { getSampleList } from "@/api/server/bgsz/bgsz.js";
import ImagePrint from "@/components/ImagePrint/index.vue";
import { useTemplatePrint } from "@/hooks/useTemplatePrint";
import DialogTemplatePrint from "@/components/templatePrint/index.vue";

const labApplyId = ref();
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

// 使用 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, handlePdfReady } = usePdfPrint();

// 初始化 TemplatePrint hook
const { templatePrintRef, openTemplatePrint } = useTemplatePrint();

const tableRef = ref();
const selectedRows = ref([]);
const pdfViewerDialogRef = ref(); // PDF预览弹框组件引用
const imagePrintRef = ref(); // 图片打印组件引用

const query = reactive({
  barCode: "",
  dateType: "",
  dateRange: [dayjs().format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认当天
  applyDeptId: "",
  keyword: "",
  isPrinted: ""
});

const columns = [
  { prop: "visitNo", label: "0就诊号", minWidth: 120 }, // 对应 visitNo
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
    ...query,
    startTime: query.dateRange?.[0],
    stopTime: query.dateRange?.[1],
    dateRange: null
  });
};

// 查询
const handleSearch = async () => {
  await tableRef.value?.getList({}, true);
  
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
  Object.assign(query, {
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
 * 打印按钮 - 批量打印图片
 */
const handleImagePrint = () => {
  if (!selectedRows.value?.length) {
    ElMessage.warning("请选择要打印的数据");
    return;
  }

  // 从选中的行数据中提取图片URL
  // 根据实际数据结构调整字段名，这里假设有 imageUrl 或 barCodeImage 字段
  const imageUrls = selectedRows.value
    .map((row) => {
      // 根据实际业务需求调整图片URL字段
      // 可能是条码图片、报告图片等
      return row.reportUrl || row.barCodeImage || row.reportImage;
    })
    .filter((url) => url); // 过滤空值

  if (!imageUrls.length) {
    ElMessage.warning("选中数据中没有可打印的内容");
    return;
  }

  // 调用图片打印组件
  imagePrintRef.value?.print(imageUrls);
};

/**
 * 报告单按钮 - 预览报告
 */
const handlePrintReport = async () => {
  if (!selectedRows.value?.length) {
    ElMessage.warning("请选择要预览的数据");
    return;
  }

  if (selectedRows.value.length > 1) {
    ElMessage.warning("报告预览只能选择单条数据，请重新选择");
    return;
  }

  try {
    // 获取选中的单条数据
    const selectedRow = selectedRows.value[0];

    // 构建预览数据
    const previewData = {
      id: selectedRow.id,
      // 根据实际数据结构添加必要字段，如模板ID等
      printTemplate: selectedRow.printTemplate || selectedRow.templateId,
      microbeIds: selectedRow.microbeIds || [selectedRow.id]
    };

    await openTemplatePrint({
      rowData: previewData,
      model: "preview", // 预览模式
      title: "报告单预览",
      showPrintBtn: false, // 显示打印按钮，用户可选择是否打印
      silent: false // 非静默模式，显示预览弹窗
    });
  } catch (error) {
    console.error("预览报告失败:", error);
    ElMessage.error("预览报告失败，请重试");
  }
};

// 组件挂载时加载数据
onMounted(() => {
  handleSearch();
});
</script>

<style scoped></style>