<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-[#f5f7fa]" v-if="VITE_SHOW_SAMPLE">
    <!-- 顶部：选择小组 -->
    <HeaderTab v-model:selected-group="selectedGroup" @change="handleGroupChange" />

    <!-- 按钮群 -->
    <div class="px-[12px] py-[8px]">
      <ButtonsComp :btn-config="btnConfig">
        <template #right>
          <el-checkbox class="mr-[8px]" v-model="showSampleInfo">显示样本信息</el-checkbox>
          <el-checkbox class="mr-[8px]" v-model="showGraphInfo">显示图形信息</el-checkbox>
        </template>
      </ButtonsComp>
    </div>

    <!-- 主内容区：左右分割 -->
    <div class="flex-1 overflow-hidden">
      <el-splitter style="height: 100%">
        <el-splitter-panel size="50%">
          <LeftComp ref="leftCompRef" :show-sample-info="showSampleInfo" @row-click="leftHandleSampleRowClick"
            @selection-change="leftHandleSelectionChange" @contextmenu-action="handleContextMenuAction" />
        </el-splitter-panel>
        <el-splitter-panel>
          <RightCopm :group-type="selectedGroup" :sample-data="leftClickSampleData" :show-graph-info="showGraphInfo" />
        </el-splitter-panel>
      </el-splitter>
    </div>
    <!-- 动态弹框组件 -->
    <component :is="dialogComponents[currentDialogName]" ref="dialogRef" @refresh="handleDialogRefresh" />

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />

    <!-- 预览打印 -->
    <PdfViewerDialog ref="pdfViewerDialogRef" />
  </div>
</template>

<script setup>
import { ref, reactive, computed, defineAsyncComponent, nextTick, shallowRef, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { getPrintConfigApi } from "@/api/server/print"
import { usePdfPrint } from "@/hooks/usePdfPrint";
import HeaderTab from "./components/HeaderTabs/HeaderTab.vue";
import ButtonsComp from "./components/ButtonsComp/ButtonsComp.vue";
import LeftComp from "./components/LeftComp/LeftComp.vue";
import RightCopm from "./components/RightComp/RightCopm.vue";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import PdfViewerDialog from "@/components/PdfViewerDialog/index.vue";

// VITE_HIDE_SAMPLE 全局变量 是否隐藏样本处理
const VITE_SHOW_SAMPLE = import.meta.env.VITE_SHOW_SAMPLE == "true";

// 当前选中的小组（使用value而不是label）
const selectedGroup = ref("1");

// 显示样本信息（默认勾选）
const showSampleInfo = ref(true);

// 显示图形信息
const showGraphInfo = ref(false);

const leftClickSampleData = ref(null); // 选中的样本数据
const leftSelectedSamples = ref([]); // 左边表格选中的样本
const leftCompRef = ref(); // LeftComp 组件引用
const dialogRef = ref(); // 弹框组件引用
const pdfViewerDialogRef = ref(); // PDF预览弹框组件引用
const dialogKey = ref(0); // 弹框唯一标识，用于强制重新挂载

// 动态弹框配置
const dialogComponents = {
  // 批量操作弹框
  plxz: defineAsyncComponent(() => import("./components/leftDialog/Dialog_plcl_plxz.vue")),
  plcs: defineAsyncComponent(() => import("./components/leftDialog/Dialog_plcl_plcs.vue")),
  plsh: defineAsyncComponent(() => import("./components/leftDialog/Dialog_plcl_plsh.vue")),
  // 单行操作弹框
  cgzhzk: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_cgzhzk.vue")),
  xsybjg: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_xsybjg.vue")),
  hbjyd: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_hbjyd.vue")),
  ybjs: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_ybjs.vue")),
  czjl: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_czjl.vue")),
  // 设置类弹框
  shsz: defineAsyncComponent(() => import("./components/leftDialog/Dialog_sz_shsz.vue")),
  znshsz: defineAsyncComponent(() => import("./components/leftDialog/Dialog_sz_znshsz.vue"))
  // bdtmmb: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_bdtmmb.vue"))
};

// 当前显示的弹框（使用 shallowRef 避免组件对象被深度响应式化）
const currentDialogName = ref("1");
const currentDialogData = ref(null);

// 按钮配置
const btnConfig = computed(() => {
  return [
    {
      label: "刷新",
      type: "primary",
      onClick: () => handleAction("刷新")
    },
    {
      label: "新增",
      type: "primary",
      onClick: () => handleAction("新增")
    },
    {
      label: "保存",
      type: "primary",
      onClick: () => handleAction("保存")
    },
    {
      label: "检验确认",
      type: "primary",
      onClick: () => handleAction("检验确认")
    },
    {
      label: "初审",
      type: "primary",
      onClick: () => handleAction("初审")
    },
    {
      label: "审核",
      type: "primary",
      onClick: () => handleAction("审核")
    },
    {
      label: "取消确认",
      type: "danger",
      plain: true,
      onClick: () => handleAction("取消确认")
    },
    {
      label: "取消审核",
      type: "danger",
      plain: true,
      onClick: () => handleAction("取消审核")
    },
    {
      label: "打印预览",
      plain: true,
      onClick: () => handleAction("打印预览")
    },
    {
      label: "样本处理",
      type: "primary",
      isDropdown: true,
      dropdownProps: { placement: "bottom-start", trigger: "click" },
      buttonProps: { text: false },
      items: [
        { label: "常规转质控", disabled: false, onClick: () => handleAction("常规转质控") },
        { label: "稀释样本结果", disabled: false, onClick: () => handleAction("稀释样本结果") },
        { label: "合并检验单", disabled: false, onClick: () => handleAction("合并检验单") },
        { label: "样本拒收", disabled: false, onClick: () => handleAction("样本拒收") },
        { label: "样本撤销核收", disabled: false, onClick: () => handleAction("样本撤销核收") },
        { label: "删除", disabled: false, onClick: () => handleAction("删除") },
        { label: "删除检验单恢复", disabled: false, onClick: () => handleAction("删除检验单恢复") },
        { label: "补打条码", disabled: false, onClick: () => handleAction("补打条码") },
        { label: "操作记录", disabled: false, onClick: () => handleAction("操作记录") }
      ]
    },
    {
      label: "批量处理",
      type: "primary",
      isDropdown: true,
      dropdownProps: { placement: "bottom-start", trigger: "click" },
      buttonProps: { text: false },
      items: [
        { label: "批量新增申请单", disabled: false, onClick: () => handleAction("批量新增申请单") },
        { label: "批量初审", disabled: false, onClick: () => handleAction("批量初审") },
        { label: "批量审核", disabled: false, onClick: () => handleAction("批量审核") }
      ]
    },
    {
      label: "设置",
      type: "primary",
      isDropdown: true,
      dropdownProps: { placement: "bottom-start", trigger: "click" },
      buttonProps: { text: false },
      items: [
        { label: "审核设置", disabled: false, onClick: () => handleAction("审核设置") },
        { label: "智能审核设置", disabled: false, onClick: () => handleAction("智能审核设置") }
        // { label: "补打条码模板设计", disabled: false, onClick: () => handleAction("补打条码模板设计") }
      ]
    }
  ];
});

// 使用通用的 PDF 打印 Hook
const {
  pdfViewerRef: printViewerRef,
  pdfPrintConfig,
  printPdf,
  handlePdfReady,
  handlePdfError
} = usePdfPrint();

// 保存当前打印的条码
const currentBarcodes = ref('');

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: () => handlePdfReady(currentBarcodes.value),
  onError: handlePdfError
};

// 小组切换
const handleGroupChange = (group) => {
  console.log("切换小组:", group);
  leftClickSampleData.value = null; // 切换小组时清空选中样本
  leftSelectedSamples.value = [];
};

// 左边 样本行点击
const leftHandleSampleRowClick = (row) => {
  leftClickSampleData.value = row;
  console.log("选中样本:", row);
};

// 左边表格 多选
const leftHandleSelectionChange = (rows) => {
  leftSelectedSamples.value = rows;
  console.log("勾选的样本:", rows);
};

// 右键菜单操作处理
const handleContextMenuAction = ({ action, row }) => {
  // 先设置当前选中的样本
  leftClickSampleData.value = row;

  // 根据 action 调用对应的处理函数
  const actionMap = {
    refresh: handleRefresh,
    initialReview: handleInitialReview,
    audit: handleAudit,
    printReport: handlePrintPreview,
    viewApplication: () => ElMessage.info("查看申请单功能开发中..."),
    cancelAudit: handleCancelAudit,
    convertToQC: handleConvertToQC,
    reprintBarcode: handleReprintBarcode,
    revokeReceipt: handleRevokeReceipt
  };

  const handler = actionMap[action];
  if (handler) {
    handler();
  } else {
    ElMessage.info(`执行操作: ${action}`);
  }
};

// ==================== 工具方法 ====================

/**
 * 打开弹框
 * @param {string} dialogKeyName - 弹框组件 key
 * @param {any} data - 传递给弹框的数据
 */
const openDialog = async (dialogKeyName, data) => {
  currentDialogName.value = dialogKeyName;
  currentDialogData.value = data;
  setTimeout(() => {
    dialogRef.value?.open(data);
  }, 100);
};

/**
 * 弹框刷新回调
 */
const handleDialogRefresh = () => {
  // 刷新左侧列表
  if (leftCompRef.value?.refreshList) {
    leftCompRef.value.refreshList();
  }
};

// ==================== 按钮操作方法 ====================

/**
 * 刷新列表
 */
const handleRefresh = () => {
  if (leftCompRef.value?.refreshList) {
    leftCompRef.value.refreshList();
    ElMessage.success("刷新成功");
  }
};

/**
 * 新增样本
 */
const handleNew = () => {
  // 1. 确保勾选显示样本信息
  showSampleInfo.value = true;

  // 2. 清空选中的样本数据
  leftClickSampleData.value = null;

  // 3. 调用 LeftComp 的 clearBaseForm 方法清空表单
  if (leftCompRef.value?.clearBaseForm) {
    leftCompRef.value.clearBaseForm();
  }

  ElMessage.success("已清空表单，请填写新样本信息");
};

/**
 * 保存表单
 */
const handleSave = async () => {
  try {
    // TODO: 调用保存接口
    ElMessage.success("保存成功");
    handleDialogRefresh();
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error(error?.message || "保存失败");
  }
};

/**
 * 检验确认
 */
const handleConfirm = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    // TODO: 调用检验确认接口
    console.log("检验确认:", leftClickSampleData.value);
    ElMessage.success("检验确认成功");
    handleDialogRefresh();
  } catch (error) {
    console.error("检验确认失败:", error);
    ElMessage.error(error?.message || "检验确认失败");
  }
};

/**
 * 初审
 */
const handleInitialReview = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    // TODO: 调用初审接口
    console.log("初审:", leftClickSampleData.value);
    ElMessage.success("初审成功");
    handleDialogRefresh();
  } catch (error) {
    console.error("初审失败:", error);
    ElMessage.error(error?.message || "初审失败");
  }
};

/**
 * 审核
 */
const handleAudit = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    // TODO: 调用审核接口
    console.log("审核:", leftClickSampleData.value);
    ElMessage.success("审核成功");
    handleDialogRefresh();
  } catch (error) {
    console.error("审核失败:", error);
    ElMessage.error(error?.message || "审核失败");
  }
};

/**
 * 取消确认
 */
const handleCancelConfirm = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    await ElMessageBox.confirm("确定要取消确认吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    // TODO: 调用取消确认接口
    console.log("取消确认:", leftClickSampleData.value);
    ElMessage.success("取消确认成功");
    handleDialogRefresh();
  } catch (error) {
    if (error !== "cancel") {
      console.error("取消确认失败:", error);
      ElMessage.error(error?.message || "取消确认失败");
    }
  }
};

/**
 * 取消审核
 */
const handleCancelAudit = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    await ElMessageBox.confirm("确定要取消审核吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    // TODO: 调用取消审核接口
    console.log("取消审核:", leftClickSampleData.value);
    ElMessage.success("取消审核成功");
    handleDialogRefresh();
  } catch (error) {
    if (error !== "cancel") {
      console.error("取消审核失败:", error);
      ElMessage.error(error?.message || "取消审核失败");
    }
  }
};

/**
 * 样本撤销核收
 */
const handleRevokeReceipt = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    await ElMessageBox.confirm("确定要撤销核收吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    // TODO: 调用撤销核收接口
    console.log("撤销核收:", leftClickSampleData.value);
    ElMessage.success("撤销核收成功");
    handleDialogRefresh();
  } catch (error) {
    if (error !== "cancel") {
      console.error("撤销核收失败:", error);
      ElMessage.error(error?.message || "撤销核收失败");
    }
  }
};

/**
 * 删除
 */
const handleDelete = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    await ElMessageBox.confirm("确定要删除吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    // TODO: 调用删除接口
    console.log("删除:", leftClickSampleData.value);
    ElMessage.success("删除成功");
    handleDialogRefresh();
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除失败:", error);
      ElMessage.error(error?.message || "删除失败");
    }
  }
};

/**
 * 删除检验单恢复
 */
const handleRecoverDelete = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    // TODO: 调用恢复接口
    console.log("删除检验单恢复:", leftClickSampleData.value);
    ElMessage.success("恢复成功");
    handleDialogRefresh();
  } catch (error) {
    console.error("恢复失败:", error);
    ElMessage.error(error?.message || "恢复失败");
  }
};

/**
 * 批量新增申请单
 */
const handleBatchAdd = () => {
  openDialog("plxz", leftSelectedSamples.value);
};

/**
 * 批量初审
 */
const handleBatchInitialReview = () => {
  if (leftSelectedSamples.value.length === 0) {
    ElMessage.warning("请先勾选样本");
    return;
  }
  openDialog("plcs", leftSelectedSamples.value);
};

/**
 * 批量审核
 */
const handleBatchAudit = () => {
  if (leftSelectedSamples.value.length === 0) {
    ElMessage.warning("请先勾选样本");
    return;
  }
  openDialog("plsh", leftSelectedSamples.value);
};

/**
 * 常规转质控
 */
const handleConvertToQC = () => {
  openDialog("cgzhzk", leftClickSampleData.value);
};

/**
 * 稀释样本结果
 */
const handleDilution = () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }
  openDialog("xsybjg", leftClickSampleData.value);
};

/**
 * 合并检验单
 */
const handleMerge = () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }
  openDialog("hbjyd", leftClickSampleData.value);
};

/**
 * 样本拒收
 */
const handleReject = () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }
  openDialog("ybjs", leftClickSampleData.value);
};

/**
 * 操作记录
 */
const handleOperationLog = () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }
  openDialog("czjl", leftClickSampleData.value);
};

/**
 * 通用打印处理方法
 * @param {String} serviceType - 打印服务类型 ('lis-report' 或 'lis-barcode')
 * @param {Boolean} showPreview - 是否显示预览弹窗
 */
const handlePrint = async (serviceType, showPreview = false) => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  const barcodes = leftClickSampleData.value.map((e) => e.barCode)
  const barCodesStr = barcodes.join(',')

  try {
    // 获取打印配置参数
    const res = await getPrintConfigApi();

    const baseConfig = {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode,
      templateId: res.templateId,
      serviceType
    };

    if (showPreview) {
      // 打印预览：显示弹窗
      Object.assign(pdfPrintConfig, {
        ...baseConfig,
        show: false // 不显示 PdfPrintProvider，使用 PdfViewerDialog
      });

      pdfViewerDialogRef.value?.openDialog({
        ...baseConfig,
        mode: 'preview',
        queryParams: { barcode: barCodesStr },
        barCodes: barCodesStr,
        onPrint: async (dialogPdfViewerRef, serviceType, barCodes) => {
          printViewerRef.value = dialogPdfViewerRef
          pdfPrintConfig.serviceType = serviceType
          await handlePdfReady(barCodes)
        }
      }, '打印预览');
    } else {
      // 直接打印：使用 PdfPrintProvider
      currentBarcodes.value = barcodes;
      printPdf({
        ...baseConfig,
        queryParams: { barcode: barCodesStr }
      });
    }
  } catch (error) {
    console.error('打印操作失败:', error);
    ElMessage.error('打印操作失败: ' + (error?.message || '未知错误'));
  }
};

/**
 * 打印预览
 */
const handlePrintPreview = () => handlePrint('lis-report', true);

/**
 * 补打条码
 */
const handleReprintBarcode = () => handlePrint('lis-barcode', false);

/**
 * 审核设置
 */
const handleAuditSettings = () => {
  openDialog("shsz", selectedGroup.value);
};

/**
 * 智能审核设置
 */
const handleIntelligentAuditSettings = () => {
  openDialog("znshsz");
};

/**
 * 补打条码模板设计
 */
const handleBarcodeTemplateDesign = () => {
  openDialog("bdtmmb");
};

// 按钮操作分发
const handleAction = (action) => {
  const actionMap = {
    刷新: handleRefresh,
    新增: handleNew,
    保存: handleSave,
    检验确认: handleConfirm,
    初审: handleInitialReview,
    审核: handleAudit,
    取消确认: handleCancelConfirm,
    取消审核: handleCancelAudit,
    打印预览: handlePrintPreview,
    常规转质控: handleConvertToQC,
    稀释样本结果: handleDilution,
    合并检验单: handleMerge,
    样本拒收: handleReject,
    样本撤销核收: handleRevokeReceipt,
    删除: handleDelete,
    删除检验单恢复: handleRecoverDelete,
    补打条码: handleReprintBarcode,
    操作记录: handleOperationLog,
    批量新增申请单: handleBatchAdd,
    批量初审: handleBatchInitialReview,
    批量审核: handleBatchAudit,
    审核设置: handleAuditSettings,
    智能审核设置: handleIntelligentAuditSettings,
    补打条码模板设计: handleBarcodeTemplateDesign
  };

  const handler = actionMap[action];
  if (handler) {
    handler();
  } else {
    ElMessage.info(`执行操作: ${action}`);
  }
};

onMounted(() => {
  console.log("VITE_SHOW_SAMPLE", import.meta.env.VITE_SHOW_SAMPLE);
});
</script>

<style scoped lang="scss">
/* 样式已使用原子类 */
</style>
