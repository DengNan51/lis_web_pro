<!--
 * @Description: 已分发页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-[12px] flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-input v-model="query.keyword" placeholder="条码号/包裹号" clearable class="w-[240px]" @keyup.enter="handleSearch" />

        <span class="text-sm text-gray-600">送检时间</span>
        <el-date-picker
          v-model="query.deliveryDate"
          type="datetimerange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          class="!w-[360px]"
          :default-time="[dayjs().format('YYYY-MM-DD 00:00:00'), dayjs().format('YYYY-MM-DD 23:59:59')]"
        />

        <span class="text-sm text-gray-600">就诊类型</span>
        <el-select v-model="query.groupType" placeholder="全部" clearable class="w-[180px]">
          <el-option label="全部" value="" />
          <el-option v-for="item in dicts.visitType" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>

        <div class="flex items-center">
          <span class="text-sm text-gray-600">送检科室</span>
          <el-select v-model="query.dept" placeholder="请选择所属科室" class="w-[200px] ml-2" clearable>
            <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name" :value="item.value" />
          </el-select>
        </div>

        <span class="text-sm text-gray-600">检验组</span>
        <searchSelectVal v-model="query.groupId" placeholder="请选择" clearable class="!w-[240px]" :httpFn="jyzsz_getTableList" label="tname" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" />

        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <div class="flex items-center gap-2">
        <el-button @click="handelConfig('print_cdtm')">重打条码</el-button>
        <el-button @click="handelConfig('ybth')">退回标本</el-button>
      </div>

      <!-- 统计信息标识-->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2" v-for="(item, index) in tagCount" :key="index">
          <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
          <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
        </div>
        <!-- <el-tag type="danger" size="small" class="cursor-pointer" @click="handleShowException">签收失败({{ statistics.fail }})</el-tag> -->
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" @handleSelectionChange="handleSelectionChange">
        <template #sampleTubeName="{ row }">
          <el-tag class='w-full' :color="row.color" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
        </template>
        <template #urgentFlag="{ row }">
          <el-tag type="danger" v-if="row.urgentFlag">急</el-tag>
          <span v-else></span>
        </template>
      </ShowTable>
    </div>

    <!-- 重打条码弹窗 -->
    <Dialog_cdtm ref="dialogCdtmRef" :title="printDialogTitle" :columns="printDialogColumns" @refresh="handleSearch" />

    <!-- 退回标本弹窗 -->
    <Dialog_thbb ref="dialogThbbRef" :status="7" @refresh="handleSearch" />

    <!-- 签收失败弹窗 -->
    <Dialog_qssb ref="dialogQssbRef" @refresh="handleSearch" />

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import Dialog_cdtm from "@/views/ybcj/components/Dialog_print_hd.vue";
import Dialog_thbb from "./Dialog_thbb.vue";
import Dialog_qssb from "./Dialog_qssb.vue";
import { ybqs_getTableListByStatus, ybqs_statisticsCount } from "@/api/server/ybqs/ybqs.js";
import { cyzwh_getTableList,jyzsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { useDicts } from "@/hooks/useDicts";
import { getPrintConfigApi } from "@/api/server/print"
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";

import dayjs from "dayjs";
const { dicts } = useDicts([
  "dept", //科室下拉框
  "visitType" //就诊类型
]);

const tableRef = ref();
const selectedRows = ref([]);
const dialogCdtmRef = ref(); // 重打条码弹窗
const dialogThbbRef = ref(); // 退回标本弹窗
const dialogQssbRef = ref(); // 签收失败弹窗
const printDialogTitle = ref("");
const printDialogColumns = ref([]);

const query = reactive({
  keyword: "",
  deliveryDate: [dayjs().format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")],
  groupType: "",
  dept: "",
  groupId: "",
  hospital: ""
});

const statistics = reactive({
  fail: 5 // 默认值，实际应从Mock或API获取
});

const tagCount = ref([]);

const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "packageCode", label: "包裹号", minWidth: 120 },
  { prop: "deliveryCode", label: "配送单号", minWidth: 140 },
  { prop: "externalOrgName", label: "送检机构", minWidth: 120 },
  { prop: "visitNo", label: "登记号", minWidth: 140 },
  { prop: "bedNo", label: "床号", minWidth: 80 },
  { prop: "urgentFlag", label: "急", minWidth: 60 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "genderName", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 70 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100,showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "appliedItems", label: "申请项目", minminWidth: 150, showOverflowTooltip: true },
  { prop: "statusName", label: "样本状态", minWidth: 100 },
  { prop: "groupName", label: "检验组", minWidth: 100 },
  { prop: "distributeTime", label: "分发时间", minWidth: 160 },
  { prop: "deliveryWay", label: "配送方式", minWidth: 100 },
  { prop: "deliveryCompany", label: "快递公司", minWidth: 120 },
  { prop: "deliveryTime", label: "配送时间", minWidth: 160 },
  { prop: "outHospitalNo", label: "门诊号", minWidth: 100 },
  { prop: "inHospitalNo", label: "住院号", minWidth: 100 },
  { prop: "sampleTime", label: "采样时间", minWidth: 160 },
  { prop: "inspectTime", label: "送检时间", minWidth: 160 },
  { prop: "applyDeptName", label: "申请科室", minWidth: 120 },
  { prop: "applyUserName", label: "申请人", minWidth: 100 },
  { prop: "applyCode", label: "申请单号", minWidth: 140 },
  { prop: "visitTypeName", label: "就诊类型", minWidth: 100 },
  { prop: "phone", label: "联系电话", minWidth: 120 },
  { prop: "sendDeptName", label: "送检科室", minWidth: 120 },
  { prop: "diags", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];

// 使用通用的 PDF 打印 Hook
const {
  pdfViewerRef: printViewerRef,
  pdfPrintConfig,
  printPdf,
  handlePdfReady,
  handlePdfError
} = usePdfPrint();

// 保存当前打印的条码
const currentBarcodes = ref('');

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: () => handlePdfReady(currentBarcodes.value),
  onError: handlePdfError
};

// 获取样本类型统计数据
const getTagCountData = async () => {
  try {
    const res = await ybqs_statisticsCount({
      status: 7, // 7:已分发
      startTime: query.deliveryDate?.[0],
      endTime: query.deliveryDate?.[1],
      sendDept: query.dept,
      visitType: query.groupType,
      keyword: query.keyword,
      groupId: query.groupId
    });
    if (res && res.data) {
      tagCount.value = res.data;
    }
  } catch (error) {
    console.error("获取统计数据失败:", error);
  }
};

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 20;

  const res = await ybqs_getTableListByStatus({
    pageNum,
    pageSize,
    keyword: query.keyword,
    barCode: query.keyword,
    startTime: query.deliveryDate?.[0],
    endTime: query.deliveryDate?.[1],
    visitType: query.groupType,
    sendDept: query.dept,
    groupId: query.groupId,
    status: 7 // 7:已分发
  });
  return res;
};

const handleSearch = () => {
  tableRef.value?.getList({}, true);
  getTagCountData();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 查看签收失败
const handleShowException = () => {
  dialogQssbRef.value?.open();
};

// 重置
const handleReset = () => {
  Object.assign(query, {
    keyword: "",
    deliveryDate: [dayjs().format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")],
    groupType: "",
    dept: "",
    groupId: "",
    hospital: ""
  });
  handleSearch();
};

// 统一操作处理 - 使用配置化模式
const handelConfig = async (action) => {
  const actionConfig = {
    // 重打条码
    print_cdtm: {
      needSelection: true,
      handler: async () => {
        // 打开打印回单弹窗
        // printDialogTitle.value = "打印回单";
        // printDialogColumns.value = [
        //   { prop: "registrationNo", label: "登记号", minWidth: 120 },
        //   { prop: "patientName", label: "患者姓名", minWidth: 100 },
        //   { prop: "barcode", label: "条码号", minWidth: 140 },
        //   { prop: "orderTime", label: "开单时间", minWidth: 160 }
        // ];
        // dialogCdtmRef.value?.openDialog(selectedRows.value);

        const barcodes = selectedRows.value.map((e) => e.barCode)
        const barCodesStr = barcodes.join(',')
        
        // 保存条码供 handlePdfReady 使用
        currentBarcodes.value = barcodes;
        
        // 模拟从接口获取配置参数
        const res = await getPrintConfigApi();

        const dynamicConfig = {
          serverUrl: res.serverUrl,
          token: res.token,
          projectCode: res.projectCode,
          templateId: res.templateId
        };

        // 使用 Hook 提供的打印方法，传入动态获取的配置
        printPdf({
          ...dynamicConfig,
          queryParams: {
            barcode: barCodesStr
          }
        });
      }
    },
    // 退回标本
    ybth: {
      needSelection: true,
      handler: () => {
        dialogThbbRef.value?.open(selectedRows.value);
      }
    }
  };

  // 配置验证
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
    config.handler();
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

<style scoped lang="scss">
/* 签收失败标签点击效果 */
.cursor-pointer {
  cursor: pointer;
  transition: all 0.3s;
}

.cursor-pointer:hover {
  transform: scale(1.05);
  box-shadow: 0 2px 8px rgba(220, 38, 38, 0.3);
}
</style>
