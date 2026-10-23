<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-06 10:15:00
 * @Description: 未采样列表页面
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <!-- 顶部筛选区域 -->
    <div class="flex items-center gap-[12px] flex-wrap bg-[#F3F4F6] px-[12px] py-[8px]">
      <!-- 左侧筛选条件：下拉选择和日期变更时自动查询 -->
      <el-input v-model="query.barCode" placeholder="请输入条码号" clearable class="w-[150px]" @keyup.enter="handleSearch" />

      <el-select v-model="query.dateType" placeholder="检验日期" clearable class="w-[150px]" @change="handleSearch">
        <el-option label="申请日期" value="1"></el-option>
        <el-option label="检验日期" value="2"></el-option>
        <el-option label="核收日期" value="3"></el-option>
        <el-option label="审核日期" value="4"></el-option>
      </el-select>

      <div class="w-[250px]">
        <el-date-picker
          v-model="query.dateRange"
          type="datetimerange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          class="!w-[250px]"
          :default-time="[dayjs().format('YYYY-MM-DD 00:00:00'), dayjs().format('YYYY-MM-DD 23:59:59')]"
          @change="handleSearch"
        />
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600 flex-shrink-0">送检机构</span>
        <searchSelectVal v-model="query.externalOrgId" placeholder="请选择送检机构" :httpFn="getPrganizationPage" :sendData="{ status: 1 }" label="orgName" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" class="!w-[150px] ml-2" @change="handleSearch" />
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600 flex-shrink-0">检测机构</span>
        <searchSelectVal v-model="query.inspectionOrgId" placeholder="请选择检测机构" :httpFn="getPrganizationPage" :sendData="{ status: 1 }" label="orgName" value="id" listName="records" pageSizeKey="pageSize" pageKey="pageNum" :includeKeyword="true" class="!w-[150px] ml-2" @change="handleSearch" />
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600">科室</span>
        <el-select v-model="query.applyDeptId" placeholder="请选择科室" class="w-[150px] ml-2" clearable @change="handleSearch">
          <el-option v-for="(item, index) in dicts.dept" :key="index" :label="item.name" :value="item.value" />
        </el-select>
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600">患者搜索</span>
        <el-input v-model="query.keyword" placeholder="请输入姓名/就诊号" class="w-[150px] ml-2" clearable></el-input>
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600">打印状态</span>
        <el-select v-model="query.isPrinted" placeholder="请选择" class="w-[150px] ml-2" clearable value-on-clear="" @change="handleSearch">
          <el-option label="全部" value=""></el-option>
          <el-option label="未打印" value="0"></el-option>
          <el-option label="已打印" value="1"></el-option>
        </el-select>
      </div>

      <div class="flex items-center">
        <span class="text-sm text-gray-600">样本状态</span>
        <el-select v-model="query.status" placeholder="请选择" class="w-[150px] ml-2" clearable value-on-clear="" @change="handleSearch">
          <el-option v-for="item in fixedDicts.LabApplyStatus" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
      </div>

      <el-button type="primary" @click="handleSearch">查询</el-button>
      <el-button @click="handleReset" class="!m-0">重置</el-button>
      <el-button @click="handleOpenLzrz" class="!m-0">流转日志</el-button>
      <el-button @click="handleTransferOrder" class="!m-0">转运单</el-button>
      <el-button @click="handleImagePrint" class="!m-0">批量打印</el-button>
      <el-button @click="handlePrintReport" class="!m-0">查看报告单</el-button>
    </div>

    <!-- 流程步骤-->
    <lzrz-steps :id="labApplyId" :report-id="reportId"></lzrz-steps>

    <!-- 表格区域 -->
    <div class="flex-1 overflow-hidden p-[12px]">
      <div class="h-full w-full flex gap-[12px]">
        <div class="flex-1 min-w-0 h-full">
          <ShowTable ref="tableRef" :indexType="false" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" :is-show-selection="true" :selection-width="28" :row-style="getRowStyle" @handleSelectionChange="handleSelectionChange" @handleCurrentChange="handleCurrentChange">
            <template #status="{ row }">
              <el-tag effect="plain" :type="statusTypeMap[row.status]">{{ row.status }}</el-tag>
            </template>
            <template #urgentFlag="{ row }">
              <el-tag type="danger" effect="dark" v-if="row.urgentFlag" size="small">急</el-tag>
              <span v-else></span>
            </template>
          </ShowTable>
        </div>
        <div class="trace-panel w-[655px] h-full overflow-hidden flex flex-col">
          <el-scrollbar class="h-full">
            <div class="trace-panel__content">
              <template v-if="showRightEmpty">
                <div class="trace-empty">
                  <el-empty :description="rightEmptyDescription" />
                </div>
              </template>
              <template v-else>
                <div class="trace-table">
                  <div class="trace-table__row trace-table__row--header">
                    <div class="trace-table__cell">检验项目名称</div>
                    <div class="trace-table__cell">检验项目简称</div>
                    <div class="trace-table__cell">检验项目状态</div>
                  </div>
                  <div v-for="item in detailList" :key="item.id || item.itemId || item.itemName" class="trace-table__row">
                    <div class="trace-table__cell">{{ item.itemName }}</div>
                    <div class="trace-table__cell">{{ item.itemShortName }}</div>
                    <div class="trace-table__cell">{{ item.itemStatus }}</div>
                  </div>
                </div>

                <div class="trace-timeline">
                  <div class="trace-timeline__header">
                    <div class="trace-timeline__title">标本流转时间轴</div>
                    <div class="trace-timeline__sample-info">{{ currentRow.patientName }}-{{ currentRow.labApplyItem }}-{{ currentRow.barCode }}</div>
                  </div>
                  <template v-if="timelineList.length">
                    <div class="trace-timeline__list">
                      <div v-for="(item, index) in timelineList" :key="`${item.type}-${index}`" class="trace-timeline__item">
                        <div class="trace-timeline__head">
                          <div class="trace-timeline__icon" :class="`trace-timeline__icon--${item.type}`">
                            <span v-if="item.type == 'normal'" class="trace-timeline__icon-check"></span>
                            <span v-else class="trace-timeline__icon-text">!</span>
                          </div>
                          <div v-if="index < timelineList.length - 1" class="trace-timeline__line" :class="`trace-timeline__line--${item.type}`"></div>
                        </div>

                        <div class="trace-timeline__content">
                          <div class="trace-timeline__meta">
                            <div class="trace-timeline__label-box">
                              <div class="trace-timeline__label">{{ item.label }}</div>
                              <div class="trace-timeline__time">{{ item.time }}</div>
                            </div>
                            <div class="trace-timeline__progress-box">
                              <div class="trace-timeline__progress-text">{{ item.durationText }}</div>
                              <div class="trace-timeline__progress-track">
                                <div class="trace-timeline__progress-value" :class="`trace-timeline__progress-value--${item.type}`" :style="{ width: item.progressWidth }"></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </template>
                  <template v-else>
                    <div class="trace-timeline__empty">
                      <el-empty description="暂无时间轴数据" />
                    </div>
                  </template>
                </div>
              </template>
            </div>
          </el-scrollbar>
        </div>
      </div>
    </div>

    <!-- 流转日志弹窗 -->
    <LzrzDialog ref="lzrzDialogRef"></LzrzDialog>

    <!-- PDF 预览弹窗 -->
    <PdfPreviewDialog ref="pdfPreviewRef" />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
import dayjs from "dayjs";
import { useBusinessPermission } from "@/hooks/useDicts";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import LzrzSteps from "@/views/bgsz/components/lzrz-steps.vue";
import LzrzDialog from "./components/lzrz_dialog.vue";
import { getLabApplyItemDetail, getSampleList, getTatMonitorNode } from "@/api/server/bgsz/bgsz.js";
import { getPrganizationPage } from "@/api/server/xtsz/jcsjsz/jggl.js";
import PdfPreviewDialog from "@/components/PdfPreviewDialog/index.vue";

const labApplyId = ref();
const reportId = ref("");
const currentRow = ref(null);
const lzrzDialogRef = ref();

const { businessPermission } = useBusinessPermission([
  "qcl_001", //确认条码
  "qcl_006" //是否启用打印回执单功能
]);

const { dicts } = useDicts([
  "dept", //科室
  "visitType",
  "age_unit",
  "gender"
]);

const { fixedDicts } = useFixedDicts([
  "LabApplyStatus" //样本状态枚举
]);

const tableRef = ref();
const selectedRows = ref([]);
const pdfPreviewRef = ref(); // PDF 预览弹窗引用

const query = ref({
  barCode: "",
  dateType: "",
  dateRange: [dayjs().subtract(2, "day").format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认最近3天
  externalOrgId: "",
  inspectionOrgId: "",
  applyDeptId: "",
  keyword: "",
  isPrinted: "",
  status: ""
});

// 报告示踪页面状态标签颜色映射
const statusTypeMap = {
  已内送: "warning",
  审核: "success",
  检验中: "warning",
  未采样: "primary"
};

// 按当前页状态文案计算列宽，保留标签左右边距 20px、单元格左右边距 12px 和边框空间
const statusColumnWidth = computed(() => {
  if (!tableRef.value) return 80;
  const context = document.createElement("canvas").getContext("2d");
  context.font = `12px ${getComputedStyle(tableRef.value.$el).fontFamily}`;
  let width = 70;
  tableRef.value.tableData.forEach((row) => {
    width = Math.max(width, Math.ceil(context.measureText(row.status).width) + 34);
  });
  return width;
});

// 样本状态动态适配文案，其余短内容列保持紧凑宽度
const columns = computed(() => [
  { prop: "status", label: "样本状态", width: statusColumnWidth.value }, // 对应 status5
  { prop: "visitNo", label: "就诊号", minWidth: 160 }, // 对应 visitNo
  { prop: "bedNo", label: "床号", width: 48 }, // 对应 bedNo
  { prop: "patientName", label: "姓名", minWidth: 200 }, // 对应 patientName
  { prop: "patientSex", label: "性别", width: 40, format: (row) => dicts.value.gender?.find((item) => item.value == row.patientSex)?.name || "" }, // 对应 patientSex
  { prop: "age", label: "年龄", width: 40, format: (row) => (row.age && row.ageUnit ? `${row.age}${dicts.value.age_unit?.find((item) => item.value == row.ageUnit)?.name || ""}` : "") }, // 对应 age
  { prop: "sampleGroupName", label: "检验类型", minWidth: 120 }, // 对应 sampleGroupName
  { prop: "sampleType", label: "样本类型", minWidth: 100 }, // 对应 sampleType
  { prop: "barCode", label: "条码号", minWidth: 140 }, // 对应 barCode
  { prop: "urgentFlag", label: "急", width: 36 }, // 对应 urgentFlag（加急标识）
  { prop: "labApplyItem", label: "申请项目", minWidth: 200, showOverflowTooltip: true }, // 对应 labApplyItem
  { prop: "testGroupName", label: "检验组", minWidth: 100 }, //
  { prop: "finalReviewTime", label: "报告时间", minWidth: 160 }, // 对应 finalReviewTime
  { prop: "acceptTime", label: "核收时间", minWidth: 160 }, // 对应 acceptTime
  { prop: "inspectionTime", label: "检验时间", minWidth: 160 }, // 对应 inspectionTime
  { prop: "inspectTime", label: "送检时间", minWidth: 160 }, // 对应 inspectTime
  { prop: "externalOrgName", label: "送检机构", minWidth: 160 }, // 对应 externalOrgName
  { prop: "inspectionOrgName", label: "检测机构", minWidth: 160 }, // 对应 inspectionOrgName
  { prop: "orderTime", label: "申请时间", minWidth: 160 }, // 申请时间 对应 orderTime
  { prop: "applyDeptName", label: "申请科室", minWidth: 90 }, // 对应 applyDeptName
  { prop: "applyUserName", label: "申请医生", minWidth: 160 }, // 对应 applyUserName
  { prop: "applyCode", label: "申请单号", minWidth: 180 }, // 对应 applyCode
  { prop: "visitType", label: "病人类型", minWidth: 80, format: (row) => dicts.value.visitType?.find((item) => item.value == row.visitType)?.name || "" }, // 对应 visitType
  { prop: "wardName", label: "病区", minWidth: 120 }, // 对应 wardName
  { prop: "phone", label: "联系电话", minWidth: 120 }, // 对应 phone
  { prop: "diagnosis", label: "诊断", minWidth: 120 } // 对应 diagnosis
]);

const detailList = ref([]);
const timelineList = ref([]);

/**
 * 右侧是否显示空状态
 */
const showRightEmpty = computed(() => !detailList.value.length && !timelineList.value.length);

/**
 * 右侧空状态提示文案
 */
const rightEmptyDescription = computed(() => (labApplyId.value ? "暂无数据" : "请选择左侧记录"));

/**
 * 清空右侧详情数据
 */
const clearRightDetail = () => {
  detailList.value = [];
  timelineList.value = [];
};

/**
 * 计算时间轴进度宽度
 */
const getProgressWidth = (actualMinutes, planMinutes) => {
  if (!planMinutes) {
    return "0%";
  }
  const percent = Math.max((actualMinutes / planMinutes) * 100, 0);
  return `${Math.min(percent, 100)}%`;
};

/**
 * 计算时间轴节点状态
 */
const getTimelineType = (actualMinutes, planMinutes) => {
  if (!planMinutes || actualMinutes <= planMinutes) {
    return "normal";
  }
  return actualMinutes > planMinutes ? "danger" : "warning";
};

/**
 * 根据接口状态计算时间轴节点状态
 */
const getTimelineTypeByStatus = (status, actualMinutes, planMinutes) => {
  const statusMap = {
    1: "normal",
    2: "warning",
    3: "danger"
  };
  return statusMap[status] || getTimelineType(actualMinutes, planMinutes);
};

/**
 * 加载右侧详情数据
 */
const loadRightDetail = async (currentLabApplyId, currentReportId) => {
  if (!currentLabApplyId) {
    clearRightDetail();
    return;
  }
  // 右上项目表格接口返回数组，直接按列表渲染
  const detailRes = await getLabApplyItemDetail({
    labApplyId: currentLabApplyId,
    reportId: currentReportId
  });
  detailList.value = (detailRes.data || []).map((item) => ({
    ...item,
    itemName: item.itemName || "",
    itemShortName: item.itemShortName || "",
    itemStatus: item.itemStatus || ""
  }));

  if (!currentReportId) {
    timelineList.value = [];
    return;
  }
  const res = await getTatMonitorNode({
    reportId: currentReportId
  });
  timelineList.value = (res.data || []).map((item) => {
    const actualMinutes = Number(item.actualMinutes) || 0;
    const planMinutes = Number(item.planMinutes) || 0;
    return {
      label: item.nodeName || "",
      time: item.nodeTime || "",
      durationText: `实际 ${actualMinutes}min / 计划 ${planMinutes}min`,
      progressWidth: getProgressWidth(actualMinutes, planMinutes),
      type: getTimelineTypeByStatus(item.status, actualMinutes, planMinutes)
    };
  });
};

// 行样式函数 - 根据状态设置整行样式
const getRowStyle = ({ row }) => {};

// 获取列表数据
const getListApi = (params) => {
  return getSampleList({
    ...params,
    ...query.value,
    startTime: query.value.dateRange?.[0],
    stopTime: query.value.dateRange?.[1],
    dateRange: null
  });
};

// 左侧当前行切换时，保留流转步骤所需的当前样本标识
const handleCurrentChange = (row) => {
  currentRow.value = row;
  if (!row) {
    labApplyId.value = "";
    reportId.value = "";
    clearRightDetail();
    return;
  }
  labApplyId.value = row.id;
  reportId.value = row.reportId || "";
  loadRightDetail(labApplyId.value, reportId.value);
};

const handleOpenLzrz = () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条样本数据");
    return;
  }
  lzrzDialogRef.value.open(currentRow.value);
};

// 查询
const handleSearch = async () => {
  await tableRef.value?.getList({}, true);
  currentRow.value = null;
  labApplyId.value = "";
  reportId.value = "";
  clearRightDetail();

  // 如果没有选中任何行，默认选中第一行
  if (tableRef.value && !labApplyId.value) {
    const tableData = tableRef.value.tableData;
    if (tableData && tableData.length > 0) {
      tableRef.value.$refs.elTableRef?.setCurrentRow(tableData[0]);
    }
  }
};

// 重置查询条件
const handleReset = () => {
  Object.assign(query.value, {
    barCode: "",
    dateType: "",
    dateRange: [dayjs().subtract(2, "day").format("YYYY-MM-DD 00:00:00"), dayjs().format("YYYY-MM-DD 23:59:59")], //默认最近3天
    externalOrgId: "",
    inspectionOrgId: "",
    applyDeptId: "",
    keyword: "",
    isPrinted: "",
    status: ""
  });
  handleSearch();
};

// 选择变化
const handleSelectionChange = (selection) => {
  selectedRows.value = selection;
};

/**
 * 转运单按钮
 */
const handleTransferOrder = () => {
  ElMessage.warning("转运单功能暂未接入");
};

/**
 * 打印按钮 - 批量打印 PDF
 */
const handleImagePrint = () => {
  if (!selectedRows.value?.length) {
    ElMessage.warning("请选择要打印的数据");
    return;
  }

  // 从选中的行数据中提取报告 URL（PDF 链接）
  const pdfUrls = selectedRows.value.map((row) => row.printReportUrl).filter((url) => url); // 过滤空值

  if (!pdfUrls.length) {
    ElMessage.warning("选中数据中没有可打印的报告");
    return;
  }

  // 交由预览组件自动合并多份 PDF，并在预览窗口内提供打印按钮
  pdfPreviewRef.value?.open({
    pdfUrls,
    reportIds: selectedRows.value.map((row) => row.reportId).filter((id) => id),
    title: pdfUrls.length == 1 ? "报告预览" : `报告预览（共 ${pdfUrls.length} 份）`,
    showPrintBtn: true
  });
};

/**
 * 报告单按钮 - 预览报告 PDF
 */
const handlePrintReport = () => {
  if (!selectedRows.value?.length) {
    ElMessage.warning("请选择要预览的数据");
    return;
  }

  if (selectedRows.value.length > 1) {
    ElMessage.warning("报告预览只能选择单条数据，请重新选择");
    return;
  }

  const selectedRow = selectedRows.value[0];
  const pdfUrl = selectedRow.printReportUrl;

  if (!pdfUrl) {
    ElMessage.warning("选中数据中没有可预览的报告");
    return;
  }

  // 使用样本检验同款 PDF 预览组件
  pdfPreviewRef.value?.open({
    pdfUrl,
    reportId: selectedRow.reportId,
    title: "报告单预览",
    showPrintBtn: true
  });
};

// 组件挂载时加载数据
onMounted(() => {
  handleSearch();
});
</script>

<style scoped lang="scss">
.trace-panel {
  border: 1px solid #e7e7e7;
  border-radius: 4px;
  background: #fff;
}

.trace-panel__content {
  min-height: 100%;
  display: flex;
  flex-direction: column;
}

.trace-empty {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.trace-table {
  border-bottom: 1px solid #e7e7e7;
}

.trace-table__row {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
}

.trace-table__row--header {
  background: #f3f3f3;
}

.trace-table__cell {
  min-height: 40px;
  padding: 9px 12px;
  border-right: 1px solid #e7e7e7;
  border-bottom: 1px solid #e7e7e7;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC";
  font-size: 14px;
  line-height: 22px;
  word-break: break-word;
}

.trace-table__row--header .trace-table__cell {
  font-weight: 600;
}

.trace-table__cell:last-child {
  border-right: 0;
}

.trace-timeline {
  padding: 20px 12px 12px;
}

.trace-timeline__header {
  display: flex;
  align-items: center;
  gap: 16px;
  min-width: 0;
  margin-bottom: 24px;
}

.trace-timeline__title {
  color: #333;
  font-family: "PingFang SC";
  font-size: 18px;
  font-weight: 600;
  line-height: 20px;
}

.trace-timeline__sample-info {
  min-width: 0;
  overflow: hidden;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC";
  font-size: 14px;
  line-height: 22px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.trace-timeline__list {
  padding: 0 16px;
}

.trace-timeline__empty {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px 0 8px;
}

.trace-timeline__item {
  display: flex;
  gap: 16px;
  align-items: stretch;
}

.trace-timeline__head {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 4px;
}

.trace-timeline__icon {
  position: relative;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.trace-timeline__icon--normal {
  border: 2px solid #0052d9;
}

.trace-timeline__icon--warning {
  border: 2px solid #e37318;
}

.trace-timeline__icon--danger {
  border: 2px solid #d54941;
}

.trace-timeline__icon-check {
  width: 9px;
  height: 5px;
  border-left: 2px solid #0052d9;
  border-bottom: 2px solid #0052d9;
  transform: rotate(-45deg) translateY(-1px);
}

.trace-timeline__icon-text {
  font-family: "PingFang SC";
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
}

.trace-timeline__icon--warning .trace-timeline__icon-text {
  color: #e37318;
}

.trace-timeline__icon--danger .trace-timeline__icon-text {
  color: #d54941;
}

.trace-timeline__line {
  width: 2px;
  flex: 1;
  margin-top: 8px;
}

.trace-timeline__line--normal {
  background: #0052d9;
}

.trace-timeline__line--warning {
  background: #e37318;
}

.trace-timeline__line--danger {
  background: #d54941;
}

.trace-timeline__content {
  flex: 1;
  min-width: 0;
}

.trace-timeline__meta {
  display: flex;
  gap: 40px;
}

.trace-timeline__label-box {
  width: 120px;
  padding-top: 4px;
  padding-bottom: 24px;
  flex-shrink: 0;
}

.trace-timeline__label {
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC";
  font-size: 16px;
  font-weight: 600;
  line-height: 24px;
}

.trace-timeline__time {
  margin-top: 4px;
  color: rgba(0, 0, 0, 0.6);
  font-family: "PingFang SC";
  font-size: 14px;
  line-height: 22px;
}

.trace-timeline__progress-box {
  flex: 1;
  min-width: 0;
  padding-top: 4px;
  padding-bottom: 30px;
}

.trace-timeline__progress-text {
  margin-bottom: 8px;
  color: rgba(0, 0, 0, 0.9);
  font-family: "PingFang SC";
  font-size: 14px;
  line-height: 22px;
}

.trace-timeline__progress-track {
  width: 100%;
  height: 12px;
  border-radius: 14px;
  background: #e7e7e7;
  overflow: hidden;
}

.trace-timeline__progress-value {
  height: 100%;
  border-radius: 14px;
}

.trace-timeline__progress-value--normal {
  background: linear-gradient(90deg, #0052d9 0%, #a9defa 100%);
}

.trace-timeline__progress-value--warning {
  background: linear-gradient(90deg, #e37318 0%, #ffba81 100%);
}

.trace-timeline__progress-value--danger {
  background: linear-gradient(90deg, #d54941 0%, #ff776f 96.154%);
}
</style>
