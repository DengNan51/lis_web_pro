<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:13
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-25 16:02:53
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
                  <el-radio-group v-model="formData.clinical" @change="handleClinicalChange">
                    <el-radio value="1">
                      <template #default>
                        <span>失控调整值</span>
                        <el-input v-model="formData.outOfControlHandleValue" placeholder="请输入" class="w-[100px] ml-[6px]" :disabled="formData.clinical != '1'" @change="handleOutOfControlHandleValueChange" />
                        <el-checkbox v-model="formData.adjustValueParticipateCalc" class="ml-[8px]" :disabled="formData.clinical != '1' || !hasOutOfControlHandleValue">调整值参与运算</el-checkbox>
                      </template>
                    </el-radio>
                    <el-radio value="2">采用现有值</el-radio>
                  </el-radio-group>
                </template>
              </CustomForm>
              <div class="flex items-center justify-end gap-2 mb-3">
                <el-button :disabled="formData.outOfIsProcessed === 1" type="primary" @click="handelConfig('skcl')">失控处理</el-button>
                <el-button :disabled="formData.outOfIsProcessed == 0" type="primary" @click="handelConfig('sksh')">失控审核</el-button>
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

    <!-- 模板打印弹窗 -->
    <DialogTemplatePrint ref="templatePrintRef" />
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
import DialogTemplatePrint from "@/components/templatePrint/index.vue";
import { useTemplatePrint } from "@/hooks/useTemplatePrint";
import { findRowById } from "./selectionState.js";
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

// 使用模板打印 Hook
const { templatePrintRef, openTemplatePrint } = useTemplatePrint();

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
  clinical: "2", // 临床选项：1-失控处理后值，2-采用现有值
  outOfControlHandleValue: "", // 失控处理后值
  adjustValueParticipateCalc: false // 调整值是否参与运算
};
const formData = reactive({ ...emptyFormData });

/**
 * 计算：失控调整值是否有值
 */
const hasOutOfControlHandleValue = computed(() => !!formData.outOfControlHandleValue);

/**
 * 失控调整值变化时，同步调整“参与运算”状态
 */
const handleOutOfControlHandleValueChange = () => {
  if (!formData.outOfControlHandleValue) {
    formData.adjustValueParticipateCalc = false;
  }
};

/**
 * 临床选项切换时，同步调整“参与运算”状态
 */
const handleClinicalChange = () => {
  if (formData.clinical != "1") {
    formData.outOfControlHandleValue = "";
    formData.adjustValueParticipateCalc = false;
  }
};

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
  // 清空转移结果ID(别的页面跳到当前页面携带的id，树选中状态发生改变时，需要清空，只有别的页面跳转进来第一次查询的时候需要这个id)
  if (transferResultIds.value.length > 0) {
    transferResultIds.value = [];
  }
  console.log("选中仪器:111", checkedNodes);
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

const refreshTableKeepCurrentRow = async (rowId) => {
  await tableRef.value?.getList();

  // 接口成功刷新后，列表数据对象会被替换，需要按稳定 id 找回当前行并恢复 Element Plus 高亮。
  const matchedRow = findRowById(tableRef.value?.tableData, rowId);
  if (!matchedRow) {
    clearSelectedState();
    return;
  }

  tableRef.value?.elTableRef?.setCurrentRow?.(matchedRow);
  handleRowClick(matchedRow);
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
 * 打印 - 使用模板打印方式
 */
const handlePrint = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条数据");
    return;
  }

  try {
    // 使用模板打印方式打印失控处理报告
    await openTemplatePrint({
      configParams: {
        printTemplate: currentRow.value.printTemplate
      },
      params: {
        id: currentRow.value.id
      },
      model: "preview"
    });
  } catch (error) {
    console.error("打印失败:", error);
    ElMessage.error("打印失败: " + (error?.message || "未知错误"));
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
    const list = Array.isArray(res?.data) ? res.data : res?.data?.records || res?.data?.result || [];

    const ids = Array.from(new Set((list || []).map((r) => r?.specInsMatId).filter((id) => id !== null && id !== undefined && id !== "")));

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
  // 后端返回 0/1（或 "0"/"1"），这里统一按 1 参与计算
  formData.adjustValueParticipateCalc = Number(row.isParticipate) == 1;

  // 后端返回的是字符串，需要解析为数组
  formData.reasonIds = row.outOfControlReason ? row.outOfControlReason.split("、").map((item, index) => ({ id: index + 1, name: item })) : [];
  formData.correctionIds = row.outOfCorrectiveMeasure ? row.outOfCorrectiveMeasure.split("、").map((item, index) => ({ id: index + 1, name: item })) : [];
  formData.preventionIds = row.outOfPreventMeasure ? row.outOfPreventMeasure.split("、").map((item, index) => ({ id: index + 1, name: item })) : [];
  formData.clinicalImpactIds = row.outOfClinicAffect ? row.outOfClinicAffect.split("、").map((item, index) => ({ id: index + 1, name: item })) : [];
  formData.remarkIds = row.outOfControlRemark ? row.outOfControlRemark.split("、").map((item, index) => ({ id: index + 1, name: item })) : [];
  formData.auditOpinion = row.outOfAuditOpinion ? row.outOfAuditOpinion.split("、").map((item, index) => ({ id: index + 1, name: item })) : [];
  // 是否调整报告值：1-是，0-否
  formData.clinical = Number(row.isAdjustReportValue) == 1 ? "1" : "2";
};

const handleMonthChange = (value) => {
  if (!value) {
    return;
  }
  console.log(value, "valueer");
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
  // 在回调的时候调保存接口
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

  const selectedRowId = currentRow.value.id;
  const actionConfig = {
    skcl: {
      handler: async () => {
        console.log({
          id: currentRow.value.id,
          outOfControlReason: formData.reasonIds?.map((item) => item.name).join("、") || "",
          outOfCorrectiveMeasure: formData.correctionIds?.map((item) => item.name).join("、") || "",
          outOfPreventMeasure: formData.preventionIds?.map((item) => item.name).join("、") || "",
          outOfClinicAffect: formData.clinicalImpactIds?.map((item) => item.name).join("、") || "",
          outOfControlRemark: formData.remarkIds?.map((item) => item.name).join("、") || "",
          outOfControlHandleValue: formData.clinical == "1" ? formData.outOfControlHandleValue : "",
          isAdjustReportValue: formData.clinical == "1" ? 1 : 0,
          isParticipate: formData.clinical == "1" && formData.adjustValueParticipateCalc ? 1 : 0
        });
        // clinical选择“失控处理后值”时，处理后值必填
        if (formData.clinical == "1" && !formData.outOfControlHandleValue) {
          ElMessage.warning("请输入失控处理后值");
          return false;
        }
        if (formData.adjustValueParticipateCalc && !formData.outOfControlHandleValue) {
          ElMessage.warning("调整值参与运算时，失控调整值不能为空");
          return false;
        }
        // 构建失控处理请求参数
        const params = {
          id: currentRow.value.id,
          outOfControlReason: formData.reasonIds?.map((item) => item.name).join("、") || "",
          outOfCorrectiveMeasure: formData.correctionIds?.map((item) => item.name).join("、") || "",
          outOfPreventMeasure: formData.preventionIds?.map((item) => item.name).join("、") || "",
          outOfClinicAffect: formData.clinicalImpactIds?.map((item) => item.name).join("、") || "",
          outOfControlRemark: formData.remarkIds?.map((item) => item.name).join("、") || "",
          outOfControlHandleValue: formData.clinical == "1" ? formData.outOfControlHandleValue : "",
          isAdjustReportValue: formData.clinical == "1" ? 1 : 0,
          isParticipate: formData.clinical == "1" && formData.adjustValueParticipateCalc ? 1 : 0
        };
        await skcl_skcl(params);
        ElMessage.success("失控处理成功");
        return true;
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
        return true;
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
        return true;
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
        return true;
      }
    }
  };

  const config = actionConfig[action];
  if (!config) {
    ElMessage.error("未知操作");
    return;
  }

  try {
    const shouldContinue = await config.handler();
    if (!shouldContinue) {
      return;
    }
    if (["skcl", "qxztsz"].includes(action)) {
      await refreshTableKeepCurrentRow(selectedRowId);
      return;
    }
    handleSearch();
  } catch (error) {
    if (error !== "cancel") {
      console.error(`${action}操作失败:`, error);
    }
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
