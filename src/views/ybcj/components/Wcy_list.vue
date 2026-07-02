<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 未采样列表页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-3 flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <!-- 左侧筛选条件 -->
      <div class="flex items-center gap-[12px] flex-wrap">
        <el-select
          v-model="query.visitType"
          placeholder="请选择"
          clearable
          class="w-[80px]"
          :empty-values="[null, undefined]"
          :value-on-clear="''"
          @change="
            (val) => {
              if (val === '2') {
                query.dept = store_sso.ssoData?.data?.deptId;
              }
            }
          "
        >
          <el-option label="全部" value="" />
          <el-option v-for="item in dicts.visitType" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
        <el-input v-model="query.keyword" placeholder="登记号/申请单号/就诊号" clearable class="w-[240px]" @keyup.enter="handleSearch" />
        <div class="flex items-center">
          <span class="text-sm text-gray-600 flex-shrink-0">姓名</span>
          <el-autocomplete
            v-model="query.fuzzyKeyword"
            placeholder="请选择姓名，也可输入"
            clearable
            class="!w-[200px] ml-2 flex-shrink-0"
            value-key="value"
            :fetch-suggestions="getPatientNameSuggestions"
            :trigger-on-focus="true"
            @select="handlePatientNameSelect"
            @keyup.enter="handleSearch"
          />
        </div>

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
          <el-select v-model="query.dept" placeholder="请选择科室" class="w-[200px] ml-2" clearable filterable :disabled="isDeptDisabled">
            <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name" :value="item.value" />
          </el-select>
        </div>

        <div class="flex items-center">
          <span class="text-sm text-gray-600">病区选择</span>
          <el-select v-model="query.wardCode" placeholder="请选择病区" class="w-[200px] ml-2" clearable filterable :disabled="isDeptDisabled">
            <el-option v-for="(item, index) in dicts.ward" :key="index" :label="item.name" :value="item.value" />
          </el-select>
        </div>

        <!--<el-button type="primary" @click="handleSearch">查询</el-button>-->
        <el-button type="primary" @click="synchronizeData">查询</el-button>
        <el-button @click="handleReset" class="!ml-[0]">重置</el-button>
      </div>
    </div>

    <div class="flex items-center justify-between gap-2 p-[12px] pb-[0]">
      <!-- 操作按钮组 -->
      <div class="flex items-center">
        <el-button type="primary" @click="handleStatusChange('cyck')">采样窗口</el-button>
        <el-button type="primary" @click="handleStatusChange('qrtm')" v-if="businessPermission.qcl_001.paramValue != '0'">确认条码</el-button>
        <el-button type="primary" @click="handleStatusChange('qrcy')">确认采样</el-button>
        <el-button @click="handleStatusChange('print_hd')" v-if="businessPermission.qcl_006.paramValue != '0'">打印回单</el-button>
        <el-button @click="handleStatusChange('print_tm')">打印条码</el-button>
        <!-- <el-button @click="handleStatusChange('apply')">申请单</el-button> -->
        <el-button @click="handleStatusChange('fail')">作废条码</el-button>
        <!--<el-button type="primary" @click="synchronizeData()">同步</el-button>-->
      </div>
      <!-- 统计信息标识-->
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2" v-for="(item, index) in tagCount" :key="index">
          <div class="w-[14px] h-[14px]" :style="{ backgroundColor: item.color }"></div>
          <span class="text-sm">{{ item.sampleTubeName }} {{ item.count }}</span>
        </div>
      </div>

      <div class="flex items-center gap-[24px]">
        <div v-for="i in colorTag" class="flex items-center gap-[8px]">
          <div class="w-[3px] h-[12px]" :style="{ background: i.color }"></div>
          <div class="text-1" :style="{ color: i.color }">{{ i.text }}</div>
        </div>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <ShowTable
        ref="tableRef"
        :columns="columns"
        :highlight-current-row="false"
        :pagination-is-show="true"
        :get-list-api="getListApi"
        :is-show-selection="true"
        :row-style="getRowStyle"
        @handleSelectionChange="handleSelectionChange"
      >
        <template #sampleTubeName="{ row }">
          <el-tag class="w-full" :color="row.sampleTubeColor" style="color: #fff" :hit="false">{{ row.sampleTubeName }}</el-tag>
        </template>
        <template #urgentFlag="{ row }">
          <el-tag type="danger" v-if="row.urgentFlag">急</el-tag>
          <span v-else></span>
        </template>
      </ShowTable>
    </div>
    <Dialog_cyck ref="dialog_cyckRef" @success="handleSearch" />
    <Dialog_print_hd ref="dialog_print_hdRef" :title="printDialogTitle" :columns="printDialogColumns" />
    <Dialog_sqd ref="dialog_sqdRef" />
    <Dialog_sendConfirm ref="dialog_sendConfirmRef" @confirm="handleSendConfirm" />
    <Dialog_zftm ref="dialog_zftmRef" @success="handleSearch" />

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />

    <!-- 模板打印弹窗 -->
    <DialogTemplatePrint ref="templatePrintRef" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from "vue";
import { useRoute } from "vue-router";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybcj_getTableListByStatus, ybcj_confirmBarcode_qrtm, ybcj_confirmSample_qrcy, ybcj_statisticsCount, ybcj_getSampleCollectionInfo } from "@/api/server/ybcj/ybcj.js";
import { useDicts } from "@/hooks/useDicts";
import Dialog_cyck from "./Dialog_cyck.vue";
import Dialog_print_hd from "./Dialog_print_hd.vue";
import Dialog_sqd from "./Dialog_sqd.vue";
import Dialog_sendConfirm from "./Dialog_sendConfirm.vue";
import Dialog_zftm from "./Dialog_zftm.vue";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import DialogTemplatePrint from "@/components/templatePrint/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { useTemplatePrint } from "@/hooks/useTemplatePrint";
import dayjs from "dayjs";
import { getPrintConfigApi, updatePrintStatusBeforeConfirm } from "@/api/server/print";

import { useBusinessPermission } from "@/hooks/useDicts";
const { businessPermission } = useBusinessPermission([
  "qcl_001", //确认条码
  "qcl_006" //是否启用打印回执单功能
]);
import { useSso } from "@/stores/sso.js";
const store_sso = useSso();
const { dicts } = useDicts([
  "dept", //科室
  "ward", //病区
  "visitType" //就诊类型
]);
const route = useRoute();
const tableRef = ref();
const selectedRows = ref([]);
const activeStatus = ref("all");
const patientNameSearchTimer = ref();

// 路由携带科室参数时，限制用户手动切换科室和病区
const isDeptDisabled = ref(false);

const query = reactive({
  visitType: "",
  keyword: "",
  fuzzyKeyword: "",
  dateRange: [dayjs().format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认当天
  dept: "",
  inpIdList: "",
  wardCode: ""
});
const columns = [
  { prop: "patientId", label: "登记号", minWidth: 120 },
  { prop: "patientName", label: "姓名", minWidth: 100 },
  { prop: "patientSexName", label: "性别", minWidth: 60 },
  { prop: "age", label: "年龄", minWidth: 70 },
  { prop: "sampleTubeName", label: "分管类型", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "urgentFlag", label: "急", minWidth: 50 },
  { prop: "wardName", label: "病区", minWidth: 80 },
  { prop: "appliedItems", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "orderTime", label: "医嘱时间", minWidth: 160 },
  { prop: "applyDeptName", label: "申请科室", minWidth: 120 },
  { prop: "applyUserName", label: "申请医生", minWidth: 100 },
  { prop: "applyCode", label: "申请单号", minWidth: 140 },
  { prop: "visitTypeName", label: "病人类型", minWidth: 100 },
  { prop: "visitNo", label: "就诊号", minWidth: 120 },
  // { prop: "inHospitalNo", label: "住院号", minWidth: 120 },
  { prop: "phone", label: "联系电话", minWidth: 120 },
  { prop: "diags", label: "诊断", minWidth: 140, showOverflowTooltip: true }
];
const dialog_cyckRef = ref();
const dialog_print_hdRef = ref();
const dialog_sqdRef = ref();
const dialog_sendConfirmRef = ref();
const dialog_zftmRef = ref();
const tagCount = ref([]);
const printDialogTitle = ref("");
const printDialogColumns = ref([]);

// 使用通用的 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();

// 使用模板打印 Hook
const { templatePrintRef, openTemplatePrint } = useTemplatePrint();

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

const colorTag = ref([
  // { color: "#E37318", text: "打印失败" },
  { color: "#2BA471", text: "条码已确认" },
  { color: "#8B8B8B", text: "已取消" },
  { color: "#E6A23C", text: "部分作废" },
  { color: "#D54941", text: "条码作废" }
]);

// 行样式函数 - 根据状态设置文字颜色，优先级：作废 > 部分作废 > 取消 > 确认
const getRowStyle = ({ row }) => {
  // if (row.status == 0 && row.cancelSampleTime) return { color: "#8B8B8B" }; // 已取消
  //
  // const styles = {
  //   10: { color: "#E37318" }, // 打印失败
  //   2: { color: "#2BA471" }, // 条码已确认
  //   9: { color: "#D54941" } // 条码作废
  // };
  // return styles[row.status] || {};

  if (row.invalidTime) return { color: "#D54941" }; // 条码作废
  if (row.partialInvalidStatus == 1) return { color: "#E6A23C" }; // 部分作废
  if (row.cancelSampleTime) return { color: "#8B8B8B" }; // 已取消
  if (row.confirmBarTime) return { color: "#2BA471" }; // 条码已确认
};

// 获取列表数据
// 姓名查询的固定筛选参数
const getPatientNameSendData = () => {
  return {
    visitType: query.visitType,
    startTime: query.dateRange?.[0],
    endTime: query.dateRange?.[1],
    applyDeptId: query.dept,
    status: 0,
    inpIdList: query.inpIdList,
    wardCode: query.wardCode
  };
};

// 姓名下拉远程查询
const getPatientNameList = async (params) => {
  const res = await ybcj_getTableListByStatus({
    ...params,
    status: 0
  });
  const records = res?.data?.records || [];
  const patientNameMap = new Map();
  records.forEach((item) => {
    if (item.patientName && !patientNameMap.has(item.patientName)) {
      patientNameMap.set(item.patientName, {
        patientName: item.patientName
      });
    }
  });
  return {
    ...res,
    data: {
      ...res.data,
      records: Array.from(patientNameMap.values())
    }
  };
};

// Autocomplete 远程建议，同时保留手动输入能力
const getPatientNameSuggestions = (keyword, callback) => {
  if (patientNameSearchTimer.value) {
    clearTimeout(patientNameSearchTimer.value);
  }
  patientNameSearchTimer.value = setTimeout(async () => {
    const res = await getPatientNameList({
      ...getPatientNameSendData(),
      fuzzyKeyword: keyword,
      pageNum: 1,
      pageSize: 20
    }).catch(() => null);
    const records = res?.data?.records || [];
    callback(
      records.map((item) => {
        return {
          value: item.patientName
        };
      })
    );
  }, 300);
};

// 选中建议项时，同步姓名查询值
const handlePatientNameSelect = (item) => {
  query.fuzzyKeyword = item?.value || "";
};

// 获取列表数据
const getListApi = async (params) => {
  const obj = {
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    keyword: query.keyword,
    fuzzyKeyword: query.fuzzyKeyword,
    visitType: query.visitType,
    startTime: query.dateRange?.[0],
    endTime: query.dateRange?.[1],
    applyDeptId: query.dept,
    status: 0, // 0-未采样, 1-条码已打印, 2-条码已确认
    inpIdList: query.inpIdList,
    wardCode: query.wardCode
  };

  // await ybcj_getSampleCollectionInfo(obj).catch((e) => {
  //   // 捕获，不处理，让其能刷新列表
  //   // console.log(e);
  // });

  const res = await ybcj_getTableListByStatus(obj);
  return res;
};
//同步数据
const synchronizeData = async () => {
  try {
    const obj = {
      // pageNum: params?.currentPage || 1,
      // pageSize: params?.pageSize || 20,
      keyword: query.keyword,
      fuzzyKeyword: query.fuzzyKeyword,
      visitType: query.visitType,
      startTime: query.dateRange?.[0],
      endTime: query.dateRange?.[1],
      applyDeptId: query.dept,
      status: 0, // 0-未采样, 1-条码已打印, 2-条码已确认
      inpIdList: query.inpIdList,
      wardCode: query.wardCode
    };
    await ybcj_getSampleCollectionInfo(obj);
    // ElMessage.success("同步成功！");
    // handleSearch();
  } catch {
  } finally {
    handleSearch();
  }
};
// 获取样本类型统计数据
const getTagCountData = async () => {
  try {
    const res = await ybcj_statisticsCount({
      visitType: query.visitType,
      startTime: query.dateRange?.[0],
      endTime: query.dateRange?.[1],
      applyDeptId: query.dept,
      status: 0, // 0-未采样
      inpIdList: query.inpIdList,
      wardCode: query.wardCode
    });
    if (res && res.data) {
      tagCount.value = res.data;
    }
  } catch (error) {
    console.error("获取统计数据失败:", error);
  }
};
// 查询
const handleSearch = () => {
  tableRef.value?.getList();
  getTagCountData();
};

// 重置查询条件
const handleReset = () => {
  Object.assign(query, {
    visitType: "",
    keyword: "",
    fuzzyKeyword: "",
    dateRange: [dayjs().format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认当天
    dept: "",
    wardCode: ""
  });
  tableRef.value?.getList({}, true);
  getTagCountData();
};

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

// 当前勾选记录中存在送检要求时，统一弹出送检弹窗
const shouldOpenSendDialog = () => {
  return selectedRows.value.some((row) => row.showDeliveryDialog == 1);
};

// 确认采样统一提交函数
const submitConfirmSample = async (extraData = {}) => {
  const ids = selectedRows.value.map((row) => row.id);
  // 暂时注释
  // const barCodes = Array.from(new Set(selectedRows.value.map((row) => row.barCode ?? row.barcode).filter(Boolean)));
  // if (!barCodes.length) {
  //   throw new Error("条码号为空，无法更新打印状态");
  // }

  // 确认前先更新条码打印状态
  // await updatePrintStatusBeforeConfirm({ barCodes });
  await ybcj_confirmSample_qrcy({
    ids,
    ...extraData
  });
  ElMessage.success("确认采样成功");
  // 采样提交成功后再刷新列表，避免弹窗确认前重载导致已选记录丢失
  handleSearch();
};

// 送检弹窗确认后统一回到确认采样提交流程
const handleSendConfirm = async (formData) => {
  try {
    await submitConfirmSample(formData);
  } catch (error) {
    console.error("确认送检失败:", error);
  }
};

// 状态变更处理
const handleStatusChange = async (action) => {
  const actionConfig = {
    // 采样窗口
    cyck: {
      needSelection: false,
      handler: () => {
        const ids = selectedRows.value.map((row) => row.id);
        dialog_cyckRef.value.openDialog(ids);
      }
    },
    // 确认采样
    qrcy: {
      needSelection: true,
      handler: async () => {
        if (shouldOpenSendDialog()) {
          await dialog_sendConfirmRef.value?.open(selectedRows.value);
          return;
        }
        await submitConfirmSample();
      }
    },
    // 确认条码
    qrtm: {
      needSelection: true,
      handler: async () => {
        const ids = selectedRows.value.map((row) => row.id);
        const barCodes = Array.from(new Set(selectedRows.value.map((row) => row.barCode ?? row.barcode).filter(Boolean)));
        if (!barCodes.length) {
          throw new Error("条码号为空，无法更新打印状态");
        }

        // 确认前先更新条码打印状态
        await updatePrintStatusBeforeConfirm({ barCodes });
        await ybcj_confirmBarcode_qrtm(ids);
        ElMessage.success("确认条码成功");
      }
    },
    // 打印回单（后续完善）
    print_hd: {
      needSelection: false,
      handler: async () => {
        ElMessage.info("打印回单功能后续完善");
      }
    },
    // 打印条码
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

        // 使用 Hook 提供的按 visitType 分类打印方法。
        // 这里等待所有 printNum 批次完成后只刷新一次列表，避免多份打印时重复请求列表。
        const printResult = await printBarcodeByVisitType(selectedRows.value, baseConfig);
        if (printResult) {
          handleSearch();
        }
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

        // 打开申请单查看弹窗
        await openTemplatePrint({
          rowData: selectedRows.value,
          model: "preview",
          title: "查看申请单", // 自定义标题
          showPrintBtn: false, // 隐藏打印按钮
          silent: false
        });
      }
    },
    // 作废
    fail: {
      needSelection: false,
      handler: async () => {
        // 打开作废条码弹窗
        dialog_zftmRef.value?.openDialog(selectedRows.value, 2);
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
    if (action === "qrtm") {
      // 确认条码成功后只更新当前已选行状态，避免刷新表格导致勾选丢失
      selectedRows.value.forEach((row) => {
        row.confirmBarTime ||= dayjs().format("YYYY-MM-DD HH:mm:ss");
      });
    }
  } catch (error) {
    console.error(`${action}操作失败:`, error);
    // ElMessage.error(error?.message || "操作失败");
  }
};

// 组件挂载时加载数据
onMounted(() => {
  // 检查路由参数中是否有 deptCode
  if (route.query.deptCode) {
    query.wardCode = route.query.deptCode;
    query.inpIdList = route.query.inpIdList;

    isDeptDisabled.value = true;
  }

  handleSearch();
});

// 组件卸载时清理姓名查询定时器
onBeforeUnmount(() => {
  if (patientNameSearchTimer.value) {
    clearTimeout(patientNameSearchTimer.value);
  }
});
</script>

<style scoped lang="scss">
.text-1 {
  text-align: right;
  font-family: "PingFang SC";
  font-size: 14px;
  font-style: normal;
  font-weight: 400;
  line-height: 22px;
  /* 157.143% */
}
</style>
