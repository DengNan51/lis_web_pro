<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="h-[48px] flex-shrink-0 bg-[#f9fafb] px-[12px] flex items-center gap-[12px] border-b border-[#e7e7e7]">
      <el-input v-model="queryForm.barCode" :suffixIcon="Search" placeholder="请输入条码号/就诊号/包裹号/姓名" clearable class="w-[273px]" @keyup.enter="handleSearch" />
      <el-radio-group v-model="queryForm.isSend" @change="handleSearch">
        <el-radio :value="0">未外送</el-radio>
        <el-radio :value="1">已外送</el-radio>
      </el-radio-group>
      <div class="flex items-center gap-[8px] w-[323px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.9)]">{{ dateRangeLabel }}</span>
        <el-date-picker :model-value="[queryForm.startTime, queryForm.endTime]" :clearable="false" type="datetimerange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" format="YYYY-MM-DD" class="flex-1 !w-full" @update:model-value="handleDateRangeChange" @change="handleSearch" />
      </div>
      <div class="flex items-center gap-[8px] w-[200px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.9)]">检测机构</span>
        <searchSelectVal v-model="queryForm.orgId" placeholder="请选择" :httpFn="getPrganizationPage" label="orgName" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" class="flex-1" @change="handleSearch" />
      </div>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="px-[12px] py-[12px] flex-1 overflow-hidden flex flex-col">
      <div class="h-[44px] flex-shrink-0 flex items-start justify-between">
        <div class="flex items-center gap-[12px]">
          <el-button type="primary" @click="handleOutboundPack">打包</el-button>
          <el-button v-if="queryForm.isSend == 0" type="primary" @click="handleOutbound">外送</el-button>
          <el-button v-if="queryForm.isSend == 1" class="danger-outline-btn" @click="handleCancelDelivery">取消外送</el-button>
          <el-button class="danger-outline-btn" @click="handleReturnSample">退回样本</el-button>
          <el-button @click="handlePrintPackageBarcode">包裹码打印</el-button>
          <el-button @click="handlePrintBarcode">重打条码</el-button>
          <el-button @click="handleViewDeliveryOrder">查看运送单</el-button>
        </div>
        <div class="sample-statistics">
          <span v-for="(sampleNum, sampleTypeName) in sampleNumMap" :key="sampleTypeName" class="sample-stat-item">
            <!--<i class="sample-stat-mark"></i>-->
            {{ sampleTypeName }} {{ sampleNum }}
          </span>
        </div>
      </div>

      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" class="ybws-table h-full" :columns="sampleColumns" :pagination-is-show="true" :indexType="false" :isShowSelection="true" :selectionWidth="50" :is-loading="true" :get-list-api="getListApi" @handleSelectionChange="handleSelectionChange">
          <template #sendStatusName="{ row }">
            <span :class="row.sendStatus == 1 ? 'status-tag status-tag-success' : 'status-tag status-tag-warning'">{{ row.sendStatusName }}</span>
          </template>
          <template #urgentFlag="{ row }">
            <el-tag v-if="row.urgentFlag == 1" type="danger" effect="dark" size="small">急</el-tag>
            <div v-else></div>
          </template>
        </ShowTable>
      </div>

      <div class=" flex-shrink-0 mt-[12px] overflow-hidden">
        <div class="h-[30px] flex items-center mb-[12px]">
          <span class="text-[16px] font-[600] leading-[24px] text-[rgba(0,0,0,0.9)]">包裹列表 ({{ packageList.length }})</span>
        </div>
        <div v-loading="packageLoading" class="package-list">
          <div
            v-for="packageItem in packageList"
            :key="packageItem.packageNo"
            :class="['package-card', { 'package-card-selected': selectedPackageNo == packageItem.packageNo }]"
            @click="handlePackageClick(packageItem)"
          >
            <div class="package-card-header">
              <el-checkbox v-model="packageItem.checked" @click.stop @change="handlePackageSelection(packageItem, $event)">{{ packageItem.packageNo }}</el-checkbox>
              <!-- 包裹所有状态的显示 -->
              <span :class="packageItem.sendStatus == 1 ? 'status-tag status-tag-success' : 'status-tag status-tag-warning'">{{ packageItem.sendStatusName }}</span>
            </div>
            <div class="package-count">
              <span>总数 {{ packageItem.totalCount }}</span>
              <span>未外送 {{ getPackageUndeliveredCount(packageItem) }}</span>
            </div>
            <div class="package-card-actions">
              <!-- 已打包且未外送或已取消外送的包裹可以取消打包 -->
              <el-button v-if="packageItem.packageNo && (packageItem.sendStatus == 0 || packageItem.sendStatus == 2)" class="w-[88px]" @click.stop="handleCancelPack(packageItem.packageNo)">取消打包</el-button>
              <el-button v-if="packageItem.sendStatus == 0" type="primary" class="w-[102px]" @click.stop="handleOutboundOnePackage(packageItem.packageNo)">外送</el-button>
            </div>
          </div>
          <div v-if="!packageList.length" class="h-[150px] w-full flex items-center justify-center text-[14px] text-[rgba(0,0,0,0.4)]">暂无包裹</div>
        </div>
      </div>
      <div class="sample-pill-list">
        <div class="sample-pill" v-for="sampleItem in packageSamples" :key="`${sampleItem.barCode}-${sampleItem.applyId}-${sampleItem.deliveryId}`">
          <svg class="sample-pill-icon" viewBox="0 0 12 12" aria-hidden="true">
            <path
              d="M4.281 0.2055C4.33148 0.205302 4.38151 0.215099 4.42818 0.234326C4.47486 0.253554 4.51727 0.281831 4.55297 0.317529C4.58867 0.353226 4.61695 0.395637 4.63617 0.442315C4.6554 0.488994 4.6652 0.539017 4.665 0.5895V3.4005L0.94275 10.002C0.86325 10.1295 0.82125 10.2525 0.813 10.371C0.805725 10.4944 0.834939 10.6173 0.897 10.7242C0.982493 10.8636 1.10174 10.9791 1.24372 11.0601C1.38569 11.1411 1.54581 11.185 1.70925 11.1877H10.2908C10.452 11.1877 10.617 11.1398 10.7603 11.058C10.9043 10.9755 11.0265 10.8577 11.1045 10.7205C11.1604 10.6258 11.1896 10.5177 11.1893 10.4077C11.186 10.2991 11.1534 10.1933 11.0948 10.1017L7.38675 3.62625L7.33125 0.58875C7.80975 0.216 7.91475 0.24675 7.986 0.318C8.02173 0.353602 8.05006 0.395919 8.06937 0.442514C8.08867 0.48911 8.09858 0.539063 8.0985 0.5895V3.324L11.751 9.7065C11.883 9.92475 11.9513 10.161 11.955 10.398C11.9588 10.6343 11.897 10.8727 11.772 11.0955C11.6212 11.3554 11.4052 11.5715 11.1452 11.7222C10.8853 11.873 10.5905 11.9532 10.29 11.955H1.71C1.404 11.955 1.1055 11.871 0.8475 11.7217C0.588135 11.5737 0.373576 11.3584 0.2265 11.0985C0.100398 10.8746 0.0381391 10.6204 0.0465 10.3635C0.054 10.11 0.132 9.8565 0.279 9.61725L3.89775 3.312V0.5895C3.89755 0.53908 3.90732 0.489119 3.92651 0.442489C3.94569 0.39586 3.9739 0.353483 4.00951 0.317795C4.04513 0.282108 4.08745 0.253815 4.13405 0.234543C4.18064 0.215271 4.23058 0.205401 4.281 0.2055Z"
              fill="currentColor"
            />
            <path
              d="M8.571 0.75H3.42075C3.18375 0.75 2.9925 0.58275 2.9925 0.375C2.9925 0.16725 3.18375 0 3.42075 0H8.571C8.808 0 9 0.16725 9 0.375C9 0.58275 8.808 0.75 8.571 0.75ZM9.92625 8.0055H2.06775C1.83 8.0055 1.63875 7.8375 1.63875 7.6305C1.63875 7.42275 1.83 7.2555 2.06775 7.2555H9.92625C10.1632 7.2555 10.3545 7.42275 10.3545 7.6305C10.3545 7.8375 10.1617 8.0055 9.92625 8.0055Z"
              fill="currentColor"
            />
          </svg>
          <span>{{ sampleItem.barCode }}</span>
        </div>
      </div>
    </div>
    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />
    <PackDialog ref="packDialogRef" @saved="handlePackSaved" />
    <DeliveryOrderDialog ref="deliveryOrderDialogRef" @saved="refreshLists" @refresh="refreshLists" />
    <DialogThbb ref="dialogThbbRef" @refresh="handleSearch" />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import PackDialog from "./components/packDialog.vue";
import DeliveryOrderDialog from "./components/deliveryOrderDialog.vue";
import DialogThbb from "../ybqs/components/Dialog_thbb.vue";
import { Search } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import { ybws_cancelDelivery, ybws_cancelDeliveryPackage, ybws_getDeliveryList, ybws_getDeliveryPackageList } from "@/api/server/ybws/ybws";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl.js";
import { getPrintConfigApi } from "@/api/server/print";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";

// 获取最近一周查询时间范围
const getDefaultDateRange = () => {
  const today = dayjs();
  return [today.subtract(6, "day").format("YYYY-MM-DD"), today.format("YYYY-MM-DD")];
};

// 获取外送列表接口使用的查询字段
const getDefaultQueryForm = () => {
  const dateRange = getDefaultDateRange();
  return {
    barCode: "",
    startTime: dateRange[0],
    endTime: dateRange[1],
    isSend: 0,
    orgId: ""
  };
};

const queryForm = ref(getDefaultQueryForm());
const packageList = ref([]);
const packageLoading = ref(false);
const sampleList = ref([]);
const totalSampleNum = ref(0);
const sampleNumMap = ref({});
const selectedSampleRows = ref([]);
const selectedPackageNo = ref("");
const tableRef = ref();
const packDialogRef = ref();
const deliveryOrderDialogRef = ref();
const dialogThbbRef = ref();
// 配送方式显示值与运送单弹窗的选项保持一致
const deliveryWayOptions = [
  { label: "快递配送", value: "1" },
  { label: "自行配送", value: "2" }
];
// 按页面实际显示放宽易截断的文本列，保证关键信息完整展示
const sampleColumns = ref([
  { prop: "sendStatusName", label: "状态", width: 95, align: "center" },
  { prop: "packageNo", label: "包裹号", width: 150 },
  { prop: "patientName", label: "患者姓名", width: 172 },
  { prop: "patientSexName", label: "性别", width: 88 },
  { prop: "age", label: "年龄", width: 81 },
  { prop: "barCode", label: "条码号", width: 120 },
  { prop: "visitNo", label: "就诊号", width: 150 },
  { prop: "appliedItems", label: "检测项目", width: 220 },
  { prop: "labApplyItems", label: "医嘱项目", width: 220 },
  { prop: "sampleTubeName", label: "分管类型", width: 98 },
  { prop: "sampleTypeName", label: "样本类型", width: 98 },
  { prop: "urgentFlag", label: "急", width: 46, align: "center" },
  { prop: "deliveryCode", label: "外送单号", width: 98 },
  { prop: "deliveryWayName", label: "配送方式", width: 98, format: (row) => deliveryWayOptions.find((option) => option.value == row.deliveryWay)?.label },
  { prop: "deliveryCompany", label: "快递公司", width: 98 },
  { prop: "sendOrgName", label: "送检机构", width: 98 },
  { prop: "inspectUserName", label: "送检人", width: 98 },
  { prop: "deliveryTime", label: "外送时间", width: 150 },
  { prop: "receiveOrgName", label: "检测机构", width: 98 },
  { prop: "deliverySignUserName", label: "外送签收人", width: 98 },
  { prop: "deliverySignTime", label: "外送签收时间", width: 150 },
  { prop: "sampleTime", label: "采样时间", width: 150 },
  { prop: "sampleUserName", label: "采样员", width: 98 },
  { prop: "patientId", label: "登记号", width: 98 },
  { prop: "applyDeptName", label: "开单科室", width: 98 },
  { prop: "applyUserName", label: "开单医生", width: 98 },
  { prop: "applyCode", label: "申请单号", width: 98 },
  { prop: "applyTime", label: "申请时间", width: 150 },
  { prop: "visitTypeName", label: "病人来源", width: 98 },
  { prop: "phone", label: "联系电话", width: 98 },
  { prop: "diags", label: "诊断", width: 98 }
]);

// 使用通用的 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printPdf, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

// 根据外送状态展示对应的日期查询字段
const dateRangeLabel = computed(() => {
  return queryForm.value.isSend == 1 ? "外送时间" : "采样时间";
});

// 将日期范围控件的值写入接口字段
const handleDateRangeChange = (dateRange) => {
  queryForm.value.startTime = dateRange[0];
  queryForm.value.endTime = dateRange[1];
};

// 展示当前点击包裹内的样本条目
const packageSamples = computed(() => {
  const selectedPackage = packageList.value.find((packageItem) => packageItem.packageNo == selectedPackageNo.value);
  return selectedPackage ? selectedPackage.ids : [];
});

// 根据当前筛选条件生成样本和包裹接口共用的查询参数
const getQueryParams = () => {
  return { ...queryForm.value };
};

// 将包裹接口返回的申请单与样本明细关联
const syncPackageSamples = () => {
  packageList.value = packageList.value.map((item) => {
    return {
      ...item,
      checked: false,
      samples: sampleList.value.filter((sampleItem) => item.ids.some((idItem) => idItem.applyId == sampleItem.labApplyId && idItem.deliveryId == sampleItem.deliveryId))
    };
  });
  selectedPackageNo.value = packageList.value[0]?.packageNo || "";
};

// 单独请求包裹列表，包裹 loading 不阻塞样本表格
const getPackageList = async (params) => {
  packageLoading.value = true;
  try {
    const packageResponse = await ybws_getDeliveryPackageList(params);
    packageList.value = packageResponse.data;
    syncPackageSamples();
  } finally {
    packageLoading.value = false;
  }
};

// 请求样本明细，供 ShowTable 使用
const getListApi = async (pagination) => {
  const params = {
    ...getQueryParams(),
    ...pagination
  };
  const sampleResponse = await ybws_getDeliveryList(params);
  sampleList.value = sampleResponse.data.vos.records;
  syncPackageSamples();

  totalSampleNum.value = sampleResponse.data.totalSampleNum;
  sampleNumMap.value = sampleResponse.data.sampleNumMap;

  return {
    ...sampleResponse,
    data: {
      records: sampleList.value,
      total: sampleResponse.data.vos.total
    }
  };
};

// 同时刷新样本表格和包裹卡片
const refreshLists = () => {
  const params = getQueryParams();
  getPackageList(params);
  tableRef.value.getList();
};

// 使用接口返回的未外送样本数量
const getPackageUndeliveredCount = (packageItem) => {
  return packageItem.notSendCount;
};

// 查询按钮事件
// 按筛选条件查询外送样本
const handleSearch = () => {
  refreshLists();
};

// 重置按钮事件
// 重置筛选条件
const handleReset = () => {
  queryForm.value = getDefaultQueryForm();
  refreshLists();
};

// 外送按钮事件
// 外送操作入口
const handleOutbound = () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要外送的样本");
    return;
  }
  if (selectedSampleRows.value.some((row) => row.sendStatus == 1)) {
    ElMessage.warning("请选择未外送的样本");
    return;
  }
  const params = selectedSampleRows.value.map((row) => {
    return {
      applyId: row.labApplyId,
      deliveryId: row.deliveryId
    };
  });
  deliveryOrderDialogRef.value.open(params, true);
};

// 二次确认后取消已选样本的外送状态
const handleCancelDelivery = async () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要取消外送的样本");
    return;
  }
  if (selectedSampleRows.value.some((row) => row.sendStatus != 1)) {
    ElMessage.warning("请选择已外送的样本");
    return;
  }
  const deliveryRows = selectedSampleRows.value.filter((row) => row.deliveryId);
  if (!deliveryRows.length) {
    ElMessage.warning("所选样本没有可取消的外送记录");
    return;
  }
  let cancelReason = "";
  try {
    const { value } = await ElMessageBox.prompt("确认取消选中样本的外送？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      inputType: "textarea",
      inputPlaceholder: "请输入取消原因",
      inputValidator: (value) => {
        if (!value.trim()) {
          return "请输入取消原因";
        }
        return true;
      }
    });
    cancelReason = value.trim();
  } catch {
    return;
  }
  // 按最新接口文档批量提交外送单ID
  await ybws_cancelDelivery({
    deliveryIds: deliveryRows.map((row) => row.deliveryId),
    cancelReason: cancelReason
  });
  refreshLists();
};

// 表格多选事件，记录待打包样本
const handleSelectionChange = (rows) => {
  selectedSampleRows.value = rows;
};

// 卡片单选只控制下方样本条目展示，不影响表格勾选
const handlePackageClick = (packageItem) => {
  selectedPackageNo.value = packageItem.packageNo;
};

// 包裹勾选状态同步到其包含的样本明细
const handlePackageSelection = (packageItem, checked) => {
  packageItem.samples.forEach((sampleItem) => {
    tableRef.value.elTableRef.toggleRowSelection(sampleItem, checked);
  });
};

// 外送打包按钮事件，传入待打包样本参数并立即打开弹窗
const handleOutboundPack = () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要打包的样本");
    return;
  }
  const params = selectedSampleRows.value.map((row) => {
    return {
      applyId: row.labApplyId,
      deliveryId: row.deliveryId
    };
  });
  packDialogRef.value.open({ params });
};

// 查看运送单，已外送、已签收或已分发的样本均可查看
const handleViewDeliveryOrder = () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要查看运送单的样本");
    return;
  }
  if (selectedSampleRows.value.length > 1) {
    ElMessage.warning("查看运送单只能选择一条样本");
    return;
  }
  if (selectedSampleRows.value[0].sendStatus != 1 && selectedSampleRows.value[0].sendStatus != 3 && selectedSampleRows.value[0].sendStatus != 5) {
    ElMessage.warning("只有已外送、已签收或已分发的样本才能查看运送单");
    return;
  }
  const params = selectedSampleRows.value.map((row) => {
    return {
      applyId: row.labApplyId,
      deliveryId: row.deliveryId
    };
  });
  deliveryOrderDialogRef.value.open(params);
};

// 打印当前勾选条码，供包裹条码打印按钮复用
const printSelectedBarcodes = async (rows = selectedSampleRows.value) => {
  if (!rows?.length) {
    ElMessage.warning("请选择要操作的数据");
    return false;
  }

  const res = await getPrintConfigApi();
  const baseConfig = {
    serverUrl: res.serverUrl,
    token: res.token,
    projectCode: res.projectCode
  };

  const printResult = await printBarcodeByVisitType(rows, baseConfig);
  return !!printResult;
};

// 按包裹号去重后合并 packageCode，一次提交打印任务
const printPackageBarcodes = async (rows) => {
  const packageNos = [...new Set(rows.map((row) => row.packageNo).filter(Boolean))];
  if (!packageNos.length) {
    ElMessage.warning("请选择有包裹号的样本");
    return;
  }
  const packageSamples = packageNos.map((packageNo) => rows.find((item) => item.packageNo == packageNo));
  const templateId = packageSamples[0].packagePrintTemplate;
  // 一次打印只能使用一个模板，避免不同模板的包裹被错误合并
  if (packageSamples.some((item) => item.packagePrintTemplate != templateId)) {
    ElMessage.warning("包裹打印模板不一致，无法合并为一次打印任务");
    return;
  }

  try {
    const res = await getPrintConfigApi();
    await printPdf({
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode,
      templateId,
      mode: "realtime",
      printMode: "auto",
      headless: true,
      forceRemount: true,
      waitForReady: true,
      queryParams: { packageCode: packageNos.join(",") }
    });
  } catch (error) {
    console.error("包裹码打印失败:", error);
  }
};

// 手动打印表格勾选样本的包裹条码
const handlePrintPackageBarcode = async () => {
  try {
    await printPackageBarcodes(selectedSampleRows.value);
  } finally {
    refreshLists();
  }
};

// 打包成功后查询实际提交样本的最新包裹与模板，按勾选状态触发打印
const handlePackSaved = async ({ samples, printAfterPack }) => {
  try {
    if (!printAfterPack) return;
    const rows = [];
    for (const sample of samples) {
      // 外送状态和采样时间范围与当前筛选条件保持一致
      const response = await ybws_getDeliveryList({ barCode: sample.barCode, isSend: queryForm.value.isSend, startTime: queryForm.value.startTime, endTime: queryForm.value.endTime, pageNum: 1, pageSize: 20 });
      rows.push(...response.data.vos.records.filter((item) => item.barCode == sample.barCode && item.labApplyId == sample.labApplyId));
    }
    await printPackageBarcodes(rows);
  } catch (error) {
    console.error("打包后打印包裹码失败:", error);
  } finally {
    refreshLists();
  }
};

// 重打条码按钮事件
const handlePrintBarcode = async () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要重打条码的样本");
    return;
  }

  try {
    await printSelectedBarcodes();
  } catch (error) {
    console.error("打印包裹条码失败:", error);
  } finally {
    refreshLists();
  }
};

// 退回样本按钮事件
// 复用样本签收的退回标本弹窗，并带入当前勾选样本
const handleReturnSample = () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要退回的样本");
    return;
  }
  dialogThbbRef.value.open(selectedSampleRows.value);
};

// 确认后取消指定包裹的打包状态
const handleCancelPack = async (packageNo) => {
  const packageItem = packageList.value.find((item) => item.packageNo == packageNo);
  if (packageItem.sendStatus != 0 && packageItem.sendStatus != 2) {
    ElMessage.warning("当前状态的包裹不能取消打包");
    return;
  }
  try {
    await ElMessageBox.confirm("确认取消该包裹打包？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
  } catch {
    return;
  }
  const params = {
    applyIds: packageItem.ids.map((item) => item.applyId),
    deliveryIds: packageItem.ids.filter((item) => item.deliveryId).map((item) => item.deliveryId)
  };
  await ybws_cancelDeliveryPackage(params);
  refreshLists();
};

// 外送单个包裹按钮事件
// 打开指定包裹的运送单弹窗
const handleOutboundOnePackage = (packageNo) => {
  const targetPackage = packageList.value.find((packageItem) => packageItem.packageNo == packageNo);
  if (!targetPackage) {
    return;
  }
  if (targetPackage.sendStatus == 1) {
    ElMessage.warning("已外送的包裹不能重复外送");
    return;
  }
  const params = targetPackage.samples.map((sampleItem) => {
    return {
      applyId: sampleItem.labApplyId,
      deliveryId: sampleItem.deliveryId
    };
  });
  deliveryOrderDialogRef.value.open(params, true);
};
// 组件初始化
// 首次进入页面主动触发表格查询
onMounted(() => {
  refreshLists();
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
.status-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 50px;
  height: 24px;
  padding: 2px 8px;
  border-radius: 9999px;
  border: 0.5px solid;
  font-size: 12px;
  line-height: 20px;
}
.status-tag-success {
  color: #fff;
  background: #2ba471;
  border-color: #2ba471;
}
.status-tag-warning {
  color: #fff;
  background: #3562ec;
  border-color: #3562ec;
}
.package-card {
  width: 258px;
  height: 150px;
  flex-shrink: 0;
  padding: 16px;
  border-radius: 8px;
  border: 1px solid #e7e7e7;
  background: #fff;
  cursor: pointer;
}
.package-card-selected {
  border-radius: 12px;
  border: 1px solid #3562ec;
  background: linear-gradient(180deg, #d3deff 0%, #fff 26.67%);
  box-shadow: 0 0 8px 0 rgba(40, 83, 213, 0.25);
}
.package-list {
  display: flex;
  gap: 12px;
  min-height: 150px;
  overflow-x: auto;
}
.sample-pill-list {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  margin-top: 12px;
  overflow-x: auto;
}
.sample-pill {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  height: 38px;
  flex-shrink: 0;
  padding: 4px 12px;
  border: 1px solid #d9e1ff;
  border-radius: 8px;
  background: #f2f3ff;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}
.sample-pill-icon {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}
.package-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
/* 包裹号按剩余空间省略，状态保留完整宽度 */
.package-card-header :deep(.el-checkbox) {
  flex: 1;
  min-width: 0;
  margin-right: 0;
}
.package-card-header :deep(.el-checkbox__label) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.package-card-header .status-tag {
  flex-shrink: 0;
  white-space: nowrap;
}
.package-count {
  display: inline-flex;
  align-items: center;
  gap: 20px;
  height: 22px;
  margin-top: 20px;
  color: rgba(0, 0, 0, 0.6);
  font-size: 14px;
  line-height: 22px;
}
.package-card-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 20px;
}
.sample-statistics {
  display: flex;
  align-items: center;
  gap: 24px;
  height: 32px;
  color: rgba(0, 0, 0, 0.9);
  font-size: 14px;
  line-height: 22px;
}
.sample-stat-item {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
}
.sample-stat-mark {
  display: inline-block;
  width: 12px;
  height: 12px;
  background: #2ba471;
}
.sample-stat-item:nth-child(4n + 2) .sample-stat-mark {
  background: #a1a1aa;
}
.sample-stat-item:nth-child(4n + 3) .sample-stat-mark {
  background: #e37318;
}
.sample-stat-item:nth-child(4n) .sample-stat-mark {
  background: #3562ec;
}
.ybws-table :deep(.el-table__header th.el-table__cell) {
  height: 40px;
  padding: 0;
  background: #f3f3f3;
}
.ybws-table :deep(.el-table__body td.el-table__cell) {
  height: 40px;
  padding: 0;
}
</style>
