<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="h-[48px] flex-shrink-0 bg-[#f9fafb] px-[12px] flex items-center gap-[12px] border-b border-[#e7e7e7]">
      <el-input v-model="queryForm.keyword" :suffixIcon="Search" placeholder="请输入条码号/就诊号/包裹号/姓名" clearable class="w-[273px]" @keyup.enter="handleSearch" />
      <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.9)]">状态</span>
      <el-radio-group v-model="queryForm.receiveStatus" @change="handleSearch">
        <el-radio :value="0">全部</el-radio>
        <el-radio :value="1">未签收</el-radio>
        <el-radio :value="3">已签收</el-radio>
        <el-radio :value="4">已拒收</el-radio>
        <el-radio :value="5">已分发</el-radio>
      </el-radio-group>
      <div class="flex items-center gap-[8px] w-[323px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.9)]">{{ dateRangeLabel }}</span>
        <el-date-picker v-model="queryForm.dateRange" :clearable="false" type="datetimerange" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" format="YYYY-MM-DD" class="flex-1 !w-full" @change="handleSearch" />
      </div>
      <div class="flex items-center gap-[8px] w-[200px]">
        <span class="flex-shrink-0 text-[14px] text-[rgba(0,0,0,0.9)]">送检机构</span>
        <searchSelectVal v-model="queryForm.orgId" placeholder="请选择" :httpFn="getPrganizationPage" label="orgName" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" class="flex-1" @change="handleSearch" />
      </div>
      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset">重置</el-button>
    </div>

    <div class="px-[12px] py-[12px] flex-1 overflow-hidden flex flex-col">
      <div class="h-[44px] flex-shrink-0 flex items-start justify-between">
        <div class="flex items-center gap-[12px]">
          <el-button type="primary" @click="handleConfirmSign">确认签收</el-button>
          <el-button type="primary" @click="handleDistribution">分发</el-button>
          <el-button @click="handlePrintBarcode">重打条码</el-button>
          <el-button class="danger-outline-btn" @click="handleRejectSample">拒收样本</el-button>
        </div>
        <div class="sample-statistics">
          <span v-for="(sampleNum, sampleTypeName) in sampleNumMap" :key="sampleTypeName" class="sample-stat-item">
            <i class="sample-stat-mark"></i>
            {{ sampleTypeName }} {{ sampleNum }}
          </span>
        </div>
      </div>

      <div class="flex-1 overflow-hidden">
        <ShowTable ref="tableRef" class="ybws-table h-full" :columns="receiveColumns" :pagination-is-show="true" :indexType="false" :isShowSelection="true" :selectionWidth="50" :is-loading="true" :get-list-api="getListApi" @handleSelectionChange="handleSelectionChange">
          <template #sendStatusName="{ row }">
            <span :class="row.sendStatusName == '已签收' ? 'status-tag status-tag-success' : 'status-tag status-tag-warning'">{{ row.sendStatusName }}</span>
          </template>
          <template #urgentFlag="{ row }">
            <el-tag v-if="row.urgentFlag == 1" type="danger" effect="dark" size="small">急</el-tag>
            <span v-else></span>
          </template>
        </ShowTable>
      </div>

      <div class="flex-shrink-0 mt-[12px] overflow-hidden">
        <div class="h-[30px] flex items-center mb-[12px]">
          <span class="text-[16px] font-[600] leading-[24px] text-[rgba(0,0,0,0.9)]">包裹列表 ({{ packageList.length }})</span>
        </div>
        <div class="package-list">
          <div
            v-for="packageItem in packageList"
            :key="packageItem.packageNo"
            :class="['package-card', { 'package-card-selected': selectedPackageNo == packageItem.packageNo }]"
            @click="handlePackageClick(packageItem)"
          >
            <div class="package-card-header">
              <el-checkbox :model-value="packageCheckedMap[packageItem.packageNo]" @click.stop @change="handlePackageSelection(packageItem, $event)">{{ packageItem.packageNo }}</el-checkbox>
              <span :class="packageItem.statusName == '已签收' ? 'status-tag status-tag-success' : 'status-tag status-tag-warning'">{{ packageItem.statusName }}</span>
            </div>
            <div class="package-count">
              <span>总数 {{ packageItem.totalCount }}</span>
              <span>未签收 {{ getPackageUnsignedCount(packageItem) }}</span>
            </div>
            <div class="package-card-actions">
              <el-button type="primary" class="w-[102px]" :disabled="packageItem.statusName == '已签收'" @click="handleSignPackage(packageItem.packageNo)">签收</el-button>
            </div>
          </div>
          <div v-if="!packageList.length" class="h-[150px] w-full flex items-center justify-center text-[14px] text-[rgba(0,0,0,0.4)]">暂无包裹</div>
        </div>
      </div>

      <div class="sample-pill-list">
        <div class="sample-pill" v-for="sampleItem in packageSamples" :key="`${sampleItem.barCode}-${sampleItem.packageNo}`">
          <span>{{ sampleItem.barCode }}</span>
          <span>{{ sampleItem.patientName }}</span>
        </div>
      </div>
    </div>
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />
    <ManualDistributionDialog ref="manualDistributionDialogRef" @saved="handleSearch" />
    <RejectSampleDialog ref="rejectSampleDialogRef" @saved="handleSearch" />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import ManualDistributionDialog from "./components/manualDistributionDialog.vue";
import RejectSampleDialog from "./components/rejectSampleDialog.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { getPrintConfigApi } from "@/api/server/print";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl.js";
import { ybws_getReceivePackageList, ybws_getReceiveList, ybws_receiveSave } from "@/api/server/ybws/ybws";

const getDefaultDateRange = () => {
  const today = dayjs().format("YYYY-MM-DD");
  return [today, today];
};

const queryForm = ref({
  keyword: "",
  receiveStatus: 1,
  dateRange: getDefaultDateRange(),
  orgId: ""
});
const tableRef = ref();
const selectedSampleRows = ref([]);
const manualDistributionDialogRef = ref();
const rejectSampleDialogRef = ref();
const sampleRows = ref([]);
const packageList = ref([]);
const packageData = ref([]);
const sampleNumMap = ref({});
const selectedPackageNo = ref("");
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();
const receiveColumns = ref([
  { prop: "sendStatusName", label: "状态", width: 95, align: "center" },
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
  { prop: "testGroupName", label: "检验组", width: 98 },
  { prop: "deliveryCode", label: "外送单号", width: 98 },
  { prop: "deliveryWayName", label: "配送方式", width: 98 },
  { prop: "deliveryCompany", label: "快递公司", width: 98 },
  { prop: "externalOrgName", label: "送检机构", width: 98 },
  { prop: "inspectUserName", label: "送检人", width: 98 },
  { prop: "deliveryTime", label: "外送时间", width: 151 },
  { prop: "sendOrgName", label: "检测机构", width: 98 },
  { prop: "deliverySignUserId", label: "外送签收人", width: 98 },
  { prop: "deliverySignTime", label: "外送签收时间", width: 151 },
  { prop: "sampleTime", label: "采样时间", width: 151 },
  { prop: "sampleUserName", label: "采样员", width: 98 },
  { prop: "patientId", label: "登记号", width: 98 },
  { prop: "applyDeptName", label: "开单科室", width: 98 },
  { prop: "applyUserName", label: "开单医师", width: 98 },
  { prop: "applyCode", label: "申请单号", width: 98 },
  { prop: "applyTime", label: "申请时间", width: 151 },
  { prop: "visitTypeName", label: "病人来源", width: 98 },
  { prop: "phone", label: "联系电话", width: 110 },
  { prop: "diags", label: "诊断", width: 98 }
]);

// 绑定隐藏打印组件，复用通用条码打印能力
const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

// 根据签收状态切换日期筛选字段
const dateRangeLabel = computed(() => {
  return queryForm.value.receiveStatus == 1 ? "外送时间" : "签收时间";
});

// 根据勾选样本同步包裹勾选状态
const packageCheckedMap = computed(() => {
  const selectedKeys = new Set(selectedSampleRows.value.map((item) => `${item.labApplyId}-${item.deliveryId}`));
  const result = {};
  packageList.value.forEach((packageItem) => {
    result[packageItem.packageNo] = packageItem.samples.length > 0 && packageItem.samples.every((sampleItem) => selectedKeys.has(`${sampleItem.labApplyId}-${sampleItem.deliveryId}`));
  });
  return result;
});

// 展示当前勾选包裹内的样本条码
const packageSamples = computed(() => {
  const selectedPackage = packageList.value.find((packageItem) => packageItem.packageNo == selectedPackageNo.value);
  return selectedPackage ? selectedPackage.samples : [];
});

// 生成样本接收查询参数
const getQueryParams = () => {
  return {
    barCode: queryForm.value.keyword,
    startTime: queryForm.value.dateRange?.[0],
    endTime: queryForm.value.dateRange?.[1],
    receiveStatus: queryForm.value.receiveStatus,
    orgId: queryForm.value.orgId
  };
};

// 用包裹接口结果和样本明细关联包裹下的样本
const syncPackageSamples = () => {
  packageList.value = packageData.value.map((item) => {
    return {
      ...item,
      statusName: item.sendStatusName,
      samples: sampleRows.value.filter((sampleItem) => item.ids.some((idItem) => idItem.applyId == sampleItem.labApplyId && idItem.deliveryId == sampleItem.deliveryId))
    };
  });
  selectedPackageNo.value = packageList.value[0]?.packageNo || "";
};

// 单独查询包裹列表
const getPackageList = async (params) => {
  const response = await ybws_getReceivePackageList(params);
  packageData.value = response.data || [];
  syncPackageSamples();
};

// 表格查询接口
const getListApi = async (pagination) => {
  const params = {
    ...getQueryParams(),
    ...pagination
  };
  const response = await ybws_getReceiveList(params);
  sampleRows.value = response.data.vos.records || [];
  sampleNumMap.value = response.data.sampleNumMap || {};
  selectedSampleRows.value = [];
  syncPackageSamples();
  return {
    ...response,
    data: {
      records: response.data.vos.records || [],
      total: response.data.vos.total || 0
    }
  };
};

// 查询外送接收样本
const refreshLists = () => {
  getPackageList(getQueryParams());
  tableRef.value.getList({}, true);
};

// 查询外送接收样本
const handleSearch = () => {
  refreshLists();
};

// 重置外送接收筛选项
const handleReset = () => {
  queryForm.value = {
    keyword: "",
    receiveStatus: 1,
    dateRange: getDefaultDateRange(),
    orgId: ""
  };
  refreshLists();
};

// 记录当前勾选的样本明细
const handleSelectionChange = (rows) => {
  selectedSampleRows.value = rows;
};

// 卡片单选只控制下方样本条目展示，不影响表格勾选
const handlePackageClick = (packageItem) => {
  selectedPackageNo.value = packageItem.packageNo;
};

// 同步包裹勾选状态至明细表格
const handlePackageSelection = (packageItem, checked) => {
  packageItem.samples.forEach((sampleItem) => {
    tableRef.value.elTableRef.toggleRowSelection(sampleItem, checked);
  });
};

// 根据所选样本生成签收或分发参数
const getActionParams = (rows) => {
  const targetMap = new Map();
  rows.forEach((row) => {
    if (row.packageNo) {
      targetMap.set(`packageNo-${row.packageNo}`, { packageNo: row.packageNo });
      return;
    }
    if (row.deliveryId) {
      targetMap.set(`deliveryId-${row.deliveryId}`, { deliveryId: row.deliveryId });
    }
  });
  return Array.from(targetMap.values());
};

// 确认签收当前勾选样本
const handleConfirmSign = async () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要签收的样本");
    return;
  }
  const params = getActionParams(selectedSampleRows.value);
  if (!params.length) {
    ElMessage.warning("所选样本缺少可签收标识");
    return;
  }
  await Promise.all(
    params.map((item) => {
      return ybws_receiveSave(item);
    })
  );
  ElMessage.success("签收成功");
  handleSearch();
};

// 分发操作入口
const handleDistribution = () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要分发的样本");
    return;
  }
  manualDistributionDialogRef.value.open(selectedSampleRows.value);
};

// 按当前勾选样本调用通用条码打印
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

// 重打条码操作入口
const handlePrintBarcode = async () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要重打条码的样本");
    return;
  }
  try {
    await printSelectedBarcodes();
  } catch (error) {
    console.error("打印条码失败:", error);
  } finally {
    handleSearch();
  }
};

// 拒收样本操作入口
const handleRejectSample = () => {
  if (!selectedSampleRows.value.length) {
    ElMessage.warning("请选择要拒收的样本");
    return;
  }
  rejectSampleDialogRef.value.open(selectedSampleRows.value);
};

// 签收指定包裹内的全部样本
const handleSignPackage = async (packageNo) => {
  if (!packageNo) {
    return;
  }
  await ybws_receiveSave({ packageNo: packageNo });
  ElMessage.success("签收成功");
  handleSearch();
};

// 计算包裹中尚未签收的样本数量
const getPackageUnsignedCount = (packageItem) => {
  return packageItem.notSendCount;
};

// 首次进入页面加载样本明细
onMounted(() => {
  getPackageList(getQueryParams());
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
.package-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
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
