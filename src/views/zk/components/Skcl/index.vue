<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:13
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-23 17:31:56
 * @FilePath: \lis_web\src\views\zk\components\Skcl\index.vue
 * @Description: 失控处理页面
-->
<template>
  <div class="h-full flex overflow-hidden">
    <!-- 左侧：树形结构 -->
    <div class="flex flex-col overflow-hidden w-[180px] left_border">
      <div class="text-[14px] text-[#1A1A1A] font-semibold p-3">专业-仪器</div>
      <LeftTree ref="leftTreeRef" @check="handleTreeCheck" />
    </div>

    <!-- 右侧：内容区域 -->
    <div class="flex flex-1 flex-col overflow-hidden">
      <!-- 顶部查询区域 -->
      <div class="bg-[#F9FAFB] cx_border flex justify-between items-center py-2 px-3">
        <div class="flex items-center gap-[12px]">
          <span class="text-[14px] text-[#646464]">日期</span>
          <div class="flex items-center gap-2">
            <el-date-picker v-model="queryForm.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" @change="handleSearch" style="width: 240px" />
            <!-- 快捷选项 选了月份 上面的日期范围就显示该月一号到该月最后一天 -->
            <el-date-picker v-model="queryForm.month" type="month" format="YYYY-MM" value-format="YYYY-MM" style="width: 180px" placeholder="请选择月份" @change="handleMonthChange" />
          </div>
          <span class="text-[14px] text-[#646464]">审核状态</span>
          <el-select v-model="queryForm.auditStatus" placeholder="请选择审核状态" clearable style="width: 180px" :empty-values="[null, undefined]" :value-on-clear="''" @change="handleSearch">
            <el-option v-for="item in auditStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset" class="!ml-[0]">重置</el-button>
          <el-button @click="handlePrint" class="!ml-[0]">打印</el-button>
        </div>
      </div>

      <!-- 主体内容 -->
      <div class="content flex flex-1 flex-col overflow-hidden p-3 gap-3">
        <!-- 上部：表格 -->
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="h-full" :columns="columns" :pagination-is-show="true" :get-list-api="getTableListApi" :highlight-current-row="true" @handleCurrentChange="handleRowClick">
            <template #outOfControlStatus="{ row }">
              <el-tag :type="row.outOfControlStatus === '失控' ? 'danger' : row.outOfControlStatus === '警告' ? 'warning' : 'success'" size="small">
                {{ row.outOfControlStatus }}
              </el-tag>
            </template>
            <template #outOfIsProcessed="{ row }">
              <el-tag :type="row.outOfIsProcessed === 0 ? 'danger' : row.outOfIsProcessed === 1 ? 'warning' : 'success'" size="small">
                {{ row.outOfIsProcessedName }}
              </el-tag>
            </template>
          </ShowTable>
        </div>

        <!-- 下部：表单详情 -->
        <div class="min-h-0 border border-[#e5e6eb] rounded p-0 overflow-hidden">
          <el-scrollbar class="h-full">
            <div class="p-3">
              <CustomForm ref="formRef" :form-config="formConfig" :form-data="formData" :form-rules="formRules" label-position="top">
                <template #reasonIds>
                  <div class="flex items-center gap-2 !w-[100%]">
                    <el-input type="textarea" :rows="1" class="flex-1 !w-[100%]" v-model="reasonDisplay" placeholder="请选择失控原因" readonly />
                    <el-button @click="openReasonDialog('skyy')">选择</el-button>
                  </div>
                </template>
                <template #correctionIds>
                  <div class="flex items-center gap-2 !w-[100%]">
                    <el-input type="textarea" :rows="1" class="flex-1" v-model="correctionDisplay" placeholder="请选择纠正措施" readonly />
                    <el-button @click="openReasonDialog('jzcs')">选择</el-button>
                  </div>
                </template>
                <template #preventionIds>
                  <div class="flex items-center gap-2 !w-[100%]">
                    <el-input type="textarea" :rows="1" class="flex-1" v-model="preventionDisplay" placeholder="请选择预防措施" readonly />
                    <el-button @click="openReasonDialog('yfcs')">选择</el-button>
                  </div>
                </template>
                <template #clinicalImpactIds>
                  <div class="flex items-center gap-2 !w-[100%]">
                    <el-input type="textarea" :rows="1" class="flex-1" v-model="clinicalImpactDisplay" placeholder="请选择临床影响" readonly />
                    <el-button @click="openReasonDialog('lcyx')">选择</el-button>
                  </div>
                </template>
                <template #remarkIds>
                  <div class="flex items-center gap-2 !w-[100%]">
                    <el-input type="textarea" :rows="1" class="flex-1" v-model="remarkDisplay" placeholder="请选择失控备注" readonly />
                    <el-button @click="openReasonDialog('skbz')">选择</el-button>
                  </div>
                </template>
                <template #auditOpinion>
                  <div class="flex items-center gap-2 !w-[100%]">
                    <el-input type="textarea" :rows="1" class="flex-1" v-model="auditOpinionDisplay" placeholder="请选择审核意见" readonly />
                    <el-button @click="openReasonDialog('shyj')">选择</el-button>
                  </div>
                </template>
                <template #clinical>
                  <!-- 单选 -->
                  <el-radio-group v-model="formData.clinical">
                    <el-radio value="1">
                      <template #default>
                        <span>失控处理后值</span>
                        <el-input v-model="formData.outOfControlHandleValue" placeholder="请输入" class="w-[100px] ml-[6px]" />
                      </template>
                    </el-radio>
                    <el-radio value="2">采用现有值</el-radio>
                  </el-radio-group>
                </template>
              </CustomForm>
              <div class="flex items-center justify-end gap-2 mb-3">
                <el-button :disabled="formData.outOfIsProcessed === 1" type="primary"  @click="handelConfig('skcl')">失控处理</el-button>
                <el-button :disabled="formData.outOfIsProcessed == 0" type="primary"  @click="handelConfig('sksh')">失控审核</el-button>
                <el-button :disabled="formData.outOfIsProcessed == 0" @click="handelConfig('qxztsz')">取消失控处理</el-button>
                <el-button :disabled="formData.outOfIsProcessed == 0" @click="handelConfig('qxsksh')">取消失控审核</el-button>
              </div>
            </div>
          </el-scrollbar>
        </div>
      </div>
    </div>

    <!-- 通用弹框 -->
    <Dialog_reason ref="dialogReasonRef" @confirm="handleReasonConfirm" />

    <!-- PDF预览弹窗 -->
    <PdfViewerDialog ref="pdfViewerDialogRef" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, inject } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import LeftTree from "./components/LeftTree.vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import Dialog_reason from "./components/Dialog_reason.vue";
import PdfViewerDialog from "@/components/PdfViewerDialog/index.vue";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { getPrintConfigApi } from "@/api/server/print";
import {
  skcl_getTableList, //失控处理---查询失控处理
  skcl_skcl, //失控处理---失控处理
  skcl_skclCancel, //失控处理---取消失控处理
  skcl_skclSh, //失控处理---失控审核
  skcl_skclCancelSh //失控处理---取消失控审核
} from "@/api/server/zk/Skcl";

// 注入获取跳转数据的方法
const getZkTransferData = inject("getZkTransferData", null);
const clearZkTransferData = inject("clearZkTransferData", null);

// 使用 PDF 打印 Hook
const {
  pdfViewerRef: printViewerRef,
  pdfPrintConfig,
  handlePdfReady
} = usePdfPrint();

const pdfViewerDialogRef = ref(); // PDF预览弹框组件引用

// 从日质控跳转过来携带的 resultId 数组
const transferResultIds = ref([]);

const getDefaultDateRange = () => [dayjs().subtract(3, "month").format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")];
// 查询表单
const queryForm = reactive({
  interval: "date",
  month: null,
  dateRange: getDefaultDateRange(),
  auditStatus: "", //审核状态
  selectedInstruments: [] // 左侧树选中的仪器
});
const auditStatusOptions = ref([
  // /**
  //    * 未处理
  //    */
  //   UNPROCESSED("0", "未处理"),

  //   /**
  //    * 已处理
  //    */
  //   PROCESSED("1", "已处理"),

  //   /**
  //    * 已审核
  //    */
  //   AUDITED("2", "已审核");
  { value: "", label: "全部" },
  { value: 0, label: "未处理" },
  { value: 1, label: "已处理" },
  { value: 2, label: "已审核" }
]);
const tableRef = ref();
const formRef = ref();
const dialogReasonRef = ref();
const currentDialogType = ref("");
const leftTreeRef = ref();

const userTouchedTree = ref(false);

// 当前选中的行
const currentRow = ref(null);

// 失控原因、纠正措施等显示文本
const reasonDisplay = computed(() => formData.reasonIds?.map((item) => item.name).join("、") || "");
const correctionDisplay = computed(() => formData.correctionIds?.map((item) => item.name).join("、") || "");
const preventionDisplay = computed(() => formData.preventionIds?.map((item) => item.name).join("、") || "");
const clinicalImpactDisplay = computed(() => formData.clinicalImpactIds?.map((item) => item.name).join("、") || "");
const remarkDisplay = computed(() => formData.remarkIds?.map((item) => item.name).join("、") || "");
const auditOpinionDisplay = computed(() => formData.auditOpinion?.map((item) => item.name).join("、") || "");

// 表格列配置
const columns = [
  { prop: "instrumentName", label: "仪器", minWidth: 120 },
  { prop: "qcBatchNumber", label: "质控物批号", minWidth: 120 },
  { prop: "itemName", label: "项目", minWidth: 100 },
  { prop: "receiveDate", label: "接收日期", minWidth: 110 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100 },
  { prop: "reportedValue", label: "报告值", minWidth: 100 },
  { prop: "originalValue", label: "原始值", minWidth: 100 },
  { prop: "outOfControlStatusName", label: "失控状态", minWidth: 100 },
  { prop: "outOfControlRule", label: "失控规则", minWidth: 100 },
  { prop: "outOfIsProcessed", label: "审核状态", minWidth: 100 },
  { prop: "outOfControlReason", label: "失控原因", minWidth: 140, showOverflowTooltip: true },
  { prop: "outOfCorrectiveMeasure", label: "纠正措施", minWidth: 140, showOverflowTooltip: true },
  { prop: "outOfPreventMeasure", label: "预防措施", minWidth: 140, showOverflowTooltip: true },
  { prop: "outOfClinicAffect", label: "临床影响", minWidth: 140, showOverflowTooltip: true },
  { prop: "outOfControlRemark", label: "失控备注", minWidth: 140, showOverflowTooltip: true },
  { prop: "outOfHandlerUserName", label: "处理人", minWidth: 100, showOverflowTooltip: true },
  { prop: "outOfHandlerTime", label: "处理时间", minWidth: 160, showOverflowTooltip: true },
  { prop: "outOfAuditUserName", label: "审核人", minWidth: 100, showOverflowTooltip: true },
  { prop: "outOfAuditTime", label: "审核时间", minWidth: 160, showOverflowTooltip: true }
];

// 表单配置
const formConfig = [
  {
    type: "input",
    label: "质控物-浓度",
    prop: "qcMaterial",
    span: 6,
    labelPosition: "left",
    attrs: { placeholder: "质控物-浓度", disabled: true }
  },
  {
    type: "input",
    label: "质控物批号",
    prop: "qcMaterialCode",
    span: 6,
    labelPosition: "left",
    attrs: { placeholder: "质控物批号", disabled: true }
  },
  {
    type: "slot",
    label: "失控原因",
    prop: "reasonIds",
    span: 8,
    labelPosition: "left"
  },
  {
    type: "input",
    label: "仪器",
    prop: "instrumentName",
    span: 6,
    labelPosition: "left",
    attrs: { placeholder: "仪器", disabled: true }
  },
  {
    type: "input",
    label: "项目",
    prop: "itemName",
    span: 6,
    labelPosition: "left",
    attrs: { placeholder: "项目", disabled: true }
  },
  {
    type: "slot",
    label: "纠正措施",
    prop: "correctionIds",
    span: 8,
    labelPosition: "left"
  },
  {
    type: "date",
    label: "接收日期",
    prop: "acceptDate",
    span: 6,
    labelPosition: "left",
    attrs: { type: "datetime", format: "YYYY-MM-DD HH:mm:ss", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "接收日期", disabled: true }
  },
  {
    type: "input",
    label: "失控状态",
    prop: "outOfControlStatusName",
    span: 6,
    labelPosition: "left",
    attrs: { placeholder: "失控状态", disabled: true }
  },
  {
    type: "slot",
    label: "预防措施",
    prop: "preventionIds",
    span: 8,
    labelPosition: "left"
  },
  {
    type: "input",
    label: "失控规则",
    prop: "outOfControlRule",
    span: 6,
    labelPosition: "left",
    attrs: { placeholder: "失控规则", disabled: true }
  },
  {
    type: "input",
    label: "处理人",
    prop: "outOfHandlerUserName",
    span: 6,
    labelPosition: "left",
    attrs: { placeholder: "请输入处理人", disabled: true }
  },
  {
    type: "slot",
    label: "临床影响",
    prop: "clinicalImpactIds",
    span: 8,
    labelPosition: "left"
  },
  {
    type: "date",
    label: "处理时间",
    prop: "outOfHandlerTime",
    span: 6,
    labelPosition: "left",
    attrs: { type: "datetime", format: "YYYY-MM-DD HH:mm:ss", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择处理时间", disabled: true }
  },
  {
    type: "input",
    label: "审核人",
    prop: "outOfAuditUserName",
    span: 6,
    labelPosition: "left",
    attrs: { placeholder: "请输入审核人", disabled: true }
  },
  {
    type: "slot",
    label: "失控备注",
    prop: "remarkIds",
    span: 8,
    labelPosition: "left"
  },
  {
    type: "date",
    label: "审核时间",
    prop: "outOfAuditTime",
    span: 6,
    labelPosition: "left",
    attrs: { type: "datetime", format: "YYYY-MM-DD HH:mm:ss", valueFormat: "YYYY-MM-DD HH:mm:ss", placeholder: "请选择审核时间", disabled: true }
  },
  {
    type: "slot",
    label: "",
    prop: "clinical",
    span: 6
  },
  {
    type: "slot",
    label: "审核意见",
    prop: "auditOpinion",
    span: 8,
    labelPosition: "left"
  },

  { span: 12 }
];

// 表单数据
const emptyFormData = {
  qcMaterial: "",
  qcMaterialCode: "",
  instrumentName: "",
  itemName: "",
  acceptDate: "", // 接收日期
  outOfControlStatusName: "", // 失控状态
  outOfControlRule: "", // 失控规则
  outOfHandlerUserName: "", //处理人
  outOfHandlerTime: "", // 处理时间
  outOfAuditUserName: "", // 审核人
  outOfAuditTime: "", // 审核时间
  outOfIsProcessed: null, // 处理状态
  reasonIds: [],
  correctionIds: [],
  preventionIds: [],
  clinicalImpactIds: [],
  remarkIds: [],
  auditOpinion: [], // 审核意见
  clinical: "1", // 临床选项：1-失控处理后值，2-采用现有值
  outOfControlHandleValue: "" // 失控处理后值
};
const formData = reactive({ ...emptyFormData });

const clearSelectedState = () => {
  currentRow.value = null;
  Object.assign(formData, { ...emptyFormData });
  tableRef.value?.elTableRef?.setCurrentRow?.(null);
};

// 表单验证规则
const formRules = {};

/**
 * 处理树节点勾选
 */
const handleTreeCheck = (checkedNodes) => {
  userTouchedTree.value = true;
  queryForm.selectedInstruments = checkedNodes;
  console.log("选中仪器:", checkedNodes);
  // 刷新表格
  clearSelectedState();
  tableRef.value?.getList();
};

/**
 * 查询
 */
const handleSearch = () => {
  clearSelectedState();
  tableRef.value?.getList();
};

/**
 * 重置
 */
const handleReset = () => {
  queryForm.interval = "date";
  queryForm.dateRange = getDefaultDateRange();
  queryForm.auditStatus = "";
  queryForm.month = null;
  userTouchedTree.value = false;
  clearSelectedState();
  tableRef.value?.getList();
};

/**
 * 打印 - 打开预览弹窗
 */
const handlePrint = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  try {
    // 获取打印配置参数
    const res = await getPrintConfigApi();

    // 构建查询参数
    const queryParams = {
      id: currentRow.value.id,
      instrumentId: currentRow.value.instrumentId,
      itemId: currentRow.value.itemId,
      receiveDate: currentRow.value.receiveDate
    };

    const baseConfig = {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode,
      templateId: res.templateId,
      serviceType: 'lis-qc-outofcontrol' // 失控处理报告打印服务类型
    };

    // 设置 pdfPrintConfig
    Object.assign(pdfPrintConfig, {
      ...baseConfig,
      show: false
    });

    // 打开预览弹窗
    pdfViewerDialogRef.value?.openDialog({
      ...baseConfig,
      mode: 'preview',
      queryParams,
      barCodes: `${currentRow.value.id}`, // 用于打印标识
      onPrint: async (dialogPdfViewerRef, serviceType, barCodes) => {
        printViewerRef.value = dialogPdfViewerRef
        pdfPrintConfig.serviceType = serviceType
        await handlePdfReady(barCodes)
      }
    }, '失控处理报告打印预览');
  } catch (error) {
    console.error('打开打印预览失败:', error);
    ElMessage.error('打开打印预览失败: ' + (error?.message || '未知错误'));
  }
};

/**
 * 获取表格数据
 */
const getTableListApi = async (params) => {
  // 构建查询参数
  const queryParams = {
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    startDate: queryForm.dateRange?.[0] || "",
    endDate: queryForm.dateRange?.[1] || "",
    auditStatus: queryForm.auditStatus,
    processStatus: null, // 处理状态（0-未处理，1-已处理）
    outOfControlFlag: null, // 失控标识（0-在控，1-失控，2-警告）
    specialtyId: null,
    instrumentId: null,
    specInsMatIds: [],
    itemId: null
  };

  // 如果有从日质控跳转过来的 resultId 数组，添加到查询条件
  if (transferResultIds.value && transferResultIds.value.length > 0) {
    queryParams.insQcPeriodResultIds = transferResultIds.value;
  }

  // 如果选中了树节点（第三层质控物），添加到查询条件（数组）
  if (queryForm.selectedInstruments && queryForm.selectedInstruments.length > 0) {
    queryParams.specInsMatIds = queryForm.selectedInstruments.map((n) => n?.id).filter((id) => id);
  }

  const res = await skcl_getTableList(queryParams);

  if (!userTouchedTree.value) {
    const list = Array.isArray(res?.data)
      ? res.data
      : res?.data?.records || res?.data?.result || [];

    const ids = Array.from(
      new Set(
        (list || [])
          .map((r) => r?.specInsMatId)
          .filter((id) => id !== null && id !== undefined && id !== "")
      )
    );

    if (ids.length > 0) {
      leftTreeRef.value?.setCheckedKeys?.(ids);
      queryForm.selectedInstruments = ids.map((id) => ({ id }));
    }
  }

  return res;
};

/**
 * 处理表格行点击
 */
const handleRowClick = (row) => {
  if (!row) return;
  currentRow.value = row;

  // 填充表单数据
  formData.qcMaterial = row.qcBatchNumber || "";
  formData.qcMaterialCode = row.qcBatchNumber || "";
  formData.instrumentName = row.instrumentName || "";
  formData.itemName = row.itemName || "";
  formData.acceptDate = row.receiveDate ? `${row.receiveDate} ${row.receiveTime || ""}` : "";
  formData.outOfControlStatusName = row.outOfControlStatusName || "";
  formData.outOfControlRule = row.outOfControlRule || "";
  formData.outOfHandlerUserName = row.outOfHandlerUserName || "";
  formData.outOfHandlerTime = row.outOfHandlerTime || "";
  formData.outOfAuditUserName = row.outOfAuditUserName || "";
  formData.outOfAuditTime = row.outOfAuditTime || "";
  formData.outOfIsProcessed = row.outOfIsProcessed;
  formData.outOfControlHandleValue = row.outOfControlHandleValue || null;

  // 后端返回的是字符串，需要解析为数组
  formData.reasonIds = row.outOfControlReason ? [{ id: 1, name: row.outOfControlReason }] : [];
  formData.correctionIds = row.outOfCorrectiveMeasure ? [{ id: 1, name: row.outOfCorrectiveMeasure }] : [];
  formData.preventionIds = row.outOfPreventMeasure ? [{ id: 1, name: row.outOfPreventMeasure }] : [];
  formData.clinicalImpactIds = row.outOfClinicAffect ? [{ id: 1, name: row.outOfClinicAffect }] : [];
  formData.remarkIds = row.outOfControlRemark ? [{ id: 1, name: row.outOfControlRemark }] : [];
  formData.auditOpinion = row.outOfAuditOpinion ? [{ id: 1, name: row.outOfAuditOpinion }] : [];
  formData.clinical = "1";
};

const handleMonthChange = (value) => {
  if (!value) {
    return
  }
  console.log(value,'valueer');
  queryForm.month = value;
  queryForm.dateRange = [dayjs(value).startOf("month").format("YYYY-MM-DD"), dayjs(value).endOf("month").format("YYYY-MM-DD")];
  clearSelectedState();
};
/**
 * 打开弹框
 */
const openReasonDialog = (type) => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }
  currentDialogType.value = type;

  // 类型和标题映射
  const typeConfig = {
    skyy: { title: "质控-失控原因", data: formData.reasonIds },
    jzcs: { title: "质控-纠正措施", data: formData.correctionIds },
    yfcs: { title: "质控-预防措施", data: formData.preventionIds },
    lcyx: { title: "质控-临床影响", data: formData.clinicalImpactIds },
    skbz: { title: "质控-失控备注", data: formData.remarkIds },
    shyj: { title: "质控-审核意见", data: formData.auditOpinion }
  };

  const config = typeConfig[type];
  if (!config) {
    ElMessage.error("未知类型");
    return;
  }

  // 调用弹框 open 方法，传入 type、title 和已选数据
  dialogReasonRef.value?.open(type, config.title, config.data || []);
};

/**
 * 弹框确认回调
 */
const handleReasonConfirm = (selectedList) => {
  const typeMap = {
    skyy: "reasonIds",
    jzcs: "correctionIds",
    yfcs: "preventionIds",
    lcyx: "clinicalImpactIds",
    skbz: "remarkIds",
    shyj: "auditOpinion"
  };

  const prop = typeMap[currentDialogType.value];
  console.log(selectedList, "selectedList");
  console.log(prop, "prop");
  if (prop) {
    formData[prop] = selectedList;
  }
  console.log(formData, "formData");
};

const handelConfig = async (action) => {
  // 检查是否选中行
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  const actionConfig = {
    skcl: {
      handler: async () => {
        // 构建失控处理请求参数
        const params = {
          id: currentRow.value.id,
          outOfControlReason: formData.reasonIds?.map((item) => item.name).join("、") || "",
          outOfCorrectiveMeasure: formData.correctionIds?.map((item) => item.name).join("、") || "",
          outOfPreventMeasure: formData.preventionIds?.map((item) => item.name).join("、") || "",
          outOfClinicAffect: formData.clinicalImpactIds?.map((item) => item.name).join("、") || "",
          outOfControlRemark: formData.remarkIds?.map((item) => item.name).join("、") || "",
          outOfControlHandleValue: formData.clinical == "1" ? formData.outOfControlHandleValue : ""
        };
        await skcl_skcl(params);
        ElMessage.success("失控处理成功");
      }
    },
    sksh: {
      handler: async () => {
        // 构建失控审核请求参数
        const params = {
          id: currentRow.value.id,
          auditComment: formData.auditOpinion?.map((item) => item.name).join("、") || ""
        };
        await skcl_skclSh(params);
        ElMessage.success("失控审核成功");
      }
    },
    qxztsz: {
      handler: async () => {
        await ElMessageBox.confirm("确认取消失控处理？", "提示", {
          type: "warning",
          confirmButtonText: "确定",
          cancelButtonText: "取消"
        });
        await skcl_skclCancel({ id: currentRow.value.id });
        ElMessage.success("取消失控处理成功");
      }
    },
    qxsksh: {
      handler: async () => {
        await ElMessageBox.confirm("确认取消失控审核？", "提示", {
          type: "warning",
          confirmButtonText: "确定",
          cancelButtonText: "取消"
        });
        await skcl_skclCancelSh({ id: currentRow.value.id });
        ElMessage.success("取消失控审核成功");
      }
    }
  };

  const config = actionConfig[action];
  if (!config) {
    ElMessage.error("未知操作");
    return;
  }

  try {
    await config.handler();
    handleSearch();
  } catch (error) {
    if (error !== "cancel") {
      console.error(`${action}操作失败:`, error);
    }
  }
};
/**
 * 失控登记
 */
const handleSaveDetail = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  // TODO: 调用保存接口
  // await api.saveOutOfControl({ ...formData, id: currentRow.value.id });

  ElMessage.success("失控登记成功");
  tableRef.value?.getList();
};

/**
 * 无需处理
 */
const handleReadonlyControl = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  // TODO: 调用接口
  ElMessage.success("已设置为无需处理");
  tableRef.value?.getList();
};

/**
 * 取消状态设置
 */
const handleClearStatus = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  try {
    await ElMessageBox.confirm("确认取消状态设置？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用接口
    ElMessage.success("已取消状态设置");
    tableRef.value?.getList();
  } catch (e) {
    // 用户取消
  }
};

/**
 * 废止此质控
 */
const handleInvalidQC = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  try {
    await ElMessageBox.confirm("确认废止此质控数据？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    // TODO: 调用接口
    ElMessage.success("已废止此质控");
    tableRef.value?.getList();
  } catch (e) {
    // 用户取消
  }
};

onMounted(() => {
  // 获取跳转数据
  const transferData = getZkTransferData?.();
  if (transferData && transferData.insQcPeriodResultIds && transferData.insQcPeriodResultIds.length > 0) {
    // 从日质控跳转过来，携带了 resultId 数组
    transferResultIds.value = transferData.insQcPeriodResultIds;
    // 清空日期和审核状态查询条件
    queryForm.dateRange = [];
    queryForm.auditStatus = "";
    // 清除跳转数据，避免下次进入页面时还携带
    clearZkTransferData?.();
  }
  handleSearch();
});
</script>

<style scoped lang="scss">
.left_border {
  border-right: 1px solid var(--Gray-Gray3-, #e7e7e7);
}
.cx_border {
  border-bottom: 1px solid var(--Gray-Gray3-, #e7e7e7);
}
:deep(.el-form-item__label) {
  font-weight: 500;
}
</style>
