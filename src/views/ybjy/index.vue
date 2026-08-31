<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-[#f5f7fa]">
    <!-- 顶部：选择小组 -->
    <HeaderTab v-model:selected-group="selectedGroup" @change="handleGroupChange" />
    <!-- 按钮群 -->
    <div class="px-[12px] btnDiv">
      <ButtonsComp :btn-config="btnConfig" styleType="img">
        <template #right>
          <el-checkbox class="mr-[8px]" v-model="showSampleInfo">显示样本信息</el-checkbox>
        </template>
      </ButtonsComp>
    </div>

    <!-- 主内容区：左右分割 -->
    <div class="flex-1 overflow-hidden">
      <el-splitter style="height: 100%">
        <!-- 左侧样本区默认略收窄，让样本信息栏整体更靠左，并为右侧结果区释放空间 -->
        <!--<el-splitter-panel size="753px">-->
        <el-splitter-panel :size="splitterSize">
          <LeftComp
            ref="leftCompRef"
            :group-id="selectedGroup.groupId"
            :group-type="selectedGroup.groupType"
            :delivery-flag="selectedGroup.deliveryFlag"
            :show-sample-info="showSampleInfo"
            :left-info-width="leftInfoWidth"
            :hide-confirm-btn="hideConfirmBtn"
            :business-permission="businessPermission"
            :is-add-status="isAddStatus"
            :is-edit-bar-code="isEditBarCode"
            :is-edit-audit-time="isEditAuditTime"
            :defaultDateRange="defaultDateRange"
            @row-click="leftHandleSampleRowClick"
            @selection-change="leftHandleSelectionChange"
            @filter-change="handleLeftFilterChange"
            @contextmenu-action="handleContextMenuAction"
          />
        </el-splitter-panel>
        <el-splitter-panel>
          <!--新增-->
          <AddRightComp v-if="isAddStatus" ref="rightCompRef" :key="`add-${selectedGroup.groupId}-${selectedGroup.groupType}`" :group-type="selectedGroup.groupType" :group-id="selectedGroup.groupId" :sample-data-getter="leftCompRef?.getBaseFormData" />
          <!--编辑时-->
          <RightCopm v-else ref="rightCompRef" :group-type="selectedGroup.groupType" :group-id="selectedGroup.groupId" :sample-data="leftClickSampleData" :show-graph-info="showGraphInfo" :wjzclBeforeConfirm="wjzclBeforeConfirm" />
        </el-splitter-panel>
      </el-splitter>
    </div>
    <!-- 动态弹框组件 -->
    <component
      :is="currentDialogName"
      :key="dialogKey"
      :group-id="selectedGroup.groupId"
      :group-type="selectedGroup.groupType"
      :audit-type="currentAuditType"
      :make-sure-or-audit-obj="makeSureOrAuditObj"
      ref="dialogRef"
      @refresh="handleDialogRefresh"
      @success="handleAuditDialogSuccess"
      @openCriticalDialog="handleOpenCriticalDialog"
    />

    <!-- 条码打印 -->
    <PdfPrintProvider :config="pdfPrintConfig" :methods="pdfPrintMethods" />

    <!-- 模板打印弹窗 -->
    <DialogTemplatePrint ref="templatePrintRef" />

    <!-- 图片打印组件 -->
    <ImagePrint ref="imagePrintRef" @pdf-print-success="handlePreviewReportPrintSuccess" />

    <!-- 专家审核规则提醒弹框 -->
    <Dialog_zjsh_ljz ref="zjshLjzDialogRef" />
    <Dialog_zjsh_wsw ref="zjshWswDialogRef" />

    <!-- 危急值处理弹框 -->
    <Dialog_ybjg_wjzcl ref="wjzclDialogRef" @close="handleCriticalDialogClose" />
  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent, onMounted, onUnmounted, watch, nextTick, shallowRef, h } from "vue";
import { ElMessage, ElMessageBox, ElLoading } from "element-plus";
import { debounce } from "lodash";
import { usePdfPrint } from "@/hooks/usePdfPrint";
import { useTemplatePrint } from "@/hooks/useTemplatePrint";
import { canAccessGeneratedReport, getReportPreviewDecision, hasCanGenerateReportFlag, validateReportPrintRows } from "./utils/reportGeneration.js";
import { pushReportToHisAfterAudit } from "./utils/auditReportPush.js";
import { resolvePrintableReportUrl, resolvePrintPreviewReportUrl } from "./utils/printPreviewReport.js";
import { createRegenerationSampleSearchParams, regenerateReports } from "./utils/regenerateReportFlow.js";
import WebSocketClient from "@/utils/ws.js";
import HeaderTab from "./components/HeaderTabs/HeaderTab.vue";
import ButtonsComp from "./components/ButtonsComp/ButtonsComp.vue";
import LeftComp from "./components/LeftComp/LeftComp.vue";
import RightCopm from "./components/RightComp/RightCopm.vue";
import AddRightComp from "./components/RightComp/AddRightComp.vue";
import PdfPrintProvider from "@/components/PdfPrintProvider/index.vue";
import DialogTemplatePrint from "@/components/templatePrint/index.vue";
import ImagePrint from "@/components/ImagePrint/index.vue";
import Dialog_zjsh_ljz from "./components/leftDialog/Dialog_zjsh_ljz.vue";
import Dialog_zjsh_wsw from "./components/leftDialog/Dialog_zjsh_wsw.vue";
import Dialog_ybjg_wjzcl from "./components/RightComp/components/ljz/Dialog_ybjg_wjzcl.vue";
import {
  ybjy_left_addSample, //点击新增 新增样本
  ybjy_left_updateSample, //点击保存 更新样本
  ybjy_left_confirmSample, //点击检验确认 检验确认
  ybjy_left_cancelConfirm, //点击取消确认 取消确认
  ybjy_left_secondCheck, //点击复审 复审
  ybjy_left_cancelCheck, //取消审核 取消审核
  ybjy_left_cancelSample, //点击样本撤销核收 样本撤销核收
  ybjy_left_invalidSample, //点击删除 删除
  ybjy_left_cancelInvalidSample, //点击删除检验单恢复 删除检验单恢复
  ybjy_left_checkPassword, // 检验审核是否需要打开弹框
  ybjy_left_firstCheck,
  ybjy_left_auditProfessorRule, //审核专家审核规则
  ybjy_left_auditProfessorRule_wsw, //审核专家审核规则_微生物
  ybjy_left_checkWjzStatus, //校验是否有危急值
  ybjy_left_ybxxTableList, // 样本列表表格接口
  ybjy_left_transferQc // 常规转质控
} from "@/api/server/ybjy/ybjy_left_yb.js";
import {
  getGroupSystemCodesApi //获取参数
} from "@/api/server/ybjy/ybjy_right_ljz";
import { generateLandscapePrint, getLabReportSimpleList, getPrintConfigApi, recordReportPrint, regenerateReport, reportPassInHIS } from "@/api/server/print";
import {
  getBusinessPermissionByCode //通过编码查询参数----用于业务控制按钮权限
} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
//图片刷新
import shuaxinImg from "@/assets/image/ybcl_view/topIcons/刷新.svg";
//图片新增
import xinzengImg from "@/assets/image/ybcl_view/topIcons/新增.svg";
//图片保存
import baochunImg from "@/assets/image/ybcl_view/topIcons/保存.svg";
//图片检验确认
import jianyanquerenImg from "@/assets/image/ybcl_view/topIcons/检验确认.svg";
//图片初审
import chushenImg from "@/assets/image/ybcl_view/topIcons/初审.svg";
//图片审核
import shenheImg from "@/assets/image/ybcl_view/topIcons/审核.svg";
//图片取消确认
import qxcquerenImg from "@/assets/image/ybcl_view/topIcons/取消确认.svg";
//图片取消审核
import qxcshenheImg from "@/assets/image/ybcl_view/topIcons/取消确认.svg";
//图片预览
import yulanImg from "@/assets/image/ybcl_view/topIcons/预览.svg";
//图片打印
import yuanyinImg from "@/assets/image/ybcl_view/topIcons/预览打印.svg";
//图片样本处理
import ybclImg from "@/assets/image/ybcl_view/topIcons/样本处理.svg";
//图片批量处理
import plclImg from "@/assets/image/ybcl_view/topIcons/批量处理.svg";
//图片设置
import szImg from "@/assets/image/ybcl_view/topIcons/设置.svg";
//图片TAT监控
import tatMonitorImg from "@/assets/image/ybjy_view/tat_monitor.svg";

import { ybjy_left_checkSettingQuery } from "@/api/server/ybjy/ybjy_left_yb.js";

// 当前选中的小组（包含 groupId 和 groupType）
const selectedGroup = ref({ groupId: "", groupType: "", groupName: "", graphicType: "", deliveryFlag: 0 });

// 外送组样本保留原状态，但报告相关操作按已审核权限处理
const hasAuditedPermission = computed(() => {
  return selectedGroup.value.deliveryFlag == 1;
});

// 小组系统参数字典（不自动加载，在 watch 中根据 groupId 手动加载）
import { useDicts, useFixedDicts, useGroupSystemCodesDicts } from "@/hooks/useDicts";
const { groupDicts, getGroupDictList } = useGroupSystemCodesDicts(
  [
    "cgjy_012", //常规检验 危急值处理在检验确认前还是审核前
    "wswjy_012" //微生物检验危急值处理在检验确认前还是审核前
  ],
  "", // 初始为空，在 watch 中动态加载
  false // 禁用自动加载
);

// 显示样本信息（默认勾选）
const showSampleInfo = ref(true);

// 屏幕宽度，用于控制左侧样本信息栏尺寸
const screenWidth = ref(window.innerWidth);

// 左侧样本信息栏宽度，1680 分界，保证父子组件共用同一来源
const leftInfoWidth = computed(() => {
  return screenWidth.value > 1680 ? "272px" : "232px";
});

// 左侧固定区域宽度，保持外层总宽度 = 固定区域 + 样本信息栏宽度
// const leftFixedWidth = ref(481 + 15);
const leftFixedWidth = ref(496);

// 左侧面板尺寸，和左侧样本信息栏宽度联动
const splitterSize = computed(() => {
  // return `${leftFixedWidth.value + (showSampleInfo.value ? Number.parseInt(leftInfoWidth.value) : 0)}px`;
  return `${(showSampleInfo.value ? 496 : 596) + (showSampleInfo.value ? Number.parseInt(leftInfoWidth.value) : 0)}px`;
});

// 显示图形信息
const showGraphInfo = ref(true);

const leftClickSampleData = ref(null); // 选中的样本数据
const leftSelectedSamples = ref([]); // 左边表格选中的样本
const isConvertingToQC = ref(false); // 常规转质控提交中
const leftCompRef = ref(); // LeftComp 组件引用
const rightCompRef = ref(); // RightComp 组件引用（用于WebSocket推送）
const dialogRef = ref(); // 弹框组件引用
const dialogKey = ref(0); // 弹框唯一标识，用于强制重新挂载
const currentAuditType = ref(""); // 当前审核类型（firstCheck/audit）
const isAddStatus = ref(false); // 是否为新增状态

// WebSocket 实例
let ws = null;

// 使用模板打印 Hook
const { templatePrintRef, openTemplatePrint } = useTemplatePrint();

// 图片打印组件引用
const imagePrintRef = ref(null);

// 动态弹框配置
const dialogComponents = shallowRef({
  // 批量操作弹框
  plxz: defineAsyncComponent(() => import("./components/leftDialog/Dialog_plcl_plxz.vue")),
  plcs: defineAsyncComponent(() => import("./components/leftDialog/Dialog_plcl_plcs.vue")),
  plsh: defineAsyncComponent(() => import("./components/leftDialog/Dialog_plcl_plcs.vue")), // 复用批量初审组件
  plwswjg: defineAsyncComponent(() => import("./components/leftDialog/Dialog_plcl_wswjg/index.vue")),
  // 单行操作弹框
  cgzhzk: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_cgzhzk.vue")),
  xsybjg: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_xsybjg.vue")),
  plfz: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_plfz.vue")),
  hbjyd: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_hbjyd.vue")),
  ybjs: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_ybjs.vue")),
  czjl: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_czjl.vue")),
  // 审核类弹框
  audit: defineAsyncComponent(() => import("./components/leftDialog/Dialog_audit.vue")),
  cancelAudit: defineAsyncComponent(() => import("./components/leftDialog/Dialog_cancel_audit.vue")),
  // 设置类弹框
  shsz: defineAsyncComponent(() => import("./components/leftDialog/Dialog_sz_shsz.vue")),
  znshsz: defineAsyncComponent(() => import("./components/leftDialog/Dialog_sz_znshsz.vue")),
  wswshtxsz: defineAsyncComponent(() => import("./components/leftDialog/Dialog_sz_wswshtxsz.vue")),
  tatMonitor: defineAsyncComponent(() => import("./components/leftDialog/Dialog_tat_monitor.vue"))
  // bdtmmb: defineAsyncComponent(() => import("./components/leftDialog/Dialog_ybcl_bdtmmb.vue"))
});

// 当前显示的弹框（使用 shallowRef 避免组件对象被深度响应式化）
const currentDialogName = shallowRef(null);
const currentDialogData = ref(null);
const currentDialogKeyName = ref("");
const tatMonitorCount = ref(0);
const isRegeneratingReport = shallowRef(false);

// 按钮配置
const btnConfig = computed(() => {
  let btnList = [
    {
      label: "刷新",
      type: "primary",
      url: shuaxinImg,
      onClick: () => handleAction("刷新")
    },
    {
      label: "新增",
      type: "primary",
      url: xinzengImg,
      isHidden: hasAuditedPermission.value,
      onClick: () => handleAction("新增")
    },
    {
      label: "保存",
      type: "primary",
      url: baochunImg,
      isHidden: hasAuditedPermission.value,
      onClick: () => handleAction("保存")
    },
    {
      label: "检验确认",
      type: "primary",
      url: jianyanquerenImg,
      isHidden: hideConfirmBtn.value || hasAuditedPermission.value,
      onClick: () => handleAction("检验确认")
    },
    {
      label: "初审",
      type: "primary",
      url: chushenImg,
      isHidden: businessPermission.value == "0" || hasAuditedPermission.value,
      onClick: () => handleAction("初审")
    },
    {
      label: "审核",
      type: "primary",
      url: shenheImg,
      isHidden: hasAuditedPermission.value,
      onClick: () => handleAction("审核")
    },
    {
      label: "TAT监控",
      type: "primary",
      plain: true,
      url: tatMonitorImg,
      badgeCount: tatMonitorCount.value,
      onClick: () => handleAction("TAT监控")
    },
    {
      label: "取消确认",
      type: "danger",
      plain: true,
      url: qxcquerenImg,
      isHidden: hideConfirmBtn.value || hasAuditedPermission.value,
      onClick: () => handleAction("取消确认")
    },
    {
      label: "取消审核",
      type: "danger",
      plain: true,
      url: qxcshenheImg,
      isHidden: hasAuditedPermission.value,
      onClick: () => handleAction("取消审核")
    },
    {
      label: "预览",
      plain: true,
      url: yulanImg,
      onClick: () => handleAction("预览")
    },
    {
      label: "打印",
      plain: true,
      url: yuanyinImg,
      onClick: () => handleAction("打印")
    },
    {
      label: "样本处理",
      type: "primary",
      url: ybclImg,
      isHidden: false,
      loading: isConvertingToQC.value,
      isDropdown: true,
      dropdownProps: { placement: "bottom-start", trigger: "click" },
      buttonProps: { text: false },
      items: [
        { label: "常规转质控", isHidden: selectedGroup.value.groupType == "2" || hasAuditedPermission.value, disabled: isConvertingToQC.value, onClick: () => handleAction("常规转质控") },
        { label: "稀释样本结果", isHidden: selectedGroup.value.groupType == "2" || hasAuditedPermission.value, disabled: false, onClick: () => handleAction("稀释样本结果") },
        { label: "批量复制", isHidden: selectedGroup.value.groupType == "2" || hasAuditedPermission.value, disabled: false, onClick: () => handleAction("批量复制") },
        { label: "合并检验单", isHidden: selectedGroup.value.groupType == "2" || hasAuditedPermission.value, disabled: false, onClick: () => handleAction("合并检验单") },
        { label: "样本拒收", isHidden: hasAuditedPermission.value, disabled: false, onClick: () => handleAction("样本拒收") },
        { label: "样本撤销核收", isHidden: hasAuditedPermission.value, disabled: false, onClick: () => handleAction("样本撤销核收") },
        { label: "删除", isHidden: hasAuditedPermission.value, disabled: false, onClick: () => handleAction("删除") },
        { label: "删除检验单恢复", isHidden: hasAuditedPermission.value, disabled: false, onClick: () => handleAction("删除检验单恢复") },
        { label: "补打条码", disabled: false, onClick: () => handleAction("补打条码") },
        { label: "操作记录", disabled: false, onClick: () => handleAction("操作记录") },
        // { label: "危急值处理", isHidden: selectedGroup.value.groupType != "2", disabled: false, onClick: () => handleAction("危急值处理") }
        { label: "危急值处理", isHidden: hasAuditedPermission.value, disabled: false, onClick: () => handleAction("危急值处理") },
        { label: "回传HIS", disabled: isRegeneratingReport.value, onClick: () => handleAction("回传HIS") },
        { label: "重新生成报告", disabled: isRegeneratingReport.value, onClick: () => handleAction("重新生成报告") }
      ]
    },
    {
      label: "批量处理",
      type: "primary",
      url: plclImg,
      isDropdown: true,
      dropdownProps: { placement: "bottom-start", trigger: "click" },
      buttonProps: { text: false },
      items: [
        { label: "批量新增申请单", isHidden: hasAuditedPermission.value, disabled: false, onClick: () => handleAction("批量新增申请单") },
        { label: "批量微生物结果", isHidden: selectedGroup.value.groupType != "2" || hasAuditedPermission.value, disabled: false, onClick: () => handleAction("批量微生物结果") },
        { label: "批量初审", isHidden: businessPermission.value == "0" || hasAuditedPermission.value, disabled: false, onClick: () => handleAction("批量初审") },
        { label: "批量审核", isHidden: hasAuditedPermission.value, disabled: false, onClick: () => handleAction("批量审核") }
      ]
    },
    {
      label: "设置",
      type: "primary",
      url: szImg,
      isDropdown: true,
      dropdownProps: { placement: "bottom-start", trigger: "click" },
      buttonProps: { text: false },
      items: [
        { label: "审核设置", disabled: false, onClick: () => handleAction("审核设置") },
        { label: "智能审核设置", disabled: false, onClick: () => handleAction("智能审核设置") }
        // { label: "补打条码模板设计", disabled: false, onClick: () => handleAction("补打条码模板设计") }
      ].concat(selectedGroup.value?.groupType === "2" ? [{ label: "微生物审核提醒设置", disabled: false, onClick: () => handleAction("微生物审核提醒设置") }] : [])
    }
  ];
  return btnList || [];
});

// 同步屏幕宽度
const handleWindowResize = () => {
  screenWidth.value = window.innerWidth;
};

// 使用通用的 PDF 打印 Hook
const { pdfViewerRef: printViewerRef, pdfPrintConfig, printBarcodeByVisitType, handlePdfReady, handlePdfError } = usePdfPrint();

// 专家审核规则弹框引用
const zjshLjzDialogRef = ref(null); // 临检/通用弹框
const zjshWswDialogRef = ref(null); // 微生物弹框
const wjzclDialogRef = ref(null); // 危急值处理弹框
const continueAuditAfterCriticalClose = ref(false); // 隐藏检验确认时，危急值弹窗关闭后继续审核

const pdfPrintMethods = {
  setRef: (el) => (printViewerRef.value = el),
  onReady: handlePdfReady,
  onError: handlePdfError
};

// 小组切换
const handleGroupChange = (groupData) => {
  console.log(groupData, "groupData");

  leftClickSampleData.value = null; // 切换小组时清空选中样本
  leftSelectedSamples.value = [];
  isAddStatus.value = false; // 切换小组时退出新增状态

  showGraphInfo.value = groupData.graphicFlag == 1;

  // 清空表格内部保留的勾选状态，避免旧分组的选中数据带入新分组
  leftCompRef.value?.clearCurrentSelectionState?.();
  leftCompRef.value?.clearBaseForm();
};

const handleLeftFilterChange = () => {
  leftClickSampleData.value = null;
  leftSelectedSamples.value = [];
  leftCompRef.value?.clearBaseForm();
};

// 是否能编辑样本信息条码号
const isEditBarCode = ref("");
// 是否能编辑审核时间
const isEditAuditTime = ref("");
// 核收列表默认日期范围
const defaultDateRange = ref("");
//危急值处理在检验确认前还是审核前 0检验确认前 1审核前
const wjzclBeforeConfirm = ref(null);
// 检验确认按钮是否隐藏：参数值为 1 时隐藏
const hideConfirmBtn = ref(false);
const businessPermission = ref("");
const getBusinessPermission = async () => {
  let paramChushen = selectedGroup.value?.groupType === "1" ? "cgjy_023" : "wswjy_023";
  let paramEditBarCode = selectedGroup.value?.groupType === "1" ? "cgjy_025" : "wswjy_025";
  let paramEditAuditTime = selectedGroup.value?.groupType === "1" ? "cgjy_021" : "wswjy_021";
  let paramDefaultDateRangeCode = selectedGroup.value?.groupType === "1" ? "cgjy_032" : "wswjy_032";
  let paramBeforeConfirmCode = selectedGroup.value?.groupType === "1" ? "cgjy_012" : "wswjy_012";
  let paramHideConfirmCode = selectedGroup.value?.groupType === "1" ? "cgjy_045" : "wswjy_049";
  try {
    const res = await getGroupSystemCodesApi({
      codes: [paramChushen, paramEditBarCode, paramEditAuditTime, paramDefaultDateRangeCode, paramBeforeConfirmCode, paramHideConfirmCode], // 参数编码（固定值）
      testGroupId: selectedGroup.value.groupId
    });
    businessPermission.value = res.data?.[paramChushen]?.paramValue;
    isEditBarCode.value = res.data?.[paramEditBarCode]?.paramValue;
    isEditAuditTime.value = res.data?.[paramEditAuditTime]?.paramValue;
    defaultDateRange.value = res.data?.[paramDefaultDateRangeCode]?.paramValue;
    wjzclBeforeConfirm.value = res.data?.[paramBeforeConfirmCode]?.paramValue;
    hideConfirmBtn.value = res.data?.[paramHideConfirmCode]?.paramValue == 1;
    console.log(wjzclBeforeConfirm.value, "wjzclBeforeConfirm.value");
  } catch (error) {
  } finally {
  }
};

// 左侧表格行点击事件
const leftHandleSampleRowClick = (row) => {
  leftClickSampleData.value = row;
  isAddStatus.value = false; // 选中样本时退出新增状态
};

// 左边表格 多选
const leftHandleSelectionChange = (rows) => {
  leftSelectedSamples.value = rows;
  isAddStatus.value = false; // 选中样本时退出新增状态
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
const openDialog = (dialogKeyName, data, objProps = {}) => {
  const component = dialogComponents.value[dialogKeyName];
  if (!component) {
    return;
  }

  dialogKey.value++; // 每次打开弹框递增key，强制重新实例化组件，避免状态和高度缓存问题
  currentDialogName.value = component;
  currentDialogData.value = data;
  currentDialogKeyName.value = dialogKeyName;

  // 使用 watch 监听 dialogRef 变化，确保异步组件加载完成
  nextTick(() => {
    let stopWatch = null; // 使用 let 并提前声明，避免 TDZ 问题

    stopWatch = watch(
      dialogRef,
      (newRef) => {
        if (newRef && typeof newRef.open === "function") {
          newRef.open(data, objProps);
          if (stopWatch) stopWatch(); // 安全调用
        }
      },
      {
        immediate: true, // 立即执行
        flush: "post" // 在 DOM 更新后执行
      }
    );

    // 设置超时保护，避免永久监听
    setTimeout(() => {
      if (stopWatch) stopWatch();
      if (!dialogRef.value) {
      }
    }, 2000);
  });
};

// 清空左侧表格高亮和勾选，避免刷新后保留旧选择
const clearLeftTableSelection = () => {
  leftCompRef.value?.tableRef?.elTableRef?.setCurrentRow();
  leftCompRef.value?.tableRef?.elTableRef?.clearSelection?.();
};

// Socket 推送刷新左侧列表（保留当前选中）
const refreshLeftFromSocket = async () => {
  await nextTick();
  const leftComp = leftCompRef.value;
  if (!leftComp?.refreshList) return;

  const currentId = leftClickSampleData.value?.id;
  if (currentId && leftComp.refreshListAndKeepSelection) {
    await leftComp.refreshListAndKeepSelection(currentId);
  } else {
    await leftComp.refreshList();
  }
};

/**
 * 弹框刷新回调
 */
const handleAuditDialogSuccess = async () => {
  const sampleData = leftClickSampleData.value;

  if (currentDialogKeyName.value === "audit" && sampleData) {
    const shouldPush = await shouldPushReportAfterAuditType(currentAuditType.value);
    if (shouldPush) {
      await uploadReportIfAllowedAfterAudit(sampleData);
    }
  }

  if (currentAuditType.value == "audit") {
    await refreshLeftAfterAuditAndSelectNext(sampleData?.id);
    return;
  }

  await refreshLeftAndKeepCurrentRow();
};

const handleDialogRefresh = async () => {
  await refreshLeftAndKeepCurrentRow();
};

// 操作成功后优先保留左侧原有选中样本，避免刷新后丢失定位
const refreshLeftAndKeepCurrentRow = async () => {
  const currentRowId = leftClickSampleData.value?.id;
  const selectedIds = leftSelectedSamples.value.map((item) => item.id);

  if ((currentRowId || selectedIds.length) && leftCompRef.value?.refreshListAndKeepSelection) {
    await leftCompRef.value.refreshListAndKeepSelection({
      rowId: currentRowId,
      selectedIds
    });
    leftCompRef.value?.clearFilters?.(["sampleNo", "barcode"]);
    isAddStatus.value = false;
    return;
  }

  // 无选中时执行普通刷新
  if (leftCompRef.value?.refreshList) {
    await leftCompRef.value.refreshList();
  }
  leftCompRef.value?.clearBaseForm?.();
  leftCompRef.value?.clearFilters?.(["sampleNo", "barcode"]);
  clearLeftTableSelection();
};

// 审核成功后自动定位到下一个未审核样本，便于连续审核
const refreshLeftAfterAuditAndSelectNext = async (currentRowId) => {
  if (!currentRowId) {
    await refreshLeftAndKeepCurrentRow();
    return;
  }

  if (leftCompRef.value?.refreshListAndSelectNextUnaudited) {
    await leftCompRef.value.refreshListAndSelectNextUnaudited(currentRowId);
    leftCompRef.value?.clearFilters?.(["sampleNo", "barcode"]);
    isAddStatus.value = false;
    return;
  }

  await refreshLeftAndKeepCurrentRow();
};

/**
 * 处理TAT超时socket消息
 */
const handleTatTimeoutMessage = (data) => {
  if (!data?.testGroupId || data.testGroupId != selectedGroup.value.groupId) {
    return;
  }

  tatMonitorCount.value = Number(data.count) || 0;

  if (currentDialogKeyName.value != "tatMonitor") {
    return;
  }

  dialogRef.value?.refreshBySocket?.();
};

/**
 * 获取当前操作勾选的样本
 * @returns {Array} 当前勾选样本列表
 */
const getSelectedActionSamples = () => {
  if (!leftSelectedSamples.value.length) {
    ElMessage.warning("请先勾选样本");
    return [];
  }
  return leftSelectedSamples.value;
};

/**
 * 获取当前操作勾选样本ID
 * @returns {Array} 当前勾选样本ID列表
 */
const getSelectedActionIds = () => {
  return getSelectedActionSamples().map((item) => item.id);
};

const getSampleRowsFromSearchResult = (data) => {
  if (Array.isArray(data?.records)) {
    return data.records;
  }

  if (Array.isArray(data)) {
    return data;
  }

  return data ? [data] : [];
};

const getLatestSampleAfterAudit = async (sampleData) => {
  // 审核后按报告 ID 查询最新数据，避免受左侧状态筛选条件影响。
  const res = await getLabReportSimpleList([Number(sampleData.id)]);

  if (Number(res?.code) != 0 && Number(res?.code) != 200) {
    throw new Error(res?.message || "审核后查询最新样本失败");
  }

  const rows = getSampleRowsFromSearchResult(res.data);
  const latestSample = rows.find((row) => {
    return `${row.id}` == `${sampleData.id}`;
  });

  if (!latestSample) {
    throw new Error("未查询到审核后的最新样本数据");
  }

  return {
    ...sampleData,
    ...latestSample
  };
};

const getLatestSampleForRegeneration = async (sampleData) => {
  const currentSearchParams = leftCompRef.value?.getCurrentSearchParams?.() || {};
  const res = await ybjy_left_ybxxTableList(createRegenerationSampleSearchParams(sampleData, currentSearchParams, selectedGroup.value.groupId));

  if (Number(res?.code) !== 0 && Number(res?.code) !== 200) {
    throw new Error(res?.message || "查询样本最新状态失败");
  }

  const rows = getSampleRowsFromSearchResult(res.data);
  const latestSample = rows.find((row) => {
    return `${row.id}` === `${sampleData.id}`;
  });

  if (!latestSample) {
    throw new Error("未查询到与所选报告匹配的最新样本数据");
  }

  return {
    ...sampleData,
    ...latestSample
  };
};

const shouldPushReportAfterAuditType = async (auditType) => {
  if (auditType !== "firstCheck") {
    return true;
  }

  try {
    const res = await ybjy_left_checkSettingQuery({
      groupId: selectedGroup.value.groupId
    });

    if (res?.code === 0 || res?.code === 200) {
      return res.data?.isAuditSame === 1;
    }
  } catch (error) {
    console.error("加载审核设置失败:", error);
  }

  return false;
};

const uploadReportIfAllowedAfterAudit = async (sampleData) => {
  try {
    const latestSampleData = await getLatestSampleAfterAudit(sampleData);
    return await pushReportToHisAfterAudit(latestSampleData, {
      openTemplatePrint,
      reportPassInHIS
    });
  } catch (printError) {
    console.error("审核后报告回传HIS失败:", printError);
    ElMessage.error(printError?.message || "审核后报告回传HIS失败");
    return {
      skipped: false,
      pushed: false,
      error: printError
    };
  }
};

/**
 * 处理批量操作时的危急值弹框打开
 */
const handleOpenCriticalDialog = (gType = selectedGroup.value.groupType) => {
  // 未勾选样本时，也可打开危急值处理页面
  const selectedRows = leftSelectedSamples.value || [];
  wjzclDialogRef.value?.open(selectedGroup.value.groupId, gType, selectedRows);
};

/**
 * 危急值弹窗关闭后，隐藏检验确认场景继续执行剩余审核流程
 * @param {Boolean} isHandled - 本次关闭前是否已完成危急值处理
 */
const handleCriticalDialogClose = async (isHandled) => {
  if (!continueAuditAfterCriticalClose.value) return;
  continueAuditAfterCriticalClose.value = false;
  if (!isHandled) return;
  await runAuditFlow(true);
};

/**
 * 报告单回传HIS
 */
const handleReportHIS = async () => {
  const selectedRows = getSelectedActionSamples();
  if (!selectedRows.length) {
    return;
  }

  if (!hasAuditedPermission.value && selectedRows.find((e) => e.status != 4)) {
    ElMessage.warning("当前勾选数据中有未审核的数据！");
    return;
  }

  if (selectedRows.find((e) => !hasCanGenerateReportFlag(e))) {
    ElMessage.warning("当前勾选数据中有不允许生成报告的数据！");
    return;
  }

  try {
    const results = [];
    for (const row of selectedRows) {
      results.push(await uploadReportIfAllowedAfterAudit(row));
    }

    if (results.some((result) => result?.error)) {
      ElMessage.error("部分报告回传HIS失败");
      return;
    }

    ElMessage.success("报告回传HIS处理完成");
    handleDialogRefresh();
  } catch (error) {
    console.error("报告回传HIS失败：", error);
    ElMessage.error("报告回传HIS失败");
  }
};

const handleRegenerateReport = async () => {
  if (isRegeneratingReport.value) {
    return;
  }

  const selectedRows = getSelectedActionSamples();
  if (!selectedRows.length) {
    return;
  }

  try {
    await ElMessageBox.confirm(`将清除选中的 ${selectedRows.length} 份现有报告，重新生成并回传HIS，是否继续？`, "重新生成报告", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });
  } catch (error) {
    return;
  }

  isRegeneratingReport.value = true;

  try {
    const results = await regenerateReports(selectedRows, {
      fetchLatestSample: getLatestSampleForRegeneration,
      clearReport: regenerateReport,
      hasAuditedPermission: hasAuditedPermission.value,
      generateReport: (sampleData) =>
        resolvePrintPreviewReportUrl(sampleData, {
          openTemplatePrint
        }),
      pushReportToHis: reportPassInHIS
    });

    ElMessage.success(`已重新生成并回传 ${results.length} 份报告`);
    await handleDialogRefresh();
  } catch (error) {
    const completedCount = Array.isArray(error?.completed) ? error.completed.length : 0;
    const completedText = completedCount > 0 ? `（已完成 ${completedCount} 份，后续样本未处理）` : "";

    console.error("重新生成报告失败：", error);
    ElMessage.error(`${error?.message || "重新生成报告失败"}${completedText}`);
  } finally {
    isRegeneratingReport.value = false;
  }
};

// ==================== 按钮操作方法 ====================

/**
 * 刷新列表
 */
const handleRefresh = async () => {
  await refreshLeftAndKeepCurrentRow();
  ElMessage.success("刷新成功");
};

/**
 * 新增样本
 */
const handleNew = async () => {
  // 1. 确保勾选显示样本信息
  showSampleInfo.value = true;

  // 2. 点击新增后，取消左侧自动新增勾选
  leftCompRef.value?.cancelAutoIncrement?.();

  // 3. 先清空当前选中和表单，避免旧样本干扰新增态
  leftClickSampleData.value = null;
  clearLeftTableSelection();
  leftCompRef.value?.clearBaseForm?.();

  // 4. 再切换到新增状态并显式初始化新增表单
  isAddStatus.value = true;
  await nextTick();
  await leftCompRef.value?.initAddForm?.();

  ElMessage.success("已清空表单，请填写新样本信息");
};

/**
 * 保存表单
 */
const handleSave = async () => {
  try {
    const formResult = await leftCompRef.value?.getBaseFormData();
    if (!formResult || !formResult.success) {
      ElMessage.warning(formResult?.error || "请正确填写表单");
      return;
    }
    const isUpdate = !isAddStatus.value && leftClickSampleData.value && leftClickSampleData.value.id;
    const requestData = {
      ...formResult.data,
      id: isUpdate ? leftClickSampleData.value.id : "", // 更新时保留 id
      groupId: selectedGroup.value.groupId
    };
    if (isUpdate) {
      const res = await ybjy_left_updateSample(requestData);
      if (res.code === 200) {
        ElMessage.success("更新成功");
        isAddStatus.value = false; // 退出新增状态
        if (leftCompRef.value?.refreshListAndKeepSelection) {
          await leftCompRef.value.refreshListAndKeepSelection(leftClickSampleData.value.id);
        } else {
          handleDialogRefresh();
        }
      }
    } else {
      // 新增态直接挂右侧数据到新增样本请求里
      if (rightCompRef.value?.getSubmitPayload) {
        requestData.rightData = rightCompRef.value.getSubmitPayload();
      }
      requestData.newlyData = 1;
      requestData.groupType = selectedGroup.value.groupType;
      const res = await ybjy_left_addSample(requestData);
      if (res.code === 200) {
        ElMessage.success("新增成功");
        isAddStatus.value = false; // 退出新增状态
        handleDialogRefresh();
      } else {
      }
    }
  } catch (error) {}
};

/**
 * 危急值校验
 * @param {Array} ids - 样本ID数组
 * @param {String} actionType - 操作类型：'confirm'=检验确认, 'audit'=审核（初审/复审）
 * @param {Array} selectedRows - 当前参与危急值校验的样本行数据
 * @param {Boolean} forceCheck - 是否强制执行校验
 * @returns {Promise<boolean>} - true: 有危急值需处理, false: 无危急值可继续
 */
const checkCriticalValue = async (ids, actionType, selectedRows = [], forceCheck = false) => {
  try {
    // 获取系统参数：判断在哪个环节校验危急值
    const groupType = selectedGroup.value.groupType;
    let paramCode = groupType === "1" ? "cgjy_012" : "wswjy_012";
    const paramValue = makeSureOrAuditObj.value?.[paramCode]?.paramValue;

    // 判断是否需要在当前操作中校验危急值
    // paramValue = "0" 在检验确认前校验
    // paramValue = "1" 在审核前校验（初审/复审）
    const shouldCheck = forceCheck || (paramValue === "0" && actionType === "confirm") || (paramValue === "1" && actionType === "audit");

    if (!shouldCheck) {
      return false; // 不需要在当前环节校验，直接继续
    }

    // 过滤掉“样本录入新增的样本”（newlyData === 1）与“未核收的样本”（status == 0 或 状态为空）
    const targetRows = selectedRows.filter((row) => {
      const isNewly = row.newlyData === 1;
      const isUncollected = row.status == 0 || row.status === null || row.status === undefined;
      return !isNewly && !isUncollected;
    });

    if (targetRows.length === 0) {
      return false; // 如果全部被绕过，则不需要校验，直接继续后续操作
    }

    const targetIds = targetRows.map((row) => row.id);

    // 调用危急值校验接口
    const res = await ybjy_left_checkWjzStatus({ ids: targetIds, groupId: selectedGroup.value.groupId });

    if (res?.data === true) {
      // 有危急值，打开危急值处理弹框
      const groupType = selectedGroup.value.groupType;
      // 多选操作时危急值弹框使用本次勾选的过滤后的样本集合
      wjzclDialogRef.value?.open(selectedGroup.value.groupId, groupType, targetRows);
      return true; // 阻止后续操作
    }

    return false; // 无危急值，继续后续操作
  } catch (error) {
    console.error("危急值校验失败:", error);
    return true; // 出错时阻止执行
  }
};

/**
 * 执行检验确认流程
 * @param {Array} selectedRows - 当前要检验确认的样本
 * @returns {Promise<boolean>} true 继续后续流程 false 终止后续流程
 */
const runConfirmFlow = async (selectedRows) => {
  if (!selectedRows.length) {
    return false;
  }

  try {
    const selectedIds = selectedRows.map((item) => item.id);
    // 危急值校验
    const hasCriticalValue = await checkCriticalValue(selectedIds, "confirm", selectedRows);
    if (hasCriticalValue) {
      return false; // 有危急值，已打开弹框，停止执行
    }

    const requestData = {
      id: selectedIds,
      groupId: selectedGroup.value.groupId
    };

    const res = await ybjy_left_confirmSample(requestData);
    if (res.code === 200) {
      ElMessage.success("检验确认成功");
      await refreshLeftAndKeepCurrentRow();
      return true;
    }
  } catch (error) {}
  return false;
};

/**
 * 检验确认
 */
const handleConfirm = async () => {
  const selectedRows = getSelectedActionSamples();
  if (!selectedRows.length) {
    return;
  }
  await runConfirmFlow(selectedRows);
};

/**
 * 初审 - 先校验是否需要密码，再决定是否打开弹框
 */
const handleInitialReview = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    // 步骤 1：危急值校验
    const hasCriticalValue = await checkCriticalValue([leftClickSampleData.value.id], "audit", [leftClickSampleData.value]);
    if (hasCriticalValue) {
      return; // 有危急值，已打开弹框，停止执行
    }

    // 步骤 2：检查专家审核规则
    const shouldContinue = await checkProfessorRule();
    if (!shouldContinue) {
      return; // 用户取消了专家审核规则弹框
    }

    // 步骤 3：调用接口检查是否需要输入密码
    const res = await ybjy_left_checkPassword({
      groupId: selectedGroup.value.groupId
    });
    if (res?.code === 0 || res?.code === 200) {
      console.log("res------------", res);
      if (res.data === true) {
        // 需要密码：打开弹框
        currentAuditType.value = "firstCheck";
        openDialog("audit", leftClickSampleData.value);
      } else {
        // 不需要密码：直接调用初审接口
        const checkRes = await ybjy_left_firstCheck({
          id: leftClickSampleData.value.id,
          groupId: selectedGroup.value.groupId
        });

        if (checkRes?.code === 200) {
          if (await shouldPushReportAfterAuditType("firstCheck")) {
            await uploadReportIfAllowedAfterAudit(leftClickSampleData.value);
          }

          ElMessage.success("初审成功");
          await refreshLeftAndKeepCurrentRow();
        }
      }
    }
  } catch (error) {}
};

/**
 * 审核剩余流程
 * @param {Boolean} skipCriticalCheck - 是否跳过危急值校验
 */
const runAuditFlow = async (skipCriticalCheck = false) => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  try {
    if (!skipCriticalCheck) {
      // 检验确认隐藏时，审核阶段无论参数是 0 还是 1，都再校验一次危急值
      const hasCriticalValue = await checkCriticalValue([leftClickSampleData.value.id], "audit", [leftClickSampleData.value], hideConfirmBtn.value);
      if (hasCriticalValue) {
        continueAuditAfterCriticalClose.value = hideConfirmBtn.value;
        return; // 有危急值，已打开弹框，停止执行
      }
    }

    // 步骤 2：检查专家审核规则
    const shouldContinue = await checkProfessorRule();
    if (!shouldContinue) {
      return; // 用户取消了专家审核规则弹框
    }

    // 步骤 3：调用接口检查是否需要输入密码
    const res = await ybjy_left_checkPassword({
      groupId: selectedGroup.value.groupId
    });

    if (res?.code === 0 || res?.code === 200) {
      if (res.data === true) {
        // 需要密码：打开弹框
        currentAuditType.value = "audit";
        openDialog("audit", leftClickSampleData.value);
      } else {
        // 不需要密码：直接调用审核接口
        const checkRes = await ybjy_left_secondCheck({
          id: leftClickSampleData.value.id,
          groupId: selectedGroup.value.groupId
        });

        if (checkRes?.code === 200) {
          ElMessage.success("审核成功");
          uploadReportIfAllowedAfterAudit(leftClickSampleData.value);
          await refreshLeftAfterAuditAndSelectNext(leftClickSampleData.value?.id);
        }
      }
    }
  } catch (error) {}
};

/**
 * 审核 - 先校验是否需要密码，再决定是否打开弹框
 */
const handleAudit = async () => {
  continueAuditAfterCriticalClose.value = false;
  await runAuditFlow();
};

/**
 * 检查专家审核规则
 * @returns {Promise<boolean>} - true: 继续执行，false: 用户取消
 */
const checkProfessorRule = async () => {
  try {
    const groupType = selectedGroup.value.groupType;
    const sampleId = leftClickSampleData.value.id;

    if (groupType === "1" || groupType === 1) {
      // 临检/通用：调用 ybjy_left_auditProfessorRule
      const res = await ybjy_left_auditProfessorRule([sampleId]);

      if (res?.code === 0 || res?.code === 200) {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          // 检查 status 字段
          const firstItem = res.data[0];
          if (firstItem.status === 1) {
            // status = 1：打开临检弹框
            const userConfirmed = await zjshLjzDialogRef.value.open(firstItem);
            return userConfirmed; // 返回用户是否点击了审核
          }
        }
        // status = 0 或没有数据：继续执行
        return true;
      }
    } else if (groupType === "2" || groupType === 2) {
      // 微生物：调用 ybjy_left_auditProfessorRule_wsw
      const res = await ybjy_left_auditProfessorRule_wsw({ ids: [sampleId], groupId: selectedGroup.value.groupId });

      if (res?.code === 0 || res?.code === 200) {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          // data 长度 > 0：打开微生物弹框
          const userConfirmed = await zjshWswDialogRef.value.open(res.data);
          return userConfirmed; // 返回用户是否点击了审核
        }
        // data 长度 = 0：继续执行
        return true;
      } else {
        // 接口返回非 200，中断执行
        console.error("专家审核规则接口返回失败：", res);
        return false;
      }
    }

    // 默认继续执行
    return true;
  } catch (error) {
    console.error("专家审核规则检查失败：", error);
    // 接口异常时中断执行
    return false;
  }
};

/**
 * 取消确认
 */
const handleCancelConfirm = async () => {
  const selectedIds = getSelectedActionIds();
  if (!selectedIds.length) {
    return;
  }

  try {
    await ElMessageBox.confirm("确定要取消确认吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const requestData = {
      id: selectedIds,
      groupId: selectedGroup.value.groupId
    };

    const res = await ybjy_left_cancelConfirm(requestData);
    if (res.code === 200) {
      ElMessage.success("取消确认成功");
      await refreshLeftAndKeepCurrentRow();
    }
  } catch (error) {}
};

/**
 * 取消审核
 */
const handleCancelAudit = async () => {
  const selectedRows = getSelectedActionSamples();
  if (!selectedRows.length) {
    return;
  }

  try {
    // 勾选数据中存在已审核样本时，统一弹框填写取消类型和原因后批量提交。
    if (selectedRows.some((item) => item.status == 4)) {
      openDialog("cancelAudit", selectedRows);
      return;
    }

    // 其他状态只需要二次确认
    await ElMessageBox.confirm("确定要取消审核吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const requestData = {
      id: selectedRows.map((item) => item.id),
      groupId: selectedGroup.value.groupId
    };

    const res = await ybjy_left_cancelCheck(requestData);
    if (res.code === 200) {
      ElMessage.success("取消审核成功");
      await refreshLeftAndKeepCurrentRow();
    }
  } catch (error) {}
};

/**
 * 样本撤销核收
 */
const handleRevokeReceipt = async () => {
  const selectedIds = getSelectedActionIds();
  if (!selectedIds.length) {
    return;
  }

  try {
    await ElMessageBox.confirm("确定要撤销核收吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const requestData = {
      id: selectedIds,
      groupId: selectedGroup.value.groupId
    };

    const res = await ybjy_left_cancelSample(requestData);
    if (res.code === 200) {
      ElMessage.success("撤销核收成功");
      await refreshLeftAndKeepCurrentRow();
    }
  } catch (error) {}
};

/**
 * 删除
 */
const handleDelete = async () => {
  const selectedIds = getSelectedActionIds();
  if (!selectedIds.length) {
    return;
  }

  try {
    await ElMessageBox.confirm("确定要删除吗？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const requestData = {
      id: selectedIds,
      groupId: selectedGroup.value.groupId
    };

    const res = await ybjy_left_invalidSample(requestData);
    if (res.code === 200) {
      ElMessage.success("删除成功");
      await refreshLeftAndKeepCurrentRow();
    }
  } catch (error) {}
};

/**
 * 删除检验单恢复
 */
const handleRecoverDelete = async () => {
  const selectedIds = getSelectedActionIds();
  if (!selectedIds.length) {
    return;
  }

  try {
    const requestData = {
      id: selectedIds,
      groupId: selectedGroup.value.groupId
    };

    const res = await ybjy_left_cancelInvalidSample(requestData);
    if (res.code === 200) {
      ElMessage.success("恢复成功");
      await refreshLeftAndKeepCurrentRow();
    }
  } catch (error) {}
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
  openDialog("plcs", leftSelectedSamples.value, { checkType: 1 });
};

/**
 * 批量审核
 */
const handleBatchAudit = () => {
  openDialog("plcs", leftSelectedSamples.value, { checkType: 2 });
};

/**
 * 批量微生物结果
 */
const handleBatchMicrobeResult = () => {
  openDialog("plwswjg", leftSelectedSamples.value, { groupName: selectedGroup.value.groupName, graphicType: selectedGroup.value.graphicType });
};

/**
 * 常规转质控
 */
const handleConvertToQCLegacyDialog = () => {
  openDialog("cgzhzk", leftClickSampleData.value);
};

/**
 * 常规转质控
 * - 当前按需求改为二次确认后直接调用新接口
 * - 原弹窗逻辑保留，后续可直接切回 handleConvertToQCLegacyDialog
 */
const handleConvertToQC = async () => {
  if (isConvertingToQC.value) {
    return;
  }
  const selectedRows = leftSelectedSamples.value.length ? leftSelectedSamples.value : leftClickSampleData.value ? [leftClickSampleData.value] : [];
  if (!selectedRows.length) {
    ElMessage.warning("请先选择样本");
    return;
  }

  let loadingInstance = null;
  const deleteOriginalSample = ref(1);
  try {
    await ElMessageBox.confirm(h("div", [
      h("div", `已选择 ${selectedRows.length} 条样本，确认执行常规转质控吗？`),
      h("label", {
        style: "display:flex;align-items:center;gap:8px;margin-top:12px;cursor:pointer;"
      }, [
        h("input", {
          type: "checkbox",
          checked: true,
          onChange: (event) => {
            deleteOriginalSample.value = event.target.checked ? 1 : 0;
          }
        }),
        h("span", "转换成功后，删除原样本")
      ])
    ]), "常规转质控确认", {
      confirmButtonText: "确认",
      cancelButtonText: "取消",
      type: "warning"
    });

    isConvertingToQC.value = true;
    loadingInstance = ElLoading.service({
      lock: true,
      text: "常规转质控处理中，请稍候...",
      background: "rgba(255, 255, 255, 0.7)"
    });

    const res = await ybjy_left_transferQc({
      ids: selectedRows.map((item) => item.id),
      groupId: selectedGroup.value.groupId,
      deleteOriginalSample: deleteOriginalSample.value
    });
    if (res?.code == 200) {
      ElMessage.success("常规转质控成功");
      await refreshLeftAndKeepCurrentRow();
    }
  } catch (error) {
  } finally {
    loadingInstance?.close();
    isConvertingToQC.value = false;
  }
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
 * 批量复制
 */
const handleBatchCopy = () => {
  // 先透传当前选中样本和勾选样本，后续弹窗内容补齐时直接使用。
  openDialog("plfz", {
    currentSample: leftClickSampleData.value,
    selectedSamples: leftSelectedSamples.value
  });
};

/**
 * 合并检验单
 */
const handleMerge = () => {
  // if (!leftClickSampleData.value) {
  //   ElMessage.warning("请先选择样本");
  //   return;
  // }
  // 合并检验单依赖当前小组信息，这里在打开前直接补齐
  openDialog("hbjyd", {
    ...leftClickSampleData.value,
    groupId: selectedGroup.value.groupId,
    testGroupName: selectedGroup.value.groupName
  });
};

/**
 * 样本拒收：仅带入左侧「勾选」的样本；无勾选传空数组，弹窗仍打开、表格为空，由用户在弹窗内查条码
 */
const handleReject = () => {
  const rows = leftSelectedSamples.value?.length ? leftSelectedSamples.value.map((r) => ({ ...r })) : [];
  openDialog("ybjs", rows);
};

/**
 * 操作记录
 */
const handleOperationLog = () => {
  // if (!leftClickSampleData.value) {
  //   ElMessage.warning("请先选择样本");
  //   return;
  // }
  // openDialog("czjl", leftClickSampleData.value);
  openDialog("czjl", { module: "sample_inspection" });
};

/**
 * 打印预览（单选场景）
 * - 预览不再依赖审核状态
 * - 已审核且允许生成报告时，缺少 reportUrl 才生成报告
 * - 不满足打印条件时只允许预览，不显示打印入口
 */
const openReadonlyReportTemplatePreview = async (sampleData) => {
  await openTemplatePrint({
    rowData: sampleData,
    templateField: "printTemplate",
    idField: "id",
    model: "preview",
    title: "报告预览",
    showPrintBtn: false,
    silent: false
  });
};

const getUniqueReportIds = (rows = []) => {
  return [...new Set(
    rows
      .map((row) => row?.id)
      .filter((id) => id !== undefined && id !== null && id !== "")
  )];
};

const recordReportPrintStatus = async (reportIds) => {
  const uniqueReportIds = [...new Set(
    (Array.isArray(reportIds) ? reportIds : [])
      .filter((id) => id !== undefined && id !== null && id !== "")
  )];

  if (!uniqueReportIds.length) {
    ElMessage.error("报告已打印，但缺少报告ID，无法更新打印状态");
    return false;
  }

  try {
    await recordReportPrint(uniqueReportIds);
    return true;
  } catch (error) {
    console.error("报告已打印，但更新打印状态失败:", error);
    ElMessage.error(error?.message || "报告已打印，但打印状态更新失败");
    return false;
  }
};

const handlePreviewReportPrintSuccess = async ({ context } = {}) => {
  await recordReportPrintStatus(context?.reportIds);
};

const openReportPdfPreview = async (sampleData, reportUrl, showPrintBtn) => {
  let previewUrl = reportUrl;

  if (showPrintBtn) {
    const printReport = await resolvePrintableReportUrl(sampleData, {
      generateLandscapePrint
    });
    previewUrl = printReport.printReportUrl;

    if (leftClickSampleData.value?.id == sampleData?.id) {
      leftClickSampleData.value.printReportUrl = printReport.printReportUrl;
      if (printReport.reportUrl) {
        leftClickSampleData.value.reportUrl = printReport.reportUrl;
      }
    }
  }

  await imagePrintRef.value?.printPdf([previewUrl], "报告预览", {
    showPrintBtn,
    hideNativeToolbar: true,
    printContext: showPrintBtn ? { reportIds: [sampleData.id] } : null
  });
};

const handlePrintPreview = async () => {
  if (!leftClickSampleData.value) {
    ElMessage.warning("请先选择样本");
    return;
  }

  const sampleData = leftClickSampleData.value;
  const previewDecision = getReportPreviewDecision(sampleData, hasAuditedPermission.value);

  try {
    if (previewDecision.shouldGenerateReport) {
      const { reportUrl } = await resolvePrintPreviewReportUrl(sampleData, {
        openTemplatePrint
      });

      leftClickSampleData.value.reportUrl = reportUrl;
      await openReportPdfPreview(sampleData, reportUrl, true);
      return;
    }

    if (previewDecision.reportUrl) {
      await openReportPdfPreview(sampleData, previewDecision.reportUrl, previewDecision.canPrint);
      return;
    }

    await openReadonlyReportTemplatePreview(sampleData);
  } catch (error) {
    console.error("打印预览失败:", error);
    ElMessage.error(error?.message || "打印预览失败");
  }
};

const handleReportPrint = async () => {
  const selectedRows = getSelectedActionSamples();
  if (!selectedRows.length) {
    return;
  }

  const printValidation = validateReportPrintRows(selectedRows);

  if (!printValidation.isValid) {
    ElMessage.warning(printValidation.message);
    return;
  }

  try {
    if (typeof imagePrintRef.value?.printPdfByService !== "function") {
      throw new Error("打印组件未初始化");
    }

    const printResult = await imagePrintRef.value.printPdfByService(printValidation.printReportUrls);
    if (!printResult) {
      return;
    }

    await recordReportPrintStatus(getUniqueReportIds(selectedRows));
  } catch (error) {
    console.error("报告打印失败:", error);
    ElMessage.error(error?.message || "报告打印失败");
  }
};

/**
 * 预览按钮防抖处理
 */
const handlePrintPreviewDebounce = debounce(() => {
  handlePrintPreview();
}, 500);

/**
 * 打印按钮防抖处理
 */
const handleReportPrintDebounce = debounce(() => {
  handleReportPrint();
}, 500);

/**
 * 批量打印预览（多选场景示例）
 * 可以在需要的地方调用此方法
 */
const handleBatchPrintPreview = async () => {
  if (leftSelectedSamples.value.length === 0) {
    ElMessage.warning("请先勾选样本");
    return;
  }

  if (leftSelectedSamples.value.some((row) => !canAccessGeneratedReport(row, hasAuditedPermission.value))) {
    ElMessage.warning("当前勾选数据中有未审核或不允许生成报告的数据！");
    return;
  }

  // 使用 Hook 打开模板打印 - 直接传入行数组即可
  // Hook 会自动按 printTemplate 分组，不同模板的数据会分别处理
  await openTemplatePrint({
    rowData: leftSelectedSamples.value, // 行对象数组
    templateField: "printTemplate", // 模板字段名（可选）
    idField: "microbeIds", // id 字段名（可选）
    model: "preview"
  });
};

/**
 * 补打条码
 */
const handleReprintBarcode = async () => {
  const selectedRows = getSelectedActionSamples();
  if (!selectedRows.length) {
    return;
  }

  const printableRows = selectedRows.map((row) => ({
    ...row,
    barCode: row.barCode || row.barcode
  }));

  try {
    // 获取打印配置
    const res = await getPrintConfigApi();

    const baseConfig = {
      serverUrl: res.serverUrl,
      token: res.token,
      projectCode: res.projectCode
    };

    // 使用 Hook 提供的按 visitType 分类打印方法处理勾选样本
    await printBarcodeByVisitType(printableRows, baseConfig);
  } catch (error) {}
};

/**
 * 审核设置
 */
const handleAuditSettings = () => {
  openDialog("shsz", selectedGroup.value.groupId);
};

/**
 * 智能审核设置
 */
const handleIntelligentAuditSettings = () => {
  openDialog("znshsz");
};

/**
 * 微生物审核提醒设置
 */
const handleMicrobeAuditReminderSettings = () => {
  openDialog("wswshtxsz");
};

/**
 * TAT监控
 */
const handleTatMonitor = () => {
  openDialog("tatMonitor", selectedGroup.value.groupId);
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
    预览: handlePrintPreviewDebounce,
    打印: handleReportPrintDebounce,
    打印预览: handlePrintPreviewDebounce,
    常规转质控: handleConvertToQC,
    稀释样本结果: handleDilution,
    批量复制: handleBatchCopy,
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
    批量微生物结果: handleBatchMicrobeResult,
    审核设置: handleAuditSettings,
    智能审核设置: handleIntelligentAuditSettings,
    微生物审核提醒设置: handleMicrobeAuditReminderSettings,
    TAT监控: handleTatMonitor,
    补打条码模板设计: handleBarcodeTemplateDesign,
    危急值处理: handleOpenCriticalDialog,
    回传HIS: handleReportHIS,
    重新生成报告: handleRegenerateReport
  };

  const handler = actionMap[action];
  if (handler) {
    handler();
  } else {
    ElMessage.info(`执行操作: ${action}`);
  }
};

/**
 * 初始化 WebSocket 连接
 */
const initWebSocket = () => {
  // 如果没有 groupId，不初始化
  if (!selectedGroup.value.groupId) {
    return;
  }

  // 关闭旧连接
  if (ws) {
    ws.close();
    ws = null;
  }

  // 创建新连接
  ws = new WebSocketClient({
    testGroupId: selectedGroup.value.groupId,
    handlers: {
      // 微生物检验数据更新 - 刷新鉴定表格（Tab_ym_jd）
      MICROBE_DATA_UPDATE: async (data) => {
        console.log("🦠 [微生物检验数据更新]", data);

        // 刷新微生物页面的鉴定表格（Tab_ym_jd/index.vue）
        await nextTick();
        const rightComp = rightCompRef.value;
        if (rightComp && selectedGroup.value.groupType == 2) {
          // 通过 RightCopm 访问当前显示的子组件（wsw.vue）
          const currentChild = rightComp.currentComponentRef;
          if (currentChild) {
            // wsw.vue 中的 Tab_ym_jd 组件
            const tabYmJd = currentChild.tabYmJdRef;
            if (tabYmJd && typeof tabYmJd.refreshList === "function") {
              // console.log("🔄 刷新微生物鉴定表格...");
              tabYmJd.refreshList();
            }
          }
        }
      },

      // 样本图片更新
      SAMPLE_IMAGE_UPDATE: async (data) => {
        console.log("🖼️ [样本图片更新]", data);

        await nextTick();
        const rightComp = rightCompRef.value;
        if (!rightComp) return;

        const currentChild = rightComp.currentComponentRef;
        if (!currentChild) return;

        // 判断是否是微生物页面
        if (selectedGroup.value.groupType == 2) {
          // 微生物页面：wsw.vue
          if (typeof currentChild.loadImageList === "function") {
            // console.log("🔄 刷新微生物图片...");
            currentChild.loadImageList();
          }
        } else {
          // 常规页面：ljz.vue
          const tabYbjg = currentChild.tabYbjgRef;
          if (tabYbjg && typeof tabYbjg.loadImageList === "function") {
            // console.log("🔄 刷新常规图片...");
            tabYbjg.loadImageList();
          }
        }
      },

      // 常规检验数据更新 - 刷新常规表格
      GENERAL_DATA_UPDATE: async (data) => {
        console.log("📊 [常规检验数据更新]", data);

        // 刷新常规页面表格（ljz/Tab_ybjg.vue）
        await nextTick();
        const rightComp = rightCompRef.value;
        if (rightComp && selectedGroup.value.groupType == 1) {
          // 通过 RightCopm 访问当前显示的子组件（ljz.vue）
          const currentChild = rightComp.currentComponentRef;
          if (currentChild) {
            // ljz.vue 中的 Tab_ybjg组件
            const tabYbjg = currentChild.tabYbjgRef;
            if (tabYbjg && tabYbjg.tableRef) {
              // console.log("🔄 刷新常规表格...");
              tabYbjg.tableRef.getList({}, true);
            }
          }
        }
      },

      // TAT超时数据更新
      TAT_TIMEOUT: (data) => {
        console.log("⏰ [TAT超时数据更新]", data);
        handleTatTimeoutMessage(data);
      }
    },
    onMessage: async (message) => {
      console.log("📨 [WebSocket 原始消息]", message);

      const { type } = message;
      const refreshTypes = ["MICROBE_DATA_UPDATE", "SAMPLE_IMAGE_UPDATE", "GENERAL_DATA_UPDATE"];
      if (refreshTypes.includes(type)) {
        // await refreshLeftFromSocket();
      }

      // // 刷新常规页面表格（ljz/Tab_ybjg.vue）
      //   await nextTick();
      //   const rightComp = rightCompRef.value;
      //   if (rightComp && selectedGroup.value.groupType == 1) {
      //     // 通过 RightCopm 访问当前显示的子组件（ljz.vue）
      //     const currentChild = rightComp.currentComponentRef;
      //     if (currentChild) {
      //       // ljz.vue 中的 Tab_ybjg组件
      //       const tabYbjg = currentChild.tabYbjgRef;
      //       if (tabYbjg && tabYbjg.tableRef) {
      //         // console.log("🔄 刷新常规表格...");
      //         tabYbjg.tableRef.getList({}, true);
      //       }
      //     }
      //   }

      // console.log("🖼️ [样本图片更新]", data);

      // await nextTick();
      // const rightComp = rightCompRef.value;
      // if (!rightComp) return;

      // const currentChild = rightComp.currentComponentRef;
      // if (!currentChild) return;

      // // 判断是否是微生物页面
      // if (selectedGroup.value.groupType == 2) {
      //   // 微生物页面：wsw.vue
      //   if (typeof currentChild.loadImageList === "function") {
      //     // console.log("🔄 刷新微生物图片...");
      //     currentChild.loadImageList();
      //   }
      // } else {
      //   // 常规页面：ljz.vue
      //   const tabYbjg = currentChild.tabYbjgRef;
      //   if (tabYbjg && typeof tabYbjg.loadImageList === "function") {
      //     // console.log("🔄 刷新常规图片...");
      //     tabYbjg.loadImageList();
      //   }
      // }

      // console.log("🦠 [微生物检验数据更新]", data);

      // 刷新微生物页面的鉴定表格（Tab_ym_jd/index.vue）
      // await nextTick();
      // const rightComp = rightCompRef.value;
      // if (rightComp && selectedGroup.value.groupType == 2) {
      //   // 通过 RightCopm 访问当前显示的子组件（wsw.vue）
      //   const currentChild = rightComp.currentComponentRef;
      //   if (currentChild) {
      //     // wsw.vue 中的 Tab_ym_jd 组件
      //     const tabYmJd = currentChild.tabYmJdRef;
      //     if (tabYmJd && typeof tabYmJd.refreshList === "function") {
      //       // console.log("🔄 刷新微生物鉴定表格...");
      //       tabYmJd.refreshList();
      //     }
      //   }
      // }
    }
  });
};
//param_code
// cgjy_012 常规检验 危急值处理在检验确认前还是审核前
// wswjy_012 微生物检验危急值处理在检验确认前还是审核前
const makeSureOrAuditObj = ref({});
/**
 * 监听 groupId 变化，重新建立 WebSocket 连接
 */
watch(
  () => selectedGroup.value.groupId,
  async (newGroupId, oldGroupId) => {
    if (newGroupId && newGroupId !== oldGroupId) {
      // console.log("📡 检验组变化，重新建立 WebSocket 连接");
      // console.log("旧 GroupId:", oldGroupId);
      // console.log("新 GroupId:", newGroupId);
      initWebSocket();
      getBusinessPermission();
      let codes = selectedGroup.value.groupType === "1" ? ["cgjy_012"] : ["wswjy_012"];
      let makeSureOrAudit = await getGroupDictList(codes, selectedGroup.value.groupId);
      makeSureOrAuditObj.value = makeSureOrAudit;
    } else if (!newGroupId) {
      tatMonitorCount.value = 0;
    }
  }
);

onMounted(async () => {
  window.addEventListener("resize", handleWindowResize);

  // 如果已经有选中的检验组，初始化 WebSocket
  if (selectedGroup.value.groupId) {
    initWebSocket();
    getBusinessPermission();
  }
});

/**
 * 组件卸载时关闭 WebSocket
 */
onUnmounted(() => {
  window.removeEventListener("resize", handleWindowResize);

  if (ws) {
    // console.log("🔌 关闭 WebSocket 连接");
    ws.close();
    ws = null;
  }
});
</script>

<style scoped lang="scss">
/* 样式已使用原子类 */
.btnDiv {
  position: relative;
  z-index: 10;
  height: 40px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #e7e7e7;
  background: #fff;
  box-shadow: 0 2px 6px 0 rgba(0, 0, 0, 0.08);
  box-sizing: border-box;
}
</style>
