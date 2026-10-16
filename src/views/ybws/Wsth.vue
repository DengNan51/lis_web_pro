<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="h-[48px] flex-shrink-0 bg-[#f9fafb] px-[12px] flex items-center gap-[12px] border-b border-[#e7e7e7]">
      <el-input v-model="queryForm.barCode" :suffixIcon="Search" placeholder="请输入条码号/就诊号/包裹号/姓名" clearable class="w-[273px]" @keyup.enter="handleSearch" />
      <div class="flex items-center gap-[8px] w-[323px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.9)]">退回时间</span>
        <el-date-picker :model-value="[queryForm.startTime, queryForm.endTime]" :clearable="false" type="daterange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" format="YYYY-MM-DD" class="flex-1 !w-full" @update:model-value="handleDateRangeChange" @change="handleSearch" />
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
          <el-button @click="handlePrintPackageBarcode">包裹码打印</el-button>
          <el-button @click="handlePrintBarcode">重打条码</el-button>
          <el-button class="danger-outline-btn" @click="handleReturnSample">退回样本</el-button>
        </div>
        <div class="sample-statistics">
          <span v-for="(sampleNum, sampleTypeName) in sampleNumMap" :key="sampleTypeName" class="sample-stat-item">
            <!--<i class="sample-stat-mark"></i>-->
            {{ sampleTypeName }} {{ sampleNum }}
          </span>
        </div>
      </div>

      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" class="ybws-table h-full" :columns="returnColumns" :pagination-is-show="false" :indexType="false" :isShowSelection="true" :selectionWidth="50" :is-loading="true" :get-list-api="getListApi" @handleSelectionChange="handleSelectionChange">
          <template #sendStatusName="{ row }">
            <span class="status-tag status-tag-danger">{{ row.sendStatusName }}</span>
          </template>
          <!-- 仅急查样本显示急查标志 -->
          <template #urgentFlag="{ row }">
            <el-tag v-if="row.urgentFlag == 1" type="danger" effect="dark" size="small">急</el-tag>
            <span v-else></span>
          </template>
        </ShowTable>
      </div>
    </div>
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { Search } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl.js";
import { getPrintConfigApi } from "@/api/server/print";
import { ybws_getDeliveryList } from "@/api/server/ybws/ybws";
import { ybjy_left_ybjs } from "@/api/server/ybjy/ybjy_left_yb.js";
import { usePdfPrint } from "@/hooks/usePdfPrint";

// 获取当天查询时间范围
const getDefaultDateRange = () => {
  const today = dayjs().format("YYYY-MM-DD");
  return [today, today];
};

// 获取退回列表接口使用的查询字段
const getDefaultQueryForm = () => {
  const dateRange = getDefaultDateRange();
  return {
    barCode: "",
    startTime: dateRange[0],
    endTime: dateRange[1],
    orgId: "",
    isSend: 2
  };
};

const queryForm = ref(getDefaultQueryForm());
const tableRef = ref();
const sampleNumMap = ref({});
const selectedSampleRows = ref([]);
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printPdf, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();
const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};
// 配送方式显示值与运送单弹窗的选项保持一致
const deliveryWayOptions = [
  { label: "快递配送", value: "1" },
  { label: "自行配送", value: "2" }
];
const returnColumns = ref([
  { prop: "deliveryReturnTime", label: "退回时间", width: 160 },
  { prop: "deliveryReturnType", label: "退回类型", width: 120 },
  { prop: "deliveryReturnReason", label: "退回原因", minWidth: 140, showOverflowTooltip: true },
  { prop: "packageNo", label: "包裹号", width: 150 },
  { prop: "patientName", label: "患者姓名", width: 172 },
  { prop: "patientSexName", label: "性别", width: 88 },
  { prop: "age", label: "年龄", width: 81 },
  { prop: "barCode", label: "条码号", width: 120 },
  { prop: "visitNo", label: "就诊号", width: 98 },
  { prop: "appliedItems", label: "检测项目", width: 98 },
  { prop: "labApplyItems", label: "医嘱项目", width: 98 },
  { prop: "sampleTubeName", label: "分管类型", width: 98 },
  { prop: "sampleTypeName", label: "样本类型", width: 98 },
  { prop: "urgentFlag", label: "急", width: 46, align: "center" },
  { prop: "deliveryCode", label: "外送单号", width: 98 },
  { prop: "deliveryWayName", label: "配送方式", width: 98, format: (row) => deliveryWayOptions.find((option) => option.value == row.deliveryWay)?.label },
  { prop: "deliveryCompany", label: "快递公司", width: 98 },
  { prop: "sendOrgName", label: "送检机构", width: 98 },
  { prop: "inspectUserName", label: "送检人", width: 98 },
  { prop: "deliveryTime", label: "外送时间", width: 151 },
  { prop: "receiveOrgName", label: "检测机构", width: 98 },
  { prop: "deliverySignUserName", label: "外送签收人", width: 98 },
  { prop: "deliverySignTime", label: "外送签收时间", width: 151 },
  { prop: "sampleTime", label: "采样时间", width: 151 },
  { prop: "sampleUserName", label: "采样员", width: 98 },
  { prop: "sendStatusName", label: "样本状态", width: 95 },
  { prop: "patientId", label: "登记号", width: 98 },
  { prop: "applyDeptName", label: "开单科室", width: 98 },
  { prop: "applyUserName", label: "开单医生", width: 98 },
  { prop: "applyCode", label: "申请单号", width: 98 },
  { prop: "applyTime", label: "申请时间", width: 151 },
  { prop: "visitTypeName", label: "病人来源", width: 98 },
  { prop: "phone", label: "联系电话", width: 110 },
  { prop: "diags", label: "诊断", width: 98 }
]);
// 将日期范围控件的值写入接口字段
const handleDateRangeChange = (dateRange) => {
  queryForm.value.startTime = dateRange[0];
  queryForm.value.endTime = dateRange[1];
};

// 表格查询接口
const getListApi = async () => {
  const response = await ybws_getDeliveryList({ ...queryForm.value });
  sampleNumMap.value = response.data.sampleNumMap;
  selectedSampleRows.value = [];
  return {
    ...response,
    data: {
      records: response.data.vos.records,
      total: response.data.vos.total
    }
  };
};

// 记录当前勾选的外送退回样本
const handleSelectionChange = (rows) => {
  selectedSampleRows.value = rows;
};

// 查询按钮事件
const handleSearch = () => {
  tableRef.value.getList();
};

// 重置按钮事件
const handleReset = () => {
  queryForm.value = getDefaultQueryForm();
  tableRef.value.getList();
};

// 按包裹号去重后合并 packageCode，一次提交打印任务
const handlePrintPackageBarcode = async () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要打印包裹码的样本");
    return;
  }
  const packageNos = [...new Set(selectedSampleRows.value.map((row) => row.packageNo).filter(Boolean))];
  if (!packageNos.length) {
    ElMessage.warning("所选样本没有包裹号");
    return;
  }

  const packageSamples = packageNos.map((packageNo) => selectedSampleRows.value.find((item) => item.packageNo == packageNo));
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

// 重打当前勾选样本的条码
const handlePrintBarcode = async () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要重打条码的样本");
    return;
  }

  try {
    const res = await getPrintConfigApi();
    await printBarcodeByVisitType(selectedSampleRows.value, {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode
    });
  } catch (error) {
    console.error("打印条码失败:", error);
  }
};

// 二次确认后退回当前勾选的样本
const handleReturnSample = async () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要退回的样本");
    return;
  }
  const labApplyIds = selectedSampleRows.value.map((row) => row.labApplyId);
  try {
    await ElMessageBox.confirm("确认退回选中的样本？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
  } catch {
    return;
  }
  await ybjy_left_ybjs({ labApplyIds });
  ElMessage.success("退回成功");
  handleSearch();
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
.status-tag-danger {
  color: #fff;
  background: #d54941;
  border-color: #d54941;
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
}
.sample-stat-item-danger {
  color: #d54941;
}
.sample-stat-item-danger .sample-stat-mark {
  background: #d54941;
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
