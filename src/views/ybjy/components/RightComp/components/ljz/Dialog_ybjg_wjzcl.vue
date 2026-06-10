<template>
  <el-dialog v-model="dialogVisible" title="危急值处理" width="90%" :close-on-click-modal="false" @close="handleClose">
    <!-- 全局筛选条件：检验组和检验日期 -->
    <div class="flex items-center gap-4 mb-4">
      <div class="flex items-center gap-2">
        <span class="text-sm whitespace-nowrap">检验小组:</span>
        <el-select v-model="commonQueryForm.groupId" placeholder="请选择" clearable class="!w-[240px]">
          <el-option v-for="item in groupOptions" :key="item.id" :label="item.tname" :value="item.id" />
        </el-select>
      </div>

      <div class="flex items-center gap-2">
        <span class="text-sm whitespace-nowrap">检验日期:</span>
        <el-date-picker v-model="commonQueryForm.dateRange" type="daterange" range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期" value-format="YYYY-MM-DD" class="w-[280px]" />
      </div>

      <div class="ml-auto">
        <el-button type="primary" @click="handleQuery">查询</el-button>
      </div>
    </div>

    <el-tabs v-model="activeTab" class="h-full" @tab-change="changeTabItem">
      <!-- 危急值报告 Tab -->
      <el-tab-pane label="危急值报告" name="report" class="h-full">
        <div class="flex flex-col h-[600px]">
          <!-- Tab内部筛选条件：发送状态和处理状态 -->
          <div class="flex-shrink-0 p-4">
            <div class="flex items-center gap-6">
              <div class="flex items-center gap-2">
                <span class="text-sm">发送状态:</span>
                <el-radio-group v-model="reportQueryForm.isCriticalSent" @change="handleQuery">
                  <el-radio value="-1">全部</el-radio>
                  <el-radio value="0">未发送</el-radio>
                  <el-radio value="1">已发送</el-radio>
                </el-radio-group>
              </div>

              <div class="flex items-center gap-2">
                <span class="text-sm">处理状态:</span>
                <el-radio-group v-model="reportQueryForm.processStatus" @change="handleQuery">
                  <el-radio value="-1">全部</el-radio>
                  <el-radio value="1">已处理</el-radio>
                  <el-radio value="0">未处理</el-radio>
                </el-radio-group>
              </div>
            </div>
          </div>

          <!-- 表格 -->
          <div class="flex-1 overflow-hidden">
            <ShowTable
              ref="reportTableRef"
              :columns="reportColumns"
              :get-list-api="getReportListApi"
              :is-show-selection="true"
              :index-type="true"
              :pagination-is-show="true"
              :highlight-current-row="false"
              row-key="id"
              :reserve-selection="true"
              @handleSelectionChange="handleReportSelectionChange"
            />
          </div>
        </div>
      </el-tab-pane>

      <!-- 电话通知登记 Tab -->
      <el-tab-pane label="电话通知登记" name="phone" class="h-full">
        <div class="flex flex-col h-[600px]">
          <!-- Tab内部筛选条件：电话通知状态 -->
          <div class="flex-shrink-0 p-4">
            <div class="flex items-center gap-2">
              <span class="text-sm">电话通知状态:</span>
              <el-radio-group v-model="phoneQueryForm.telephoneNotificationStatus" @change="handleQuery">
                <el-radio value="-1">全部</el-radio>
                <el-radio value="0">未通知</el-radio>
                <el-radio value="1">通知成功</el-radio>
                <el-radio value="2">通知失败</el-radio>
              </el-radio-group>
            </div>
          </div>

          <!-- 表格 -->
          <div class="flex-1 overflow-hidden mb-4">
            <ShowTable ref="phoneTableRef" :columns="phoneColumns" :get-list-api="getPhoneListApi" :is-show-selection="true" :index-type="true" :pagination-is-show="true" row-key="id" :reserve-selection="true" @handleSelectionChange="handlePhoneSelectionChange" />
          </div>

          <!-- 底部表单 -->
          <div class="flex-shrink-0 border-t pt-4">
            <CustomForm ref="phoneDetailFormRef" :form-config="phoneDetailFormConfig" :form-data="phoneDetailForm" label-position="top" />
          </div>
        </div>
      </el-tab-pane>
    </el-tabs>

    <template #footer>
      <div class="flex justify-center gap-2">
        <template v-if="activeTab === 'report'">
          <el-button type="primary" @click="handleSubmit">危急值发送</el-button>
        </template>
        <template v-else>
          <el-button type="primary" @click="handleSubmit">电话通知登记</el-button>
        </template>
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, nextTick, watch } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import {
  //危急值处理
  ybjy_ty_xmcl_wjzList, //危急值报告列表
  ybjy_ty_xmcl_wjzSent, //危急值发送
  ybjy_ty_xmcl_dhtzList, //电话通知登记列表
  ybjy_ty_xmcl_dhtz,
  ybjy_ty_xmcl_wjzMicroList,
  ybjy_ty_xmcl_dhtzMicroList,
  ybjy_ty_xmcl_dhtzMicro,
  ybjy_ty_xmcl_wjzMicroSent //电话通知登记
} from "@/api/server/ybjy/ybjy_right_ljz";
import {
  getCurrentUserCheckGroup //获取当前用户检查小组
} from "@/api/server/ybjy/ybjy_left_yb.js";
defineOptions({
  name: "Dialog_ybjg_wjzcl"
});
const groupOptions = ref([]);
const dialogVisible = ref(false);
const activeTab = ref("report");
const reportTableRef = ref();
const phoneTableRef = ref();
const phoneDetailFormRef = ref();
const groupId = ref(null);
const groupType = ref(null);
const reportId = ref("");
const selectedReportRows = ref([]);
const selectedPhoneRow = ref(null);
const selectedSampleRows = ref([]);
const selectedRowIds = ref([]);
const syncingSelection = ref(false);
const selectionReady = ref(false);

// 统一提取当前勾选行 id，给两个表之间同步勾选状态使用
const getSelectedRowIds = (rows = []) => rows.map((item) => item?.id).filter((id) => id);

// 优先使用当前下拉选中的专业类型，取不到时再回退到打开弹窗时传入的类型
const currentSpcialtyType = computed(() => {
  const currentGroup = groupOptions.value.find((item) => item.id == commonQueryForm.groupId);
  return currentGroup?.spcialtyType || groupType.value || "1";
});

// 公共查询表单（检验组和检验日期）
const commonQueryForm = reactive({
  groupId: "", // 检验小组
  dateRange: [] // 检验日期
});

// 危急值报告查询表单（Tab内部筛选）
const reportQueryForm = reactive({
  isCriticalSent: "-1", // 发送状态
  processStatus: "-1" // 处理状态
});

// 危急值报告表格列配置
const reportColumns = computed(() => [
  { prop: "groupName", label: "检验小组", minWidth: 100 },
  { prop: "testTime", label: "检验日期", minWidth: 100 },
  { prop: "sampleNo", label: "样本号", minWidth: 100 },
  { prop: "detail", label: "详细信息", minWidth: 150 },
  { prop: "patientName", label: "姓名", minWidth: 80 },
  { prop: "patientSex", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 60 },
  { prop: "deptName", label: "申请科室", minWidth: 120 },
  { prop: "doctor", label: "申请医生", minWidth: 100 },
  { prop: "wardName", label: "病区", minWidth: 100 },
  { prop: "bedNo", label: "床号", minWidth: 80 },
  { prop: "visitNo", label: "就诊号", minWidth: 120 },
  { prop: "patientId", label: "登记号", minWidth: 120 },
  { prop: "barCode", label: "条码号", minWidth: 120 },
  { prop: "criticalTime", label: "报警时间", minWidth: 150 },
  { prop: "criticalSentTime", label: "发送时间", minWidth: 150 },
  { prop: "createByName", label: "发送人", minWidth: 100 },
  { prop: "isCriticalSentName", label: "发送状态", width: 100 },
  { prop: "telephoneNotificationStatusName", label: "电话通知", width: 100 },
  { prop: "telephoneNotificationTime", label: "电话通知时间", minWidth: 150 },
  { prop: "processStatusName", label: "处理状态", minWidth: 100 },
  { prop: "processTime", label: "处理时间", minWidth: 150 },
  { prop: "processComment", label: "处理意见", minWidth: 150 },
  { prop: "processUser", label: "处理人", minWidth: 100 }
]);

// 电话通知查询表单（Tab内部筛选）
const phoneQueryForm = reactive({
  telephoneNotificationStatus: "-1" // 电话通知状态：-1-全部；0-未通知；1-通知成功；2-通知失败
});

// 电话通知表格列配置
const phoneColumns = computed(() => [
  { prop: "groupName", label: "检验小组", minWidth: 100 },
  { prop: "testTime", label: "检验日期", minWidth: 100 },
  { prop: "sampleNo", label: "样本号", minWidth: 100 },
  { prop: "detail", label: "详细信息", minWidth: 150 },
  { prop: "patientName", label: "姓名", minWidth: 80 },
  { prop: "patientSex", label: "性别", width: 60 },
  { prop: "age", label: "年龄", width: 60 },
  { prop: "deptName", label: "申请科室", minWidth: 120 },
  { prop: "doctor", label: "申请医生", minWidth: 100 },
  { prop: "wardName", label: "病区", minWidth: 100 },
  { prop: "bedNo", label: "床号", minWidth: 80 },
  { prop: "visitNo", label: "就诊号", minWidth: 120 },
  { prop: "patientId", label: "登记号", minWidth: 120 },
  { prop: "barCode", label: "条码号", minWidth: 120 },
  { prop: "criticalTime", label: "报警时间", minWidth: 150 },
  { prop: "criticalSentTime", label: "发送时间", minWidth: 150 },
  { prop: "createByName", label: "发送人", minWidth: 100 },
  { prop: "isCriticalSentName", label: "发送状态", width: 100 },
  { prop: "telephoneNotificationStatusName", label: "电话通知", width: 100 },
  { prop: "telephoneNotificationTime", label: "电话通知时间", minWidth: 150 }
]);

// 电话通知详情表单
const phoneDetailForm = reactive({
  telephoneCaller: "", // 打电话人
  telephoneNotificationTime: "", // 电话通知时间
  telephoneRecipient: "", // 接电话人
  telephoneNumber: "", // 联系电话
  remark: "", // 备注
  telephoneNotificationStatus: "1" // 电话通知状态：1-通知成功；2-通知失败
});

// 电话通知详情表单配置
const phoneDetailFormConfig = computed(() => [
  {
    type: "input",
    label: "打电话人",
    prop: "telephoneCaller",
    span: 4,
    attrs: {
      placeholder: "请输入"
    },
    rules: [{ required: true, message: "请输入打电话人", trigger: "blur" }]
  },
  {
    type: "date",
    label: "打电话时间",
    prop: "telephoneNotificationTime",
    span: 4,
    attrs: {
      type: "datetime",
      placeholder: "选择日期",
      valueFormat: "YYYY-MM-DD HH:mm:ss",
      format: "YYYY-MM-DD HH:mm:ss"
    },
    rules: [{ required: true, message: "请选择打电话时间", trigger: "change" }]
  },
  {
    type: "input",
    label: "接电话人",
    prop: "telephoneRecipient",
    span: 4,
    attrs: {
      placeholder: "请输入"
    },
    rules: [{ required: true, message: "请输入接电话人", trigger: "blur" }]
  },
  {
    type: "input",
    label: "联系电话",
    prop: "telephoneNumber",
    span: 4,
    attrs: {
      placeholder: "请输入"
    },
    rules: [{ required: true, message: "请输入联系电话", trigger: "blur" }]
  },
  {
    type: "input",
    label: "备注",
    prop: "remark",
    span: 4,
    attrs: {
      placeholder: "请输入"
    }
  },
  {
    type: "select",
    label: "通知状态",
    prop: "telephoneNotificationStatus",
    span: 4,
    attrs: {
      placeholder: "请选择"
    },
    options: [
      { label: "通知成功", value: "1" },
      { label: "通知失败", value: "2" }
    ]
  }
]);

// 危急值报告列表API
const getReportListApi = (params) => {
  const queryParams = {
    groupId: commonQueryForm.groupId,
    startTime: commonQueryForm.dateRange?.[0] || "",
    endTime: commonQueryForm.dateRange?.[1] || "",
    reportId: reportId.value,
    ...(reportQueryForm.isCriticalSent !== "-1" && { isCriticalSent: reportQueryForm.isCriticalSent }),
    ...(reportQueryForm.processStatus !== "-1" && { processStatus: reportQueryForm.processStatus }),
    ...params
  };

  let api = null;

  // 1-常规；2-微生物
  if (currentSpcialtyType.value == "1") {
    api = ybjy_ty_xmcl_wjzList;
  } else if (currentSpcialtyType.value == "2") {
    api = ybjy_ty_xmcl_wjzMicroList;
  }

  return api(queryParams);
};

const focusReportRow = async (row) => {
  const tableRef = reportTableRef.value?.elTableRef;
  tableRef?.setCurrentRow?.(row || null);

  if (!row) {
    return;
  }

  await nextTick();
  const currentRow = tableRef?.$el?.querySelector(".el-table__body tbody .current-row");
  currentRow?.scrollIntoView?.({
    block: "center"
  });
};

// 根据共享 id 列表同步当前表格勾选，只处理当前页数据
const syncTableSelection = async (tableRef, selectedIds) => {
  await nextTick();
  const table = tableRef.value?.elTableRef;
  const tableData = tableRef.value?.tableData || [];
  if (!table?.clearSelection) return [];

  syncingSelection.value = true;
  try {
    table.clearSelection();

    const matchedRows = selectedIds.length ? tableData.filter((row) => selectedIds.some((id) => row.id == id)) : [];
    matchedRows.forEach((row) => {
      table.toggleRowSelection(row, true);
    });

    await nextTick();
    return matchedRows;
  } finally {
    syncingSelection.value = false;
  }
};

const syncReportSelection = async () => {
  await nextTick();
  const table = reportTableRef.value?.elTableRef;
  const tableData = reportTableRef.value?.tableData || [];
  if (!table?.clearSelection) return;

  syncingSelection.value = true;
  try {
    table.clearSelection();

    const matchedRows = selectionReady.value
      ? tableData.filter((row) => selectedRowIds.value.some((id) => row.id == id))
      : tableData.filter((row) => selectedSampleRows.value.some((item) => row.applyReportId == item?.id));

    matchedRows.forEach((row) => {
      table.toggleRowSelection(row, true);
    });

    if (!selectionReady.value && matchedRows.length) {
      selectedRowIds.value = getSelectedRowIds(matchedRows);
    }

    selectionReady.value = true;
    if (!matchedRows.length) {
      selectedReportRows.value = [];
      await focusReportRow(null);
      return;
    }

    selectedReportRows.value = matchedRows;
    await focusReportRow(matchedRows[0] || null);
  } finally {
    syncingSelection.value = false;
  }
};

const syncPhoneSelection = async () => {
  await syncTableSelection(phoneTableRef, selectedRowIds.value);
};

const handleReportSelectionChange = (rows) => {
  if (syncingSelection.value) return;
  selectionReady.value = true;
  selectedRowIds.value = getSelectedRowIds(rows);
  selectedReportRows.value = rows;
};

const handlePhoneSelectionChange = (rows) => {
  if (syncingSelection.value) return;
  selectionReady.value = true;
  selectedRowIds.value = getSelectedRowIds(rows);
};

watch(
  () => reportTableRef.value?.tableData,
  async () => {
    if (!dialogVisible.value || activeTab.value != "report") return;
    await syncReportSelection();
  },
  { deep: true }
);

watch(
  () => phoneTableRef.value?.tableData,
  async () => {
    if (!dialogVisible.value || activeTab.value != "phone") return;
    await syncPhoneSelection();
  },
  { deep: true }
);

// 电话通知列表API
const getPhoneListApi = (params) => {
  const queryParams = {
    groupId: commonQueryForm.groupId,
    startTime: commonQueryForm.dateRange?.[0] || "",
    endTime: commonQueryForm.dateRange?.[1] || "",
    ...(phoneQueryForm.telephoneNotificationStatus !== "-1" && { telephoneNotificationStatus: phoneQueryForm.telephoneNotificationStatus }),
    ...params
  };

  let api = null;
  // 1-常规；2-微生物
  if (currentSpcialtyType.value == "1") {
    api = ybjy_ty_xmcl_dhtzList;
  } else if (currentSpcialtyType.value == "2") {
    api = ybjy_ty_xmcl_dhtzMicroList;
  }

  return api(queryParams);
};
const changeTabItem = () => {
  handleQuery(false);
};
// 统一查询方法（根据当前 tab 调用对应的表格查询）
const handleQuery = async (reset = true) => {
  // 使用 nextTick + setTimeout 确保 DOM 更新和组件渲染完成
  await nextTick();
  if (activeTab.value == "report") {
    if (reportTableRef.value?.getList) {
      await reportTableRef.value.getList({}, reset);
      await syncReportSelection();
    } else {
      await syncReportSelection();
    }
  } else {
    await phoneTableRef.value?.getList({}, reset);
    await syncPhoneSelection();
  }
};

// 电话通知表格行选中
const handlePhoneRowSelect = (row) => {
  selectedPhoneRow.value = row;
  if (row) {
    // 填充底部表单数据
    Object.assign(phoneDetailForm, {
      telephoneCaller: row.telephoneCaller || "",
      telephoneNotificationTime: row.telephoneNotificationTime || "",
      telephoneRecipient: row.telephoneRecipient || "",
      telephoneNumber: row.telephoneNumber || "",
      remark: row.remark || "",
      telephoneNotificationStatus: row.telephoneNotificationStatus || "1"
    });
  }
};

// 提交
const handleSubmit = async () => {
  if (activeTab.value == "phone") {
    // 电话通知登记 获取phoneTableRef勾选的行
    const selectedRows = phoneTableRef.value?.elTableRef?.getSelectionRows?.() || [];
    if (!selectedRows.length) {
      ElMessage.warning("请勾选要登记的危急值电话通知记录");
      return;
    }

    // 表单验证
    const valid = await phoneDetailFormRef.value?.validate().catch(() => false);
    if (!valid) {
      return;
    }

    try {
      const submitData = {
        ids: selectedRows.map((row) => row.id),
        telephoneNotificationTime: phoneDetailForm.telephoneNotificationTime,
        telephoneRecipient: phoneDetailForm.telephoneRecipient,
        telephoneNumber: phoneDetailForm.telephoneNumber,
        telephoneCaller: phoneDetailForm.telephoneCaller,
        remark: phoneDetailForm.remark,
        telephoneNotificationStatus: phoneDetailForm.telephoneNotificationStatus // 1-通知成功；2-通知失败
      };

      let api = null;
      if (currentSpcialtyType.value == "1") {
        api = ybjy_ty_xmcl_dhtz;
      } else if (currentSpcialtyType.value == "2") {
        api = ybjy_ty_xmcl_dhtzMicro;
      }
      const res = await api(submitData);
      if (res.code == 200) {
        ElMessage.success("电话通知登记成功");
        // 刷新列表
        phoneTableRef.value?.getList({}, false);
        // 清空表单
        Object.assign(phoneDetailForm, {
          telephoneCaller: "",
          telephoneNotificationTime: "",
          telephoneRecipient: "",
          telephoneNumber: "",
          remark: "",
          telephoneNotificationStatus: "1"
        });
        selectedPhoneRow.value = null;
      } else {
        ElMessage.error(res.message || "登记失败");
      }
    } catch (error) {
      console.error("电话通知登记失败:", error);
      ElMessage.error(error?.message || "登记失败");
    }
  } else {
    // 危急值发送
    const selectedRows = reportTableRef.value?.elTableRef?.getSelectionRows?.() || [];
    if (!selectedRows.length) {
      ElMessage.warning("请选择要发送的危急值记录");
      return;
    }

    try {
      const ids = selectedRows.map((row) => row.id);
      let api = null;
      // 1-常规；2-微生物
      if (currentSpcialtyType.value == "1") {
        api = ybjy_ty_xmcl_wjzSent;
      } else if (currentSpcialtyType.value == "2") {
        api = ybjy_ty_xmcl_wjzMicroSent;
      }
      const res = await api({ ids });
      if (res.code == 200) {
        ElMessage.success("危急值发送成功");
        // 刷新列表
        reportTableRef.value?.getList({}, false);
      }
    } catch (error) {
      console.error("危急值发送失败:", error);
    }
  }
};

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false;
  reportTableRef.value?.elTableRef?.clearSelection?.();
  reportTableRef.value?.elTableRef?.setCurrentRow?.(null);
  phoneTableRef.value?.elTableRef?.clearSelection?.();
  selectedReportRows.value = [];
  selectedPhoneRow.value = null;
  selectedSampleRows.value = [];
  selectedRowIds.value = [];
  syncingSelection.value = false;
  selectionReady.value = false;
  // 重置表单
  Object.assign(commonQueryForm, {
    groupId: "",
    dateRange: []
  });
  Object.assign(reportQueryForm, {
    isCriticalSent: "-1",
    processStatus: "-1"
  });
  Object.assign(phoneQueryForm, {
    telephoneNotificationStatus: "-1"
  });
  Object.assign(phoneDetailForm, {
    telephoneCaller: "",
    telephoneNotificationTime: "",
    telephoneRecipient: "",
    telephoneNumber: "",
    remark: "",
    telephoneNotificationStatus: "1" // 默认为通知成功
  });
  reportId.value = "";
};

// 打开弹窗
const open = async (gId, gType, sampleRows = [], reportIdValue = "") => {
  groupId.value = gId;
  groupType.value = gType;
  selectedSampleRows.value = Array.isArray(sampleRows) ? sampleRows : [];
  selectedRowIds.value = [];
  selectionReady.value = false;
  reportId.value = reportIdValue;
  dialogVisible.value = true;
  activeTab.value = "report";
  await getGroupList();
  commonQueryForm.groupId = gId;
  // 加载数据
  setTimeout(async () => {
    if (reportTableRef.value?.getList) {
      await reportTableRef.value.getList({}, true);
      await syncReportSelection();
    }
  }, 100);
};
const getGroupList = async () => {
  const res = await getCurrentUserCheckGroup({ status: 1 });
  groupOptions.value = res.data;
};
defineExpose({
  open
});
</script>

<style scoped lang="scss">
:deep(.el-dialog__body) {
  padding: 10px 20px;
}

:deep(.el-tabs__content) {
  height: 100%;
}

:deep(.el-tab-pane) {
  height: 100%;
}
</style>
