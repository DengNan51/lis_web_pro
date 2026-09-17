<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 已采样列表页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <!-- 左侧筛选条件 -->
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-select v-model="query.visitType" placeholder="请选择" class="w-[100px]" @change="handleSearch">
          <el-option v-for="item in visitTypes" :key="item.code" :label="item.name" :value="item.code" />
        </el-select>
        <el-input v-model="query.keyword" placeholder="请输入登记号/姓名/就诊号" clearable class="w-[240px]" @keyup.enter="handleSearch" />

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
          :default-time="[dayjs().format('YYYY-MM-DD 00:00:00'), dayjs().format('YYYY-MM-DD 23:59:59')]"
        />

        <div class="flex items-center">
          <span class="text-sm text-gray-600">科室选择</span>
          <SelectPinyin v-model="query.dept" :options="dicts.dept" labelKey="name" valueKey="value" placeholder="请选择科室" class="w-[200px] ml-2" clearable />
        </div>

        <div class="flex items-center">
          <span class="text-sm text-gray-600">病区选择</span>
          <SelectPinyin v-model="query.wardCode" :options="dicts.ward" labelKey="name" valueKey="value" placeholder="请选择病区" class="w-[200px] ml-2" clearable />
        </div>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset" class="!ml-[0]">重置</el-button>
      </div>
    </div>

    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <!-- 操作按钮组 -->
      <div class="flex items-center">
        <el-button type="danger" plain @click="handleStatusChange('cancel')">取消采样</el-button>
        <el-button @click="handleStatusChange('print_hd')" v-if="businessPermission.qcl_006?.paramValue != '0'">打印回单</el-button>
        <el-button @click="handleStatusChange('print_tm')">重打条码</el-button>
        <el-button @click="handleStatusChange('fail')">作废条码</el-button>
        <!-- <el-button @click="handleStatusChange('apply')">申请单</el-button> -->
        <el-button
          v-if="getBusinessPermissionValueByVisitType(businessPermission.qcl_015, query.visitType) != '0'"
          type="primary"
          @click="handleEditSampleTime"
        >批量修改采样时间</el-button>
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
        <template #printFlag="{ row }">
          <el-tag v-if="row.printFlag == 1" type="success">已打印</el-tag>
          <span v-else></span>
        </template>
        <template #sampleTubeName="{ row }">
          <el-tag class="w-full" :color="row.sampleTubeColor" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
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
          <el-tag type="danger" effect="dark" v-if="row.urgentFlag">急</el-tag>
          <span v-else></span>
        </template>
      </ShowTable>
    </div>
    <Dialog_zftm ref="dialog_zftmRef" @success="handleSearch" />
    <Dialog_print_hd ref="dialog_print_hdRef" :title="printDialogTitle" :columns="printDialogColumns" />
    <Dialog_sqd ref="dialog_sqdRef" />
    <Dialog_batchEditSampleTime ref="dialog_batchEditSampleTimeRef" @success="handleSearch" />

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />

    <!-- TemplatePrint 组件 -->
    <DialogTemplatePrint ref="templatePrintRef" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybcj_getTableListByStatus, ybcj_cancelSample, ybcj_statisticsCount } from "@/api/server/ybcj/ybcj.js";
import { getBusinessPermissionValueByVisitType, getCurrentUserVisitTypeDefault, useBusinessPermission, useCurrentUserVisitTypes, useDicts } from "@/hooks/useDicts";
import Dialog_zftm from "./Dialog_zftm.vue";
import Dialog_print_hd from "./Dialog_print_hd.vue";
import Dialog_sqd from "./Dialog_sqd.vue";
import Dialog_batchEditSampleTime from "./Dialog_batchEditSampleTime.vue";
import dayjs from "dayjs";
import { getPrintConfigApi } from "@/api/server/print";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { useTemplatePrint } from "@/hooks/useTemplatePrint";
import DialogTemplatePrint from "@/components/templatePrint/index.vue";
import SelectPinyin from "@/components/selectPinyin/selectPinyin.vue";

const { businessPermission } = useBusinessPermission([
  "qcl_006", //是否启用打印回执单功能
  "qcl_015" //是否显示批量修改采样时间
]);
const { dicts } = useDicts([
  "dept", //科室
  "ward", //病区
]);
const { visitTypes, visitTypesReady } = useCurrentUserVisitTypes();
const route = useRoute();
const tableRef = ref();
const selectedRows = ref([]);
const activeStatus = ref("all");

// 控制科室下拉框是否禁用
const isDeptDisabled = ref(false);

const query = reactive({
  visitType: "",
  keyword: "",
  dateRange: [dayjs().subtract(2, "day").format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认最近3天
  dept: "",
  inpIdList: "",
  wardCode: ""
});

// 就诊类型加载完成后优先选择接口标记的默认项，没有默认项时选择第一项
watch(visitTypes, (newVisitTypes) => {
  if (newVisitTypes.length > 0 && !query.visitType) {
    query.visitType = getCurrentUserVisitTypeDefault(newVisitTypes);
  }
}, { flush: "sync" });

const columns = [
  { prop: "printFlag", label: "打印状态", minWidth: 100 },
  { prop: "applyTime", label: "申请时间", minWidth: 160 },
  { prop: "urgentFlag", label: "急", minWidth: 50 },
  { prop: "sampleTime", label: "采样时间", minWidth: 160 },
  { prop: "sampleUserName", label: "采样员", minWidth: 160 },
  { prop: "patientId", label: "登记号", minWidth: 120 },
  { prop: "patientName", label: "患者姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 70 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100, showOverflowTooltip: true },
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "wardName", label: "病区", minWidth: 80 },
  { prop: "appliedItems", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: false },
  { prop: "statusName", label: "样本状态", minWidth: 120 },
  { prop: "applyDeptName", label: "申请科室", minWidth: 120 },
  { prop: "applyUserName", label: "申请医生", minWidth: 100 },
  { prop: "applyCode", label: "申请单号", minWidth: 140 },
  { prop: "visitTypeName", label: "病人类型", minWidth: 100 },
  { prop: "visitNo", label: "就诊号", minWidth: 120 },
  // { prop: "inHospitalNo", label: "住院号", minWidth: 120 },
  { prop: "phone", label: "联系电话", minWidth: 140, showOverflowTooltip: true },
  { prop: "diags", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];
const dialog_zftmRef = ref();
const dialog_print_hdRef = ref();
const dialog_sqdRef = ref();
const dialog_batchEditSampleTimeRef = ref();
const tagCount = ref([]);
const printDialogTitle = ref("");
const printDialogColumns = ref([]);

// 使用通用的 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();

// 初始化 TemplatePrint hook
const { templatePrintRef, openTemplatePrint } = useTemplatePrint();

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

// 行样式函数 - 根据状态设置背景色
const getRowStyle = ({ row }) => {
  const styles = {
    9: { color: "#D54941" } // 红色 - 作废
  };
  return styles[row.status] || {};
};

const getListApi = async (params) => {
  const res = await ybcj_getTableListByStatus({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 200,
    keyword: query.keyword,
    visitType: query.visitType,
    startTime: query.dateRange?.[0],
    endTime: query.dateRange?.[1],
    applyDeptId: query.dept,
    status: 3, // 3-已采样
    inpIdList: query.inpIdList,
    wardCode: query.wardCode
  });
  return res;
};

// 获取样本类型统计数据
const getTagCountData = async () => {
  try {
    const res = await ybcj_statisticsCount({
      visitType: query.visitType,
      startTime: query.dateRange?.[0],
      endTime: query.dateRange?.[1],
      applyDeptId: query.dept,
      status: 3, // 3-已采样
      inpIdList: query.inpIdList,
      wardCode: query.wardCode,
      keyword: query.keyword
    });
    if (res && res.data) {
      tagCount.value = res.data;
    }
  } catch (error) {
    console.error("获取统计数据失败:", error);
  }
};

const handleSearch = () => {
  tableRef.value?.getList();
  getTagCountData();
};

const handleReset = () => {
  Object.assign(query, {
    keyword: "",
    dateRange: [dayjs().subtract(2, "day").format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认最近3天
    dept: "",
    wardCode: ""
  });
  tableRef.value?.getList({}, true);
  getTagCountData();
};

const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 编辑选中样本的采样时间
const handleEditSampleTime = () => {
  if (!selectedRows.value.length) {
    ElMessage.warning("请选择要编辑的数据");
    return;
  }

  dialog_batchEditSampleTimeRef.value?.open(selectedRows.value);
};

const handleStatusChange = async (action) => {
  const actionConfig = {
    // 取消采样
    cancel: {
      needSelection: true,
      handler: async () => {
        const ids = selectedRows.value.map((row) => row.id);
        await ybcj_cancelSample(ids);
        ElMessage.success("取消采样成功");
      }
    },
    // 打印回单（后续完善）
    print_hd: {
      needSelection: false,
      handler: async () => {
        ElMessage.info("打印回单功能后续完善");
      }
    },
    // 重打条码
    print_tm: {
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
    fail: {
      needSelection: false,
      handler: async () => {
        dialog_zftmRef.value?.openDialog(selectedRows.value, 3);
      }
    },
    // 申请单
    apply: {
      needSelection: true,
      handler: async () => {
        if (!selectedRows.value?.length) {
          ElMessage.warning("请选择要预览申请单的数据");
          return;
        }

        if (selectedRows.value.length >= 2) {
          ElMessage.warning("不支持批量查看申请单");
          return;
        }

        await openTemplatePrint({
          rowData: selectedRows.value,
          templateField: "printTemplate",
          idField: "microbeIds",
          model: "preview",
          title: "查看申请单", // 自定义标题
          showPrintBtn: false // 隐藏打印按钮
        });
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
    await config.handler();
    handleSearch();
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
