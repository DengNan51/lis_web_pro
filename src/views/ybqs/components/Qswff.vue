<!--
 * @Description: 签收未分发页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-[12px] flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-input v-model="query.keyword" placeholder="就诊号/登记号/条码号/包裹号/姓名" clearable class="w-[240px]" @keydown.enter="handleSearch"/>

        <span class="text-sm text-gray-600">送检时间</span>
        <el-date-picker v-model="query.deliveryDate" type="datetimerange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD HH:mm:ss" format="YYYY-MM-DD HH:mm:ss" class="!w-[360px]" :default-time="[dayjs().format('YYYY-MM-DD 00:00:00'), dayjs().format('YYYY-MM-DD 23:59:59')]" />

        <span class="text-sm text-gray-600">就诊类型</span>
        <el-select v-model="query.visitType" placeholder="请选择" class="w-[180px]">
          <el-option v-for="item in visitTypes" :key="item.code" :label="item.name" :value="item.code" />
        </el-select>
        <div class="flex items-center">
          <span class="text-sm text-gray-600">送检科室</span>
          <SelectPinyin v-model="query.dept" :options="dicts.dept" labelKey="name" valueKey="code" placeholder="请选择所属科室" class="w-[200px] ml-2" clearable />
        </div>

        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 按钮和统计信息 -->
    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <div class="flex items-center gap-2">
        <el-button type="primary" @click="handelConfig('ff')">分发</el-button>
        <!--<el-button @click="handelConfig('sqd')">申请单</el-button>-->
        <el-button @click="handelConfig('print_cdtm')">重打条码</el-button>
        <el-button @click="handelConfig('thbb')">退回标本</el-button>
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
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="false" :pagination-is-show="true" :page-size="200" :get-list-api="getListApi" :is-show-selection="true" :highlight-selection="true" @handleSelectionChange="handleSelectionChange">
        <template #sampleTubeName="{ row }">
          <el-tag class='w-full' :color="row.color" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
        </template>
        <template #urgentFlag="{ row }">
          <el-tag type="danger" effect="dark" v-if="row.urgentFlag">急</el-tag>
          <span v-else></span>
        </template>
        <template #labApplyItems="{ row }">
          <el-tooltip placement="top-start" trigger="hover" :popper-style="{ width: '300px' }" popper-class="ybqs-lab-apply-items-popover">
            <span class="block truncate">{{ row.labApplyItems }}</span>
            <template #content>
              <div class="flex flex-col gap-[4px]">
                <div v-for="(item, index) in row.labApplyItemPrices" :key="`${item.itemHisName}-${index}`" class="w-full flex items-center justify-between gap-[16px]">
                  <div>医嘱项目：{{ item.itemHisName }}</div>
                  <div class="shrink-0 ml-3">金额：{{ item.amount }}</div>
                </div>
              </div>
            </template>
          </el-tooltip>
        </template>
      </ShowTable>
    </div>

    <!-- 分发弹窗 -->
    <Dialog_ff ref="dialogFfRef" @refresh="handleSearch" />

    <!-- 申请单弹窗 -->
    <Dialog_sqd ref="dialogSqdRef" />

    <!-- 重打条码弹窗 -->
    <Dialog_cdtm ref="dialogCdtmRef" :title="printDialogTitle" :columns="printDialogColumns" @refresh="handleSearch" />

    <!-- 退回标本弹窗 -->
    <Dialog_thbb ref="dialogThbbRef" @refresh="handleSearch" />

    <!-- 签收失败弹窗 -->
    <Dialog_qssb ref="dialogQssbRef" @refresh="handleSearch" />

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />

    <!-- TemplatePrint 组件 -->
    <DialogTemplatePrint ref="templatePrintRef" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import SelectPinyin from "@/components/selectPinyin/selectPinyin.vue";
import Dialog_ff from "./Dialog_ff.vue";
import Dialog_sqd from "../../ybcj/components/Dialog_sqd.vue";
import Dialog_cdtm from "@/views/ybcj/components/Dialog_print_hd.vue";
import Dialog_thbb from "./Dialog_thbb.vue";
import Dialog_qssb from "./Dialog_qssb.vue";
import { ybqs_getTableListByStatus, ybqs_statisticsCount } from "@/api/server/ybqs/ybqs.js";
import { useDicts, useCurrentUserVisitTypes } from "@/hooks/useDicts";
import dayjs from "dayjs";
import { getPrintConfigApi } from "@/api/server/print"
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { useTemplatePrint } from "@/hooks/useTemplatePrint";
import DialogTemplatePrint from "@/components/templatePrint/index.vue";

const { dicts } = useDicts([
  "dept", //科室下拉框
]);
const { visitTypes, visitTypesReady } = useCurrentUserVisitTypes();

const tableRef = ref();
const selectedRows = ref([]);
const dialogFfRef = ref(); // 分发弹窗
const dialogSqdRef = ref(); // 申请单
const dialogCdtmRef = ref(); // 重打条码弹窗
const dialogThbbRef = ref(); // 退回标本弹窗
const dialogQssbRef = ref(); // 签收失败弹窗
const printDialogTitle = ref("");
const printDialogColumns = ref([]);

const query = reactive({
  keyword: "",
  deliveryDate: [dayjs().subtract(2, 'day').format('YYYY-MM-DD 00:00:00'), dayjs().format('YYYY-MM-DD 23:59:59')],
  visitType: "",
  dept: "",
  hospital: ""
});

// 就诊类型加载完成后默认选择第一项
watch(visitTypes, (newVisitTypes) => {
  if (newVisitTypes.length > 0 && !query.visitType) {
    query.visitType = newVisitTypes[0].code;
  }
}, { flush: "sync" });

const statistics = reactive({
  fail: 5 // 默认值，实际应从Mock或API获取
});

const tagCount = ref([]);

const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "packageCode", label: "包裹号", minWidth: 120 },
  { prop: "patientId", label: "登记号", minWidth: 140 },
  { prop: "bedNo", label: "床号", minWidth: 80 },
  { prop: "urgentFlag", label: "急", minWidth: 60 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "genderName", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 70 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100,showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "appliedItems", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: false },
  { prop: "statusName", label: "样本状态", minWidth: 100 },
  { prop: "inspectTime", label: "送检时间", minWidth: 160 },
  { prop: "externalOrgName", label: "送检机构", minWidth: 120 },
  { prop: "sendDeptName", label: "送检科室", minWidth: 120 },
  { prop: "visitNo", label: "就诊号", minWidth: 100 },
  // { prop: "inHospitalNo", label: "住院号", minWidth: 100 },
  { prop: "sampleTime", label: "采样时间", minWidth: 160 },
  { prop: "applyDeptName", label: "申请科室", minWidth: 120 },
  { prop: "applyUserName", label: "申请人", minWidth: 100 },
  { prop: "applyCode", label: "申请单号", minWidth: 140 },
  { prop: "visitTypeName", label: "就诊类型", minWidth: 100 },
  { prop: "phone", label: "联系电话", minWidth: 120 },
  { prop: "diags", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];

// 使用通用的 PDF 打印 Hook
const {
  pdfViewerRef: printViewerRef,
  pdfPrintConfig,
  printBarcodeByVisitType,
  handlePdfReady,
  handlePdfError
} = usePdfPrint();

// 使用模板打印 Hook
const { templatePrintRef, openTemplatePrint } = useTemplatePrint();

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

// 获取样本类型统计数据
const getTagCountData = async () => {
  try {
    const res = await ybqs_statisticsCount({
      status: 6, // 6:签收未分发
      startTime: query.deliveryDate?.[0],
      endTime: query.deliveryDate?.[1],
      sendDept: query.dept,
      visitType: query.visitType,
      keyword: query.keyword
    });
    if (res && res.data) {
      tagCount.value = res.data;
    }
  } catch (error) {
    console.error('获取统计数据失败:', error);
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
    visitType: query.visitType,
    sendDept: query.dept,
    status: 6 // 6:签收未分发
  });
  return res;
};

const handleSearch = () => {
  tableRef.value?.getList();
  getTagCountData();
};

const handleReset = () => {
  Object.assign(query, {
    keyword: "",
    deliveryDate: [dayjs().subtract(2, 'day').format('YYYY-MM-DD 00:00:00'), dayjs().format('YYYY-MM-DD 23:59:59')],
    dept: "",
    hospital: ""
  });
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

// 统一操作处理 - 使用配置化模式
const handelConfig = async (action) => {
  const actionConfig = {
    // 分发
    ff: {
      needSelection: true,
      handler: () => {
        dialogFfRef.value?.open(selectedRows.value);
      }
    },
    // 申请单
    sqd: {
      needSelection: true,
      handler: async () => {
        if (!selectedRows.value?.length) {
          ElMessage.warning('请选择要查看申请单的数据');
          return;
        }

        if (selectedRows.value.length >= 2) {
          ElMessage.warning('不支持批量查看申请单');
          return;
        }

        // 打开申请单查看弹窗
        await openTemplatePrint({
          rowData: selectedRows.value,
          templateField: 'printTemplate',
          idField: 'microbeIds',
          model: 'preview',
          title: '查看申请单', // 自定义标题
          showPrintBtn: false // 隐藏打印按钮
        });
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
    // 退回标本
    thbb: {
      needSelection: false,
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
onMounted(async () => {
  await visitTypesReady;

  handleSearch();
});
</script>

<style scoped lang="scss">
/* 医嘱项目内容未超出时不显示多余滚动条 */
:deep(.ybqs-lab-apply-items-popover) {
  overflow: visible;
}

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
