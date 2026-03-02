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
      <el-input v-model="query.barCode" placeholder="请输入条码号" clearable class="w-[240px]" @keyup.enter="handleSearch" />

      <el-select v-model="query.dateType" placeholder="检验日期" clearable class="w-[240px]">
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
        class="!w-[360px]"
        :default-time="[dayjs().format('YYYY-MM-DD 00:00:00'), dayjs().format('YYYY-MM-DD 23:59:59')]"
      />

      <div class="flex items-center">
        <span class="text-sm text-gray-600">科室</span>
        <el-select v-model="query.applyDeptId" placeholder="请选择科室" class="w-[200px] ml-2" clearable>
          <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name" :value="item.value" />
        </el-select>
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600">患者搜索</span>
        <el-input v-model="query.keyword" placeholder="请输入姓名/住院号/门诊号" class="w-[200px] ml-2" clearable></el-input>
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600">打印状态</span>
        <el-select v-model="query.isPrinted" placeholder="请选择" class="w-[200px] ml-2" clearable value-on-clear="" :empty-values="[null, undefined]">
          <el-option label="全部" value=""></el-option>
          <el-option label="未打印" value="0"></el-option>
          <el-option label="已打印" value="1"></el-option>
        </el-select>
      </div>

      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset" class="!m-0">重置</el-button>
      <el-button @click="() => lzrzDialogRef.open()" class="!m-0">流转日期</el-button>
      <el-button @click="" class="!m-0">转运单</el-button>
      <el-button @click="handlePrintBarcode" class="!m-0">打印</el-button>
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

    <LzrzDialog ref="lzrzDialogRef"></LzrzDialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybcj_getTableListByStatus, ybcj_confirmBarcode_qrtm, ybcj_confirmSample_qrcy, ybcj_statisticsCount } from "@/api/server/ybcj/ybcj.js";
import { useDicts } from "@/hooks/useDicts";
import dayjs from "dayjs";
import { useBusinessPermission } from "@/hooks/useDicts";
import { useSso } from "@/stores/sso.js";
import LzrzSteps from "@/views/bgsz/components/lzrz-steps.vue";
import PdfViewerDialog from "@/components/PdfViewerDialog/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { getPrintConfigApi } from "@/api/server/print";
import LzrzDialog from "./components/lzrz_dialog.vue";
import { getSampleList } from "@/api/server/bgsz/bgsz.js";

const labApplyId = ref();

const lzrzDialogRef = ref();

const { businessPermission } = useBusinessPermission([
  "qcl_001", //确认条码
  "qcl_006" //是否启用打印回执单功能
]);
const store_sso = useSso();
const { dicts } = useDicts([
  "dept" //科室
]);

// 使用 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, handlePdfReady } = usePdfPrint();

const tableRef = ref();
const selectedRows = ref([]);
const pdfViewerDialogRef = ref(); // PDF预览弹框组件引用

const query = reactive({
  barCode: "",
  dateType: "",
  dateRange: [dayjs().format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认当天
  applyDeptId: "",
  keyword: "",
  isPrinted: ""
});
const columns = [
  { prop: "bedNo", label: "床号", minWidth: 100 },
  { prop: "outpatientNum", label: "门诊号", minWidth: 120 },
  { prop: "hospitalizationNum", label: "住院号", minWidth: 120 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别", minWidth: 60 },
  { prop: "patientAge", label: "年龄", minWidth: 70 },
  { prop: "testTypeName", label: "检验类型", minWidth: 120 },
  { prop: "sampleGroupName", label: "样本类型", minWidth: 100 },
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "urgentFlag", label: "急", minWidth: 90 },
  { prop: "applyItems", label: "申请项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "statusName", label: "样本状态", minWidth: 100 },
  { prop: "reportTime", label: "报告时间", minWidth: 160 },
  { prop: "receiveTime", label: "核收时间", minWidth: 160 },
  { prop: "testTime", label: "检验时间", minWidth: 160 },
  { prop: "sendTime", label: "送检时间", minWidth: 160 },
  { prop: "outsourceSourceOrg", label: "外送来源机构", minWidth: 140 },
  { prop: "outsourceOrg", label: "外送机构", minWidth: 140 },
  { prop: "applyTime", label: "医嘱时间", minWidth: 160 },
  { prop: "applyDeptName", label: "下嘱科室", minWidth: 120 },
  { prop: "applyUserName", label: "下嘱医师", minWidth: 100 },
  { prop: "applyCode", label: "申请单号", minWidth: 140 },
  { prop: "visitType", label: "病人类型", minWidth: 100 },
  { prop: "wardName", label: "病区", minWidth: 120 },
  { prop: "phone", label: "联系电话", minWidth: 120 }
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
const handleSearch = () => {
  tableRef.value?.getList({}, true);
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
};

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

/**
 * 通用打印处理方法
 * @param {String} serviceType - 打印服务类型 ('lis-report' 或 'lis-barcode')
 * @param {Boolean} showPreview - 是否显示预览弹窗
 */
const handlePrint = async (serviceType, showPreview = false) => {
  if (!selectedRows.value?.length) {
    ElMessage.warning("请先选择要打印的数据");
    return;
  }

  const barcodes = selectedRows.value.map((e) => e.barCode);
  const barCodesStr = barcodes.join(",");

  try {
    // 获取打印配置参数
    const res = await getPrintConfigApi();

    const baseConfig = {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode,
      templateId: res.templateId,
      serviceType
    };

    if (showPreview) {
      // 打印预览：显示弹窗
      Object.assign(pdfPrintConfig, {
        ...baseConfig,
        show: false // 不显示 PdfPrintProvider，使用 PdfViewerDialog
      });

      pdfViewerDialogRef.value?.openDialog(
        {
          ...baseConfig,
          mode: "preview",
          queryParams: { barcode: barCodesStr },
          barCodes: barCodesStr,
          onPrint: async (dialogPdfViewerRef, serviceType, barCodes) => {
            printViewerRef.value = dialogPdfViewerRef;
            pdfPrintConfig.serviceType = serviceType;
            await handlePdfReady(barCodes);
          }
        },
        "打印预览"
      );
    } else {
      // 直接打印
      ElMessage.info("直接打印功能开发中...");
    }
  } catch (error) {
    console.error("打印操作失败:", error);
    ElMessage.error("打印操作失败: " + (error?.message || "未知错误"));
  }
};

/**
 * 打印按钮 - 直接打印条码
 */
const handlePrintBarcode = () => handlePrint("lis-barcode", false);

/**
 * 报告单按钮 - 预览报告
 */
const handlePrintReport = () => handlePrint("lis-report", true);

// 状态变更处理
const handleStatusChange = async (action) => {
  const actionConfig = {
    // 采样窗口
    // cyck: {
    //   needSelection: false,
    //   handler: () => {
    //     const ids = selectedRows.value.map((row) => row.id);
    //     dialog_cyckRef.value.openDialog(ids);
    //   }
    // },
  };

  const config = actionConfig[action];
  if (!config) {
    ElMessage.warning("未知操作");
    return;
  }

  if (config.needSelection && !selectedRows.value?.length) {
    ElMessage.warning("请选择要操作的数据");
    return;
  }

  try {
    await config.handler();
    handleSearch();
  } catch (error) {
    console.error(`${action}操作失败:`, error);
    // ElMessage.error(error?.message || "操作失败");
  }
};

// 组件挂载时加载数据
onMounted(() => {
  handleSearch();
});
</script>

<style scoped></style>
