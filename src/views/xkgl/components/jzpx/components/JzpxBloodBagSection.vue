<script setup>
import { computed, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { ArrowDown, Search } from "@element-plus/icons-vue";
import CustomForm from "@/components/CustomForm/index.vue";
import ShowTable from "@/components/showTable/index.vue";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import PdfPreviewDialog from "@/components/PdfPreviewDialog/index.vue";
import {
  auditCrossMatching,
  cancelAuditCrossMatching,
  confirmCrossMatching,
  confirmForceCrossMatching,
  deleteCrossMatching,
  getCrossMatchingList,
  addCrossMatchingBloodBags,
  outAndIssueCrossMatching,
  outCrossMatching,
  revokeIssueCrossMatching,
  revokeOutCrossMatching,
  revokeOutIssueCrossMatching,
  saveCrossMatching
} from "@/api/server/xkgl/bloodCrossMatching";
import { useDicts } from "@/hooks/useDicts";
import { getPrintConfigApi } from "@/api/server/print";
import { getUserPage } from "@/api/server/xtsz/jcsjsz/yhgl";
import { useSso } from "@/stores/sso";
import JzpxStockDialog from "./JzpxStockDialog.vue";

const props = defineProps({
  applyDetail: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["sample-updated"]);
const stockKeyword = ref("");
const isBagEditing = ref(false);
const originalBloodBagRows = ref([]);
const bloodBagRows = ref([]);
const selectedBloodBagRows = ref([]);
// 仅在勾选血袋后，按审核状态控制编辑类操作和确认配血。
const hasSelectedAuditedBag = computed(() => selectedBloodBagRows.value.some((row) => row.auditStatus == 1));
const canConfirmSelectedBag = computed(() => selectedBloodBagRows.value.some((row) => row.auditStatus != 1));
const bloodBagTableRef = ref();
const pdfPreviewRef = ref();
const barcodePrintViewerRef = ref();
const barcodePrintConfig = ref({ show: false });
const isBarcodePrinting = ref(false);
const ssoStore = useSso();
let resolveBarcodePrint;
let rejectBarcodePrint;
const loading = ref(false);
const issueDialogVisible = ref(false);
const issueSubmitting = ref(false);
const { dicts } = useDicts(["blood_cross_match_method", "blood_cross_match_result"]);
// 交叉配血结果下拉选项使用接口字典编码和值名称。
const resultOptions = computed(() => dicts.value.blood_cross_match_result);
// 交叉方法下拉选项使用接口字典编码和值名称。
const crossMethodOptions = computed(() => dicts.value.blood_cross_match_method);
const moreActionList = ref(["取消审核", "撤销出库及发血", "撤销出库", "撤销发血"]);
const stockDialogRef = ref();
const helpPopupColumns = ref([
  { key: "bloodType", label: "血型", className: "is-type" },
  { key: "crossSame", label: "交叉类(红细胞)相同性" },
  { key: "crossCompatible", label: "交叉类(红细胞)相容性" },
  { key: "nonCrossSame", label: "非交叉类相同性", className: "is-short" },
  { key: "nonCrossCompatible", label: "非交叉类相容性", className: "is-short" }
]);
const helpPopupRows = ref([
  { bloodType: "O−", crossSame: "O−", crossCompatible: "O−", nonCrossSame: "O", nonCrossCompatible: "任何" },
  { bloodType: "O+", crossSame: "O+", crossCompatible: "O+,O−", nonCrossSame: "O", nonCrossCompatible: "任何" },
  { bloodType: "A−", crossSame: "A−", crossCompatible: "A−,O−", nonCrossSame: "A", nonCrossCompatible: "A, AB" },
  { bloodType: "A+", crossSame: "A+", crossCompatible: "A+,A−,O+,O−", nonCrossSame: "A", nonCrossCompatible: "A, AB" },
  { bloodType: "B−", crossSame: "B−", crossCompatible: "B−,O−", nonCrossSame: "B", nonCrossCompatible: "B, AB" },
  { bloodType: "B+", crossSame: "B+", crossCompatible: "B+,B−,O+,O−", nonCrossSame: "B", nonCrossCompatible: "B, AB" },
  { bloodType: "AB−", crossSame: "AB−", crossCompatible: "AB−, A−, B−,O−", nonCrossSame: "AB", nonCrossCompatible: "仅AB" },
  { bloodType: "AB+", crossSame: "AB+", crossCompatible: "全部8种", nonCrossSame: "AB", nonCrossCompatible: "仅AB" }
]);

// 根据结果编码获取中文名称。
const getResultName = (value) => resultOptions.value.find((item) => item.value == value)?.name;

// 血袋列表列配置，编辑态通过列 prop 对应插槽渲染控件。
const bloodBagColumns = [
  { prop: "auditStatusName", label: "审核状态", minWidth: 80, fixed: "left" },
  { prop: "outStatusName", label: "出库状态", minWidth: 170, fixed: "left" },
  { prop: "bagCode", label: "血袋号", minWidth: 60 },
  { prop: "aboBloodTypeName", label: "ABO", minWidth: 60, align: "center" },
  { prop: "rhdBloodTypeName", label: "RhD", minWidth: 60, align: "center" },
  { prop: "bloodProductName", label: "血液品种", minWidth: 180 },
  { prop: "bloodVolume", label: "血量", minWidth: 60, align: "center" },
  { prop: "price", label: "价格", minWidth: 60, align: "center" },
  { prop: "crossMethod", label: "交叉方法", minWidth: 180 },
  { prop: "majorSideResult", label: "主侧结果", minWidth: 120 },
  { prop: "minorSideResult", label: "次侧结果", minWidth: 120 },
  { prop: "crossResult", label: "配血结果", minWidth: 120 },
  { prop: "remark", label: "备注", minWidth: 280 },
  { prop: "crossMatchOperatorName", label: "配血人", minWidth: 100 },
  { prop: "crossMatchTime", label: "配血时间", minWidth: 170 },
  { prop: "auditOperatorName", label: "审核人", minWidth: 100 },
  { prop: "auditTime", label: "审核时间", minWidth: 170 },
  { prop: "outOperatorName", label: "出库人", minWidth: 100 },
  { prop: "outTime", label: "出库时间", minWidth: 170 },
  { prop: "issueOperatorName", label: "发血人", minWidth: 100 },
  { prop: "issueTime", label: "发血时间", minWidth: 170 }
];

// 按当前申请单查询交叉配血记录。
const loadBloodBagRows = async () => {
  if (!props.applyDetail.id) {
    bloodBagRows.value = [];
    selectedBloodBagRows.value = [];
    bloodBagTableRef.value?.elTableRef?.clearSelection?.();
    return;
  }

  loading.value = true;
  try {
    const res = await getCrossMatchingList({ bloodApplyId: props.applyDetail.id });
    bloodBagRows.value = res.data;
  } finally {
    loading.value = false;
  }
};

watch(() => props.applyDetail.id, loadBloodBagRows, { immediate: true });

// 表格状态标签按设计稿拆分颜色展示。
const getStatusTagClass = (status) => {
  if (["已审核", "已出库", "已发血", "已配血"].includes(status)) return "is-success";
  if (["待配血", "待配血审核"].includes(status)) return "is-warning";
  if (["取消审核", "撤销出库", "撤销发血"].includes(status)) return "is-danger";
  return "";
};

// 出库状态存在多标签场景，统一拆分渲染。
const getOutboundStatusList = (status) => {
  return (status || "").split("、").filter(Boolean);
};

// 读取当前登录用户，发血人默认回显当前用户名。
const getCurrentUser = () => {
  let userInfo = {};
  try {
    userInfo = JSON.parse(localStorage.getItem("user-info") || "{}");
  } catch (error) {
    userInfo = {};
  }
  const userData = userInfo?.data || {};
  return {
    id: userData.user_id ?? userData.userId ?? userData.id ?? "",
    name: userData.name ?? userData.nickname ?? userData.username ?? "",
    username: userData.username ?? userData.name ?? ""
  };
};

// 发血日期和领血日期默认当天，时间单独填写。
const getCurrentDate = () => {
  const currentDate = new Date();
  const year = currentDate.getFullYear();
  const month = `${currentDate.getMonth() + 1}`.padStart(2, "0");
  const day = `${currentDate.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const currentUser = ref(getCurrentUser());
const issueFormRef = ref();
const issueForm = ref({
  issueOperatorId: currentUser.value.id,
  issueOperatorName: currentUser.value.name || currentUser.value.username,
  receiveOperatorId: "",
  receiveOperatorName: "",
  issueDate: getCurrentDate(),
  issueTime: "",
  receiveDate: getCurrentDate(),
  receiveTime: ""
});
const issueFormRules = {
  issueOperatorName: [{ required: true, message: "请输入发血人", trigger: "blur" }]
};

// 发血弹窗沿用通用表单，日期和时间通过插槽分别填写。
const issueFormConfig = computed(() => [
  {
    type: "input",
    label: "发血人",
    prop: "issueOperatorName",
    span: 12,
    rules: issueFormRules.issueOperatorName,
    attrs: {
      placeholder: "请输入",
      clearable: true,
      disabled: true
    }
  },
  {
    type: "slot",
    label: "发血时间",
    prop: "issueTime",
    span: 12
  },
  {
    type: "search-select-val",
    label: "领血人",
    prop: "receiveOperatorId",
    span: 12,
    attrs: {
      placeholder: "请选择",
      clearable: true,
      label: "name",
      value: "id",
      listName: "records",
      pageSizeKey: "pageSize",
      pageKey: "pageNum",
      includeKeyword: true,
      httpFn: getUserPage
    },
    events: {
      change: (value, user) => {
        issueForm.value.receiveOperatorName = user?.name || "";
      }
    }
  },
  {
    type: "slot",
    label: "领血时间",
    prop: "receiveTime",
    span: 12
  }
]);

// 血袋表默认只读，点击编辑后才进入编辑状态。
const handleBagEdit = () => {
  originalBloodBagRows.value = JSON.parse(JSON.stringify(bloodBagRows.value));
  isBagEditing.value = true;
};

// 取消血袋表编辑，恢复进入编辑状态前的数据。
const handleBagCancel = () => {
  bloodBagRows.value = JSON.parse(JSON.stringify(originalBloodBagRows.value));
  isBagEditing.value = false;
};

// 保存未审核的交叉配血行，确认配血时延后刷新表格。
const handleBagSave = async ({ showMessage = true, refreshRows = true } = {}) => {
  const data = bloodBagRows.value.filter((row) => row.auditStatus != 1).map((row) => ({
    id: row.id,
    bloodApplyId: row.bloodApplyId,
    inventoryId: row.inventoryId,
    bagCode: row.bagCode,
    bloodProductId: row.bloodProductId,
    bloodCategory: row.bloodCategory,
    aboBloodType: row.aboBloodType,
    rhdBloodType: row.rhdBloodType,
    bloodVolume: row.bloodVolume,
    price: row.price,
    crossType: row.crossType,
    crossMethod: row.crossMethod,
    majorSideResult: row.majorSideResult,
    minorSideResult: row.minorSideResult,
    crossResult: row.crossResult,
    remark: row.remark
  }));
  const res = await saveCrossMatching(data);
  if (res.code && res.code != 200) return false;
  if (refreshRows) await loadBloodBagRows();
  if (refreshRows) isBagEditing.value = false;
  originalBloodBagRows.value = [];
  if (showMessage) ElMessage.success("保存成功");
  return true;
};

// 记录当前选中的血袋，供确认配血提交主键数组。
const handleBloodBagSelectionChange = (rows) => {
  selectedBloodBagRows.value = rows;
};

// 发血单无需勾选，直接使用列表第一条配血记录的地址。
const handleIssueOrderPrint = () => {
  const reportUrl = bloodBagRows.value[0]?.reportUrl;
  if (!reportUrl) return ElMessage.warning("没有可打印的发血单");

  pdfPreviewRef.value.open({
    pdfUrl: reportUrl,
    title: "发血单预览",
    showPrintBtn: true
  });
};

// 模板完成数据加载后，将所选血袋条码生成一个 PDF 并预览。
const handleBarcodePrintReady = async () => {
  try {
    const base64 = await barcodePrintViewerRef.value.getPdfBase64();
    // 通用弹窗直接使用生成的 PDF，保留页面空白和条码分页。
    await pdfPreviewRef.value.open({
      pdfUrl: `data:application/pdf;base64,${base64}`,
      title: "条码预览",
      showPrintBtn: true,
      serviceType: "lis-barcode",
      showNavPanes: true
    });
    resolveBarcodePrint();
  } catch (error) {
    rejectBarcodePrint(error);
  }
};

// 模板加载失败时终止条码预览。
const handleBarcodePrintError = (error) => {
  rejectBarcodePrint(error);
};

const barcodePrintMethods = {
  setRef: (el) => (barcodePrintViewerRef.value = el),
  onReady: handleBarcodePrintReady,
  onError: handleBarcodePrintError
};

// 拼接所选血袋号，一次加载固定模板并合并预览。
const handleBarcodePrint = async () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要打印条码的血袋");
  if (isBarcodePrinting.value) return;
  const orgId = ssoStore.ssoData?.data?.orgId;
  if (!orgId) return ElMessage.warning("当前登录用户机构信息为空，无法打印条码");

  isBarcodePrinting.value = true;
  try {
    const printConfig = await getPrintConfigApi();
    const printPromise = new Promise((resolve, reject) => {
      resolveBarcodePrint = resolve;
      rejectBarcodePrint = reject;
    });
    barcodePrintConfig.value = {
      show: true,
      templateId: "2105128596204113920",
      serverUrl: printConfig.serverUrl,
      token: printConfig.token,
      projectCode: printConfig.projectCode,
      mode: "realtime",
      headless: true,
      queryParams: { bagCode: selectedBloodBagRows.value.map((row) => row.bagCode).join(","), orgId }
    };
    await printPromise;
  } catch (error) {
    ElMessage.error(error.message || "条码预览失败");
  } finally {
    // PDF 已交给通用弹窗，释放仅用于生成 PDF 的模板实例。
    barcodePrintConfig.value = { show: false };
    isBarcodePrinting.value = false;
  }
};

// 编辑状态先保存当前表格；确认配血只排除已审核血袋，已确认血袋可再次确认。
const handleConfirmMatch = async () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要确认配血的血袋");

  const ids = selectedBloodBagRows.value.filter((row) => row.auditStatus != 1).map((row) => row.id);
  const wasEditing = isBagEditing.value;
  if (wasEditing) {
    const saved = await handleBagSave({ showMessage: true, refreshRows: false });
    if (saved == false) return;
  }
  const res = await confirmCrossMatching({ ids });
  if (res.data.needConfirm == false) {
    await loadBloodBagRows();
    isBagEditing.value = false;
    originalBloodBagRows.value = [];
    emits("sample-updated");
    return ElMessage.success("确认配血成功");
  }

  const confirmList = res.data.confirmList.join("、");
  const confirmed = await ElMessageBox.confirm(
    confirmList,
    "确认配血",
    { confirmButtonText: "确认", cancelButtonText: "取消", type: "warning" }
  ).catch(() => false);
  if (confirmed == false) {
    if (wasEditing) await loadBloodBagRows();
    return;
  }

  await confirmForceCrossMatching({ ids });
  await loadBloodBagRows();
  isBagEditing.value = false;
  originalBloodBagRows.value = [];
  emits("sample-updated");
  ElMessage.success("确认配血成功");
};

// 审核选中的交叉配血记录。
const handleAuditMatch = async () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要审核的血袋");
  const auditedBag = selectedBloodBagRows.value.find((row) => row.auditStatus == 1);
  if (auditedBag) return ElMessage.warning(`当前血袋“${auditedBag.bagCode}”已审核，请重新勾选`);

  await auditCrossMatching({ ids: selectedBloodBagRows.value.map((row) => row.id) });
  await loadBloodBagRows();
  emits("sample-updated");
  ElMessage.success("审核成功");
};

// 将选中的交叉配血记录出库。
const handleOutMatch = async () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要出库的血袋");

  await outCrossMatching({ ids: selectedBloodBagRows.value.map((row) => row.id) });
  await loadBloodBagRows();
  emits("sample-updated");
  ElMessage.success("出库成功");
};

// 打开出库并发血弹窗时，回填当前用户和当天日期，时间留空。
const handleOpenIssueDialog = () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要出库并发血的血袋");

  currentUser.value = getCurrentUser();
  issueForm.value = {
    issueOperatorId: currentUser.value.id,
    issueOperatorName: currentUser.value.name || currentUser.value.username,
    receiveOperatorId: "",
    receiveOperatorName: "",
    issueDate: getCurrentDate(),
    issueTime: "",
    receiveDate: getCurrentDate(),
    receiveTime: ""
  };
  issueDialogVisible.value = true;
};

// 打开库存列表弹窗，默认血型取申请单详情中的文档字段。
const handleOpenStockDialog = () => {
  stockDialogRef.value?.open?.({
    bloodApplyId: props.applyDetail.id,
    bloodProducts: props.applyDetail.bloodProducts,
    aboBloodType: props.applyDetail.aboBloodType,
    rhdBloodType: props.applyDetail.rhdBloodType
  });
};

// 库存血袋引入成功后刷新记录并进入编辑状态。
const handleStockImported = async () => {
  await loadBloodBagRows();
  handleBagEdit();
  emits("sample-updated");
};

// 通过输入或扫码回车，将单个血袋引入当前交叉配血申请单。
const handleScanImport = async () => {
  const bagCode = stockKeyword.value.trim();
  if (!bagCode) return;
  if (!props.applyDetail.id) return ElMessage.warning("当前未选择输血申请单");

  await addCrossMatchingBloodBags({
    bloodApplyId: props.applyDetail.id,
    bagCodes: [bagCode]
  });
  stockKeyword.value = "";
  await handleStockImported();
  ElMessage.success("成功引入 1 袋血液");
};

// 出库并发血弹窗关闭时仅收起界面。
const handleIssueDialogClose = () => {
  issueDialogVisible.value = false;
};

// 校验并提交发血信息，提交期间显示加载并阻止重复请求。
const handleIssueDialogConfirm = async () => {
  if (issueSubmitting.value) return;
  issueSubmitting.value = true;
  try {
    const valid = await issueFormRef.value?.validate?.();
    if (!valid) return;

    const data = {
      ids: selectedBloodBagRows.value.map((row) => row.id),
      issueOperatorId: issueForm.value.issueOperatorId,
      issueOperatorName: issueForm.value.issueOperatorName,
      issueDate: issueForm.value.issueDate,
      issueTime: issueForm.value.issueTime
    };
    if (issueForm.value.receiveOperatorId) {
      data.receiveOperatorId = issueForm.value.receiveOperatorId;
      data.receiveOperatorName = issueForm.value.receiveOperatorName;
      data.receiveDate = issueForm.value.receiveDate;
      data.receiveTime = issueForm.value.receiveTime;
    }

    await outAndIssueCrossMatching(data);
    await loadBloodBagRows();
    emits("sample-updated");
    issueDialogVisible.value = false;
    ElMessage.success("出库并发血成功");
  } finally {
    issueSubmitting.value = false;
  }
};

// 取消审核，仅允许后端按已审核且未出库、未发血记录处理。
const handleCancelAudit = async () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要取消审核的血袋");

  const confirmed = await ElMessageBox.confirm("确认取消审核选中的配血记录吗？", "取消审核确认", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).catch(() => false);
  if (confirmed == false) return;

  await cancelAuditCrossMatching({ ids: selectedBloodBagRows.value.map((row) => row.id) });
  await loadBloodBagRows();
  emits("sample-updated");
  ElMessage.success("取消审核成功");
};

// 撤销出库，仅允许后端按已出库且未发血记录处理。
const handleRevokeOut = async () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要撤销出库的血袋");

  const confirmed = await ElMessageBox.confirm("确认撤销选中的配血记录出库吗？", "撤销出库确认", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).catch(() => false);
  if (confirmed == false) return;

  await revokeOutCrossMatching({ ids: selectedBloodBagRows.value.map((row) => row.id) });
  await loadBloodBagRows();
  emits("sample-updated");
  ElMessage.success("撤销出库成功");
};

// 撤销发血，仅允许后端按已发血记录处理。
const handleRevokeIssue = async () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要撤销发血的血袋");

  const confirmed = await ElMessageBox.confirm("确认撤销选中的配血记录发血吗？", "撤销发血确认", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).catch(() => false);
  if (confirmed == false) return;

  await revokeIssueCrossMatching({ ids: selectedBloodBagRows.value.map((row) => row.id) });
  await loadBloodBagRows();
  emits("sample-updated");
  ElMessage.success("撤销发血成功");
};

// 撤销出库及发血，仅允许后端按已出库且已发血记录处理。
const handleRevokeOutIssue = async () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要撤销出库及发血的血袋");

  const confirmed = await ElMessageBox.confirm("确认撤销选中的配血记录出库及发血吗？", "撤销出库及发血确认", {
    confirmButtonText: "确认",
    cancelButtonText: "取消",
    type: "warning"
  }).catch(() => false);
  if (confirmed == false) return;

  await revokeOutIssueCrossMatching({ ids: selectedBloodBagRows.value.map((row) => row.id) });
  await loadBloodBagRows();
  emits("sample-updated");
  ElMessage.success("撤销出库及发血成功");
};

// 删除配血记录，仅允许后端按未审核记录处理。
const handleDeleteMatch = async () => {
  if (selectedBloodBagRows.value.length == 0) return ElMessage.warning("请选择要删除的配血记录");

  const confirmed = await ElMessageBox.confirm(`确认删除选中的 ${selectedBloodBagRows.value.length} 条配血记录吗？`, "删除确认", {
    confirmButtonText: "删除",
    cancelButtonText: "取消",
    type: "warning"
  }).catch(() => false);
  if (confirmed == false) return;

  await deleteCrossMatching({ ids: selectedBloodBagRows.value.map((row) => row.id) });
  await loadBloodBagRows();
  // 删除已提交到服务端，取消编辑时应以删除后的列表为准。
  if (isBagEditing.value) originalBloodBagRows.value = JSON.parse(JSON.stringify(bloodBagRows.value));
  emits("sample-updated");
  ElMessage.success("删除成功");
};

// 分发更多菜单中的配血记录操作。
const handleMoreCommand = (command) => {
  if (command == "取消审核") return handleCancelAudit();
  if (command == "撤销出库及发血") return handleRevokeOutIssue();
  if (command == "撤销出库") return handleRevokeOut();
  if (command == "撤销发血") return handleRevokeIssue();
};

</script>

<template>
  <section v-loading="loading" class="bag-section">
    <div class="section-toolbar">
      <div class="toolbar-actions flex gap-2">
        <el-button v-if="!isBagEditing" size="small" type="primary" :disabled="hasSelectedAuditedBag" @click="handleBagEdit">编辑</el-button>
        <el-button v-else size="small" type="primary" @click="handleBagCancel">取消</el-button>
        <el-button size="small" class="danger-button" :disabled="hasSelectedAuditedBag" @click="handleDeleteMatch">删除</el-button>
        <el-button size="small" type="primary" :disabled="!isBagEditing || hasSelectedAuditedBag" @click="handleBagSave()">保存</el-button>
        <span class="toolbar-divider"></span>
        <el-button size="small" type="primary" :disabled="selectedBloodBagRows.length > 0 && !canConfirmSelectedBag" @click="handleConfirmMatch">确认配血</el-button>
        <el-button size="small" type="primary" @click="handleAuditMatch">审核</el-button>
        <el-button size="small" type="success" @click="handleOutMatch">出库</el-button>
        <el-button size="small" type="success" @click="handleOpenIssueDialog">出库并发血</el-button>
        <el-dropdown trigger="click" @command="handleMoreCommand">
          <el-button size="small" class="more-button">
            <span>更多</span>
            <el-icon class="more-icon"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu class="more-dropdown-menu">
              <el-dropdown-item v-for="item in moreActionList" :key="item" :command="item" class="more-dropdown-item">
                {{ item }}
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <span class="toolbar-divider"></span>
        <el-button size="small" class="plain-button" @click="handleIssueOrderPrint">发血单打印</el-button>
        <el-button size="small" class="plain-button" :loading="isBarcodePrinting" @click="handleBarcodePrint">条码打印</el-button>
        <el-popover
          trigger="hover"
          placement="top-end"
          :width="600"
          :show-arrow="false"
          :teleported="true"
          popper-class="jzpx-help-popover"
        >
          <template #reference>
            <button type="button" class="toolbar-help">?</button>
          </template>
          <div class="help-popup-table">
            <div class="help-popup-row is-head">
              <div v-for="column in helpPopupColumns" :key="column.key" class="help-popup-cell" :class="column.className">
                {{ column.label }}
              </div>
            </div>
            <div v-for="(row, rowIndex) in helpPopupRows" :key="rowIndex" class="help-popup-row">
              <div v-for="column in helpPopupColumns" :key="column.key" class="help-popup-cell" :class="column.className">
                {{ row[column.key] }}
              </div>
            </div>
          </div>
        </el-popover>
      </div>
      <div class="toolbar-right">
        <el-input v-model="stockKeyword" placeholder="请输入或扫描血袋号" clearable @keyup.enter="handleScanImport">
          <template #suffix>
            <el-icon><Search /></el-icon>
          </template>
        </el-input>
        <el-button size="small" type="primary" @click="handleOpenStockDialog">库存</el-button>
      </div>
    </div>

    <div class="table-wrapper">
      <ShowTable
        ref="bloodBagTableRef"
        :data="bloodBagRows"
        :columns="bloodBagColumns"
        :pagination-is-show="false"
        :is-show-selection="true"
        :selection-width="40"
        :index-type="true"
        :index-fixed="true"
        row-key="id"
        :reserve-selection="true"
        :is-loading="false"
        @handle-selection-change="handleBloodBagSelectionChange"
      >
        <template #auditStatusName="{ row }">
          <span class="table-status-tag" :class="getStatusTagClass(row.auditStatusName)">{{ row.auditStatusName }}</span>
        </template>
        <template #outStatusName="{ row }">
          <div class="table-status-group">
            <span v-for="item in getOutboundStatusList(row.outStatusName)" :key="item" class="table-status-tag" :class="getStatusTagClass(item)">
              {{ item }}
            </span>
          </div>
        </template>
        <template #bloodVolume="{ row }">
          {{ row.bloodVolume }}{{ row.bloodUnitName }}
        </template>
        <template #crossMethod="{ row }">
          <el-select v-if="isBagEditing && row.auditStatus != 1" v-model="row.crossMethod" size="small" placeholder="请选择" multiple collapse-tags>
            <el-option v-for="item in crossMethodOptions" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
          <span v-else>{{ row.crossMethodName }}</span>
        </template>
        <template #majorSideResult="{ row }">
          <el-select v-if="isBagEditing && row.auditStatus != 1" v-model="row.majorSideResult" size="small" placeholder="请选择">
            <el-option v-for="item in resultOptions" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
          <span v-else>{{ getResultName(row.majorSideResult) }}</span>
        </template>
        <template #minorSideResult="{ row }">
          <el-select v-if="isBagEditing && row.auditStatus != 1" v-model="row.minorSideResult" size="small" placeholder="请选择">
            <el-option v-for="item in resultOptions" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
          <span v-else>{{ getResultName(row.minorSideResult) }}</span>
        </template>
        <template #crossResult="{ row }">
          <el-select v-if="isBagEditing && row.auditStatus != 1" v-model="row.crossResult" size="small" placeholder="请选择">
            <el-option v-for="item in resultOptions" :key="item.value" :label="item.name" :value="item.value" />
          </el-select>
          <span v-else>{{ row.crossResultName }}</span>
        </template>
        <template #remark="{ row }">
          <el-input v-if="isBagEditing && row.auditStatus != 1" v-model="row.remark" size="small" placeholder="" maxlength="500" show-word-limit />
          <span v-else>{{ row.remark }}</span>
        </template>
      </ShowTable>
    </div>

    <el-dialog v-model="issueDialogVisible" title="发血" width="720px" append-to-body destroy-on-close>
      <CustomForm
        ref="issueFormRef"
        class="issue-form"
        :form-data="issueForm"
        :form-config="issueFormConfig"
        :form-rules="issueFormRules"
        label-position="top"
        :gutter="18"
      >
        <template #issueTime>
          <div class="grid grid-cols-2 gap-2 w-full">
            <el-date-picker v-model="issueForm.issueDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD" placeholder="请选择日期" clearable style="width: 100%" />
            <el-time-picker v-model="issueForm.issueTime" value-format="HH:mm:ss" format="HH:mm:ss" placeholder="请选择时间" clearable style="width: 100%" />
          </div>
        </template>
        <template #receiveTime>
          <div class="grid grid-cols-2 gap-2 w-full">
            <el-date-picker v-model="issueForm.receiveDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD" placeholder="请选择日期" clearable style="width: 100%" />
            <el-time-picker v-model="issueForm.receiveTime" value-format="HH:mm:ss" format="HH:mm:ss" placeholder="请选择时间" clearable style="width: 100%" />
          </div>
        </template>
      </CustomForm>

      <template #footer>
        <el-button @click="handleIssueDialogClose">取消</el-button>
        <el-button type="primary" :loading="issueSubmitting" @click="handleIssueDialogConfirm">确定</el-button>
      </template>
    </el-dialog>

    <JzpxStockDialog
      ref="stockDialogRef"
      @imported="handleStockImported"
    />
    <PdfPrintProvider :config="barcodePrintConfig" :methods="barcodePrintMethods" />
    <PdfPreviewDialog ref="pdfPreviewRef" />
  </section>
</template>

<style scoped lang="scss">
.bag-section {
  position: relative;
  display: flex;
  min-height: 0;
  flex: 1;
  flex-direction: column;
  background: #fff;
}

.section-toolbar,
.toolbar-right {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
}

.section-toolbar {
  flex-shrink: 0;
  justify-content: space-between;
  gap: 12px;
  overflow-x: auto;
  padding: 0 0 8px;
}

.toolbar-actions {
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
  flex-shrink: 0;
}

.toolbar-right {
  gap: 8px;
  margin-left: auto;
  flex-shrink: 0;
}

.toolbar-divider {
  width: 1px;
  height: 24px;
  margin: 0 4px;
  background: #d9dce3;
}

.table-wrapper {
  min-height: 0;
  flex: 1;
}

.help-popup-table {
  overflow: hidden;
  border-radius: 8px;
}

.help-popup-row {
  display: flex;
}

.help-popup-cell {
  min-width: 0;
  flex: 1;
  padding: 6px 12px;
  border-bottom: 1px solid #e7e7e7;
  color: rgba(0, 0, 0, 0.9);
  font-size: 12px;
  line-height: 20px;
}

.help-popup-row:first-child .help-popup-cell {
  font-weight: 600;
}

.help-popup-cell.is-type {
  flex: 0 0 64px;
}

.help-popup-cell.is-short {
  flex: 0 0 113px;
}

.help-popup-row .help-popup-cell:last-child.is-short {
  flex-basis: 120px;
}

.table-status-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.table-status-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 2px 8px;
  border: 1px solid #c6f3d7;
  border-radius: 999px;
  background: #e3f9e9;
  color: #2ba471;
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
}

.table-status-tag.is-warning {
  border-color: #ffd9c2;
  background: #fff1e9;
  color: #e37318;
}

.table-status-tag.is-danger {
  border-color: #ffd8d2;
  background: #fff0ed;
  color: #d54941;
}

.danger-button {
  color: #d54941;
  border-color: #d54941;
  background: #fff;
}

.more-button {
  color: #d54941;
  border-color: #d54941;
  background: #fff;
}

.plain-button {
  color: #3562ec;
  border-color: #d9e2ff;
  background: #eef4ff;
}

.toolbar-right :deep(.el-input) {
  width: 186px;
  flex-shrink: 0;
}

.toolbar-help {
  padding: 0;
  display: inline-flex;
  width: 20px;
  height: 20px;
  align-items: center;
  justify-content: center;
  border: 1px solid #3562ec;
  border-radius: 50%;
  background: #fff;
  color: #3562ec;
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
}

:deep(.jzpx-help-popover) {
  padding: 8px;
  border-radius: 8px;
  background: #fff;
  box-shadow: 0 0 4px rgba(0, 0, 0, 0.15);
}

.more-icon {
  margin-left: 4px;
}

:deep(.more-dropdown-menu) {
  padding: 6px 0;
}

:deep(.more-dropdown-item) {
  min-width: 128px;
  color: #f56c6c;
  font-size: 13px;
  line-height: 20px;
}

:deep(.more-dropdown-item:not(.is-disabled):hover) {
  color: #f56c6c;
  background: #fff5f5;
}

.issue-form :deep(.el-date-editor.el-input__wrapper) {
  width: 100%;
}

.section-toolbar :deep(.el-button) {
  height: 32px;
  padding: 5px 16px;
  border-radius: 4px;
  font-size: 14px;
  line-height: 22px;
  white-space: nowrap;
}

.section-toolbar :deep(.el-button--primary) {
  background: #3562ec;
  border-color: #3562ec;
}

.section-toolbar :deep(.el-button--primary.is-disabled) {
  color: rgba(255, 255, 255, 0.9);
  background: #9fb5f7;
  border-color: #9fb5f7;
}

.toolbar-right :deep(.el-input__wrapper) {
  min-height: 32px;
  border-radius: 4px;
  box-shadow: 0 0 0 1px #e7e7e7 inset;
}

.toolbar-right :deep(.el-input__inner) {
  font-size: 14px;
}

.section-toolbar::-webkit-scrollbar {
  height: 6px;
}

.section-toolbar::-webkit-scrollbar-thumb {
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.18);
}

.bag-section :deep(.el-table) {
  color: #303133;
  font-size: 14px;
}

.bag-section :deep(.el-table th.el-table__cell) {
  height: 40px;
  padding: 0 12px;
  background: #f5f5f5;
  color: #303133;
  font-weight: 500;
  text-align: left;
}

.bag-section :deep(.el-table td.el-table__cell) {
  height: 40px;
  padding: 0 8px;
}

.bag-section :deep(.el-table--border::before),
.bag-section :deep(.el-table__inner-wrapper::before) {
  background: #e7e7e7;
}

.bag-section :deep(.el-table td.el-table__cell),
.bag-section :deep(.el-table th.el-table__cell.is-leaf) {
  border-right: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
}

.bag-section :deep(.el-input__inner),
.bag-section :deep(.el-select__selected-item) {
  font-size: 14px;
}
</style>
