<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 15:35:00
 * @Description: 退回样本页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-select v-model="query.visitType" placeholder="请选择" class="w-[100px]" @change="handleSearch">
          <el-option v-for="item in visitTypes" :key="item.code" :label="item.name" :value="item.code" />
        </el-select>

        <el-input v-model="query.keyword" placeholder="就诊号/登记号/条码号/姓名" clearable class="w-[240px]" @keydown.enter="handleSearch" />

        <span class="text-sm text-gray-600">日期</span>
        <el-date-picker
          v-model="query.dateRange"
          type="datetimerange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          class="!w-[360px]"
          :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
        />

        <span class="text-sm text-gray-600">科室选择</span>
        <SelectPinyin v-model="query.deptId" :options="dicts.dept" labelKey="name" valueKey="code" placeholder="请选择科室" class="w-[200px]" clearable />

        <span class="text-sm text-gray-600">病区选择</span>
        <SelectPinyin v-model="query.wardCode" :options="dicts.ward" labelKey="name" valueKey="value" placeholder="请选择病区" class="w-[200px]" clearable />
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset" class="!ml-[0]">重置</el-button>
      </div>
    </div>

    <!-- 操作按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <!-- 操作按钮组 -->
      <div class="flex items-center gap-2">
        <el-button type="primary" @click="handleConfig('sjwc')" v-if="getBusinessPermissionValueByVisitType(businessPermission.qcl_010, query.visitType) != '0'">送检完成</el-button>
        <el-button @click="handleConfig('pack')">打包</el-button>
        <!-- <el-button @click="handleConfig('ysd')">运送单</el-button> -->
        <el-button @click="handleConfig('print_cdtm')">重打条码</el-button>
        <el-button @click="handleConfig('zf')">作废条码</el-button>
        <!-- 作废状态图例，颜色与作废行背景保持一致 -->
        <div class="flex items-center gap-2 ml-2">
          <span class="w-[14px] h-[14px] bg-[#FCA5A5]"></span>
          <span class="text-sm">已作废样本</span>
        </div>
      </div>

      <!-- 统计信息标识-->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2" v-for="(item, index) in tagCount" :key="index">
          <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
          <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :page-size="200" :get-list-api="getListApi" :is-show-selection="true" :highlight-selection="true" :row-style="getRowStyle" @handleSelectionChange="handleSelectionChange">
        <template #sampleGroupName="{ row }">
          <el-tag class="w-full" :color="row.color" style="color: #fff" :hit="false">{{ row.sampleGroupName }}</el-tag>
        </template>
        <template #labApplyItems="{ row }">
          <el-tooltip placement="top-start" trigger="hover" :popper-style="{ width: '300px' }" popper-class="lab-apply-items-popover">
            <span class="block truncate">{{ row.labApplyItems || "-" }}</span>
            <template #content>
              <div v-if="Array.isArray(row.labApplyItemPrices) && row.labApplyItemPrices.length" class="flex flex-col gap-[4px]">
                <div v-for="(item, index) in row.labApplyItemPrices" :key="`${item.itemHisName || row.labApplyItems}-${index}`" class="w-full flex items-center justify-between gap-[16px]">
                  <span>医嘱项目：{{ item.itemHisName || "-" }}</span>
                  <span class="shrink-0 ml-3">金额：{{ item.amount ?? "-" }}</span>
                </div>
              </div>
              <span v-else>{{ row.labApplyItems || "-" }}</span>
            </template>
          </el-tooltip>
        </template>
        <template #urgentFlag="{ row }">
          <el-tag type="danger" effect="dark" v-if="row.urgentFlag === 1">急</el-tag>
          <span v-else></span>
        </template>
      </ShowTable>
    </div>

    <!-- 送检完成弹框 -->
    <Dialog_sjwc ref="dialogSjwcRef" @confirm="handleSjwcConfirm" />

    <!-- 打包弹框 -->
    <Dialog_db ref="dialogDbRef" :type="8" @openDeliveryDialog="handleOpenDeliveryDialog" @refresh="handleRefresh" />

    <!-- 运送单弹框（按需求注释保留代码） -->
    <!-- <Dialog_ysd ref="dialogYsdRef" @refresh="handleRefresh" /> -->

    <!-- 作废条码弹框 -->
    <Dialog_zf ref="dialogZfRef" @success="handleSearch" />

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import { useRoute } from "vue-router";
import ShowTable from "@/components/showTable/index.vue";
import Dialog_sjwc from "./Dialog_sjwc.vue";
import Dialog_db from "./Dialog_db.vue";
import Dialog_ysd from "./Dialog_ysd.vue";
import Dialog_zf from "./Dialog_zf.vue";
import { ybsj_getTableListByStatus, ybcj_resendAfterReturn, ybsj_statisticsCount } from "@/api/server/ybsj/ybsj.js";
import { getBusinessPermissionValueByVisitType, getCurrentUserVisitTypeDefault, useBusinessPermission, useCurrentUserVisitTypes, useDicts } from "@/hooks/useDicts";
import dayjs from "dayjs";
import { getPrintConfigApi } from "@/api/server/print";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import SelectPinyin from "@/components/selectPinyin/selectPinyin.vue";

const { businessPermission } = useBusinessPermission([
  "qcl_010" //是否允许退回样本二次送检
]);
const { dicts } = useDicts([
  "dept", //科室
  "ward", //病区
]);
const { visitTypes, visitTypesReady } = useCurrentUserVisitTypes();

const route = useRoute();
const tableRef = ref();
const isDeptDisabled = ref(false);
const selectedRows = ref([]);
const dialogSjwcRef = ref();
const dialogDbRef = ref();
const dialogYsdRef = ref();
const dialogZfRef = ref();

const query = reactive({
  visitType: "",
  keyword: "",
  dateRange: [dayjs().subtract(2, "day").format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")],
  deptId: "",
  inpIdList: "",
  wardCode: ""
});

// 就诊类型加载完成后优先选择接口标记的默认项，没有默认项时选择第一项
watch(visitTypes, (newVisitTypes) => {
  if (newVisitTypes.length > 0 && !query.visitType) {
    query.visitType = getCurrentUserVisitTypeDefault(newVisitTypes);
  }
}, { flush: "sync" });

const tagCount = ref([]);

const columns = [
  { prop: "returnTime", label: "退回时间", width: 160 },
  { prop: "returnTypeName", label: "退回类型", width: 120 },
  { prop: "returnReason", label: "退回原因", minWidth: 140, showOverflowTooltip: true },
  { prop: "returnOpinion", label: "处理意见", minWidth: 140, showOverflowTooltip: true },
  { prop: "effluentDispose", label: "废液处理", width: 120 },
  { prop: "sampleTime", label: "采样时间", width: 160 },
  { prop: "sampleUser", label: "采样人", width: 100 },
  { prop: "packageCode", label: "包装条码", width: 130 },
  { prop: "patientId", label: "登记号", width: 120 },
  { prop: "patientName", label: "患者姓名", width: 100 },
  { prop: "patientSexName", label: "性别", width: 60 },
  { prop: "patientAge", label: "年龄", width: 80 },
  { prop: "sampleGroupName", label: "管型", width: 100 },
  { prop: "barCode", label: "条码号", width: 140 },
  { prop: "applyItems", label: "检测项目", minWidth: 140, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 140, showOverflowTooltip: false },
  { prop: "urgentFlag", label: "急", width: 80 },
  { prop: "wardName", label: "病区", minWidth: 80 },
  { prop: "applyTime", label: "申请时间", width: 160 },
  { prop: "applyDeptName", label: "申请科室", width: 100 },
  { prop: "applyUserName", label: "申请医生", width: 100 },
  { prop: "applyCode", label: "申请单号", width: 130 },
  { prop: "visitTypeName", label: "就诊类型", width: 90 },
  { prop: "phone", label: "联系电话", width: 120 },
  { prop: "diags", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];

// 行样式函数 - 根据状态设置背景色
const getRowStyle = ({ row }) => {
  const styles = {
    9: { backgroundColor: "#FCA5A5" } // 红色 - 作废
  };
  return styles[row.status] || {};
};

// 使用通用的 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

// 获取列表数据
const getListApi = async (params) => {
  const res = await ybsj_getTableListByStatus({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    keyword: query.keyword,
    visitType: query.visitType ? Number(query.visitType) : "",
    returnTimeStart: query.dateRange?.[0] || undefined,
    returnTimeEnd: query.dateRange?.[1] || undefined,
    deptId: query.deptId || undefined,
    status: 8, // 8-已退回
    inpIdList: query.inpIdList,
    wardCode: query.wardCode
  });
  return res;
};

// 获取统计信息
const getTagCount = async () => {
  try {
    const res = await ybsj_statisticsCount({
      keyword: query.keyword,
      visitType: query.visitType ? Number(query.visitType) : "",
      returnTimeStart: query.dateRange?.[0],
      returnTimeEnd: query.dateRange?.[1],
      applyDeptId: query.deptId,
      status: 8, // 8-已退回
      inpIdList: query.inpIdList,
      wardCode: query.wardCode
    });
    if (res && res.data) {
      tagCount.value = res.data;
    }
  } catch (error) {
    console.error("获取统计信息失败:", error);
  }
};

// 查询
const handleSearch = () => {
  tableRef.value?.getList();
  getTagCount();
};

// 重置查询条件
const handleReset = () => {
  Object.assign(query, {
    keyword: "",
    dateRange: [dayjs().subtract(2, "day").format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")],
    deptId: "",
    wardCode: ""
  });
  tableRef.value?.getList({}, true);
  getTagCount();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 打开运送单弹框（从打包弹框触发）
const handleOpenDeliveryDialog = () => {
  const ids = selectedRows.value.map((row) => row.id);
  dialogYsdRef.value?.open(ids);
};

const handleRefresh = () => {
  handleSearch();
};

// 送检完成确认回调（退回后重新送检）
const handleSjwcConfirm = async (ids) => {
  try {
    await ybcj_resendAfterReturn(ids);
    ElMessage.success("送检完成");
    handleSearch();
  } catch (error) {
    console.error("送检完成失败:", error);
    // ElMessage.error(error?.message || "送检完成失败");
  }
};

// 统一操作处理
const handleConfig = async (action) => {
  const actionConfig = {
    // 送检完成
    sjwc: {
      needSelection: true,
      handler: () => {
        const ids = selectedRows.value.map((row) => row.id);
        dialogSjwcRef.value?.open(ids, selectedRows.value);
      }
    },
    // 打包
    pack: {
      needSelection: false,
      handler: () => {
        dialogDbRef.value?.open();
      }
    },
    // 运送单
    ysd: {
      needSelection: false,
      handler: () => {
        const ids = selectedRows.value.map((row) => row.id);
        dialogYsdRef.value?.open(ids);
      }
    },
    // 重打条码
    print_cdtm: {
      needSelection: true,
      handler: async () => {
        // 获取打印配置（不包含 templateId）
        const res = await getPrintConfigApi();

        const baseConfig = {
          serverUrl: res.serverUrl,
          token: res.token,
          projectCode: res.projectCode
        };

        // 使用 Hook 提供的按 visitType 分类打印方法
        await printBarcodeByVisitType(selectedRows.value, baseConfig);
      }
    },
    // 作废条码
    zf: {
      needSelection: false,
      handler: () => {
        dialogZfRef.value?.openDialog(selectedRows.value);
      }
    }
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
    const ids = selectedRows.value.map((row) => row.id);
    await config.handler(ids);
    // 弹窗类操作不需要刷新，由弹窗回调处理
    if (action !== "sjwc" && action !== "pack" && action !== "ysd" && action !== "zf") {
      handleSearch();
    }
  } catch (error) {
    console.error(`${action}操作失败:`, error);
    // ElMessage.error(error?.message || "操作失败");
  }
};

// 组件挂载时加载数据
onMounted(async () => {
  await visitTypesReady;

  // 检查路由参数中是否有 deptCode
  if (route.query.deptCode) {
    query.wardCode = route.query.deptCode;
    query.inpIdList = route.query.inpIdList;
    isDeptDisabled.value = true; // 禁用科室下拉框
  }

  handleSearch();
});
</script>

<style scoped></style>
