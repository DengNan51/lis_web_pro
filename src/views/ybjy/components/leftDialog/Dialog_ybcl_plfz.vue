<script setup>
import { computed, reactive, ref, watch } from "vue";
import { Search } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import CustomForm from "@/components/CustomForm/index.vue";
import ShowTable from "@/components/showTable/index.vue";
import { getCurrentUserCheckGroup, ybjy_left_batchCopyProjectQuery, ybjy_left_batchCopyQuery, ybjy_left_batchCopySave } from "@/api/server/ybjy/ybjy_left_yb.js";

const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  }
});
const emit = defineEmits(["refresh"]);

const visible = ref(false);
const tableRef = ref();
const dialogData = ref(null);
const selectedCopyContent = ref("");
const selectedProjectOptions = ref([]);
const saveLoading = ref(false);
/**
 * 计算说明：获取默认日期
 */
const getDefaultDate = () => {
  return dayjs().format("YYYY-MM-DD");
};

/**
 * 计算说明：复制规则表单默认值
 */
const getDefaultRuleForm = () => {
  return {
    sourceDate: getDefaultDate(),
    sourceGroup: "",
    sourceSampleRange: "",
    targetDate: getDefaultDate(),
    targetGroup: "",
    targetSampleRange: "",
    copyProjectIds: []
  };
};

/**
 * 计算说明：处理信息表单默认值
 */
const getDefaultProcessForm = () => {
  return {
    reason: "",
    operator: "",
    operatorName: "",
    password: ""
  };
};

const ruleForm = reactive(getDefaultRuleForm());
const processForm = reactive(getDefaultProcessForm());

const copyContentOptions = ref([
  { label: "样本信息", value: 1 },
  { label: "检验项目+检验结果", value: 2 },
  { label: "样本信息+检验项目+检验结果", value: 3 },
  { label: "样本信息+检验项目", value: 4 },
  { label: "检验项目+检验结果+图形结果", value: 5 },
  { label: "样本信息+检验项目+检验结果+图形结果", value: 6 },
  { label: "选择项目结果", value: 7 }
]);

const sampleInfoCopyOptions = ref([
  { label: "不复制临床诊断", value: 1, checked: false },
  { label: "不复制条码号", value: 2, checked: false, disabled: true },
  { label: "不复制就诊号", value: 3, checked: false },
  { label: "覆盖目标样本已存在的项目结果", value: 4, checked: false },
  { label: "删除原样本", value: 5, checked: false },
  { label: "删除原样本结果", value: 6, checked: false },
  { label: "不复制样本类型", value: 7, checked: false }
]);

const groupOptions = ref([]);

const reasonTypeOptions = ref([{ label: "请选择", value: "" }]);

/**
 * 计算说明：读取当前登录用户
 */
const getCurrentUser = () => {
  let userInfo = {};
  try {
    userInfo = JSON.parse(localStorage.getItem("user-info") || "{}");
  } catch (error) {
    userInfo = {};
  }
  const userData = userInfo?.data || {};
  const userCode = userData.userCode ?? userData.code ?? userData.username ?? "";
  const userName = userData.name ?? userData.nickname ?? userData.username ?? "";
  return {
    id: userData.user_id ?? userData.userId ?? userData.id ?? "",
    name: userName,
    displayName: userCode && userName ? `${userCode} ${userName}` : userCode || userName
  };
};

/**
 * 计算说明：复制规则表单配置
 */
const ruleFormConfig = computed(() => {
  return [
    {
      type: "slot",
      prop: "sourceRule",
      label: "原样本号",
      span: 24,
      labelPosition: "left"
    },
    {
      type: "slot",
      prop: "targetRule",
      label: "目标样本号",
      span: 24,
      labelPosition: "left"
    },
    {
      type: "search-select-val",
      label: "项目选择",
      span: 24,
      prop: "copyProjectIds",
      labelPosition: "left",
      attrs: () => ({
        placeholder: "请选择",
        clearable: true,
        multiple: true,
        collapseTags: true,
        collapseTagsTooltip: true,
        maxCollapseTags: 8,
        httpFn: getProjectList,
        sendData: getBatchCopyProjectQueryParams(),
        label: "itemName",
        value: "itemId",
        defaults: selectedProjectOptions.value,
        listName: "list",
        pageSizeKey: "pageSize",
        pageKey: "pageNum",
        keywordName: "keyword",
        includeKeyword: true,
        disabled: isMultipleSourceSampleRange.value
      }),
      events: {
        change: (val, items) => {
          selectedProjectOptions.value = items || [];
        }
      }
    }
  ];
});

/**
 * 计算说明：处理信息表单配置
 */
const processFormConfig = computed(() => {
  return [
    {
      type: "input",
      label: "原因",
      span: 24,
      prop: "reason",
      labelPosition: "left",
      attrs: { type: "textarea", rows: 4, placeholder: "请输入" }
    },
    {
      type: "input",
      label: "操作人",
      span: 24,
      prop: "operatorName",
      labelPosition: "left",
      attrs: {
        readonly: true,
        placeholder: "当前用户"
      }
    },
    {
      type: "input",
      label: "密码",
      span: 24,
      prop: "password",
      labelPosition: "left",
      attrs: { showPassword: true }
    }
  ];
});

const tableData = ref([]);

const tableColumns = [
  { prop: "statusName", label: "状态", minWidth: 110 },
  {
    label: "原样本号",
    children: [
      { prop: "checkTime", label: "检验时间", minWidth: 130 },
      { prop: "groupName", label: "小组", minWidth: 120 },
      { prop: "sampleNo", label: "样本号", minWidth: 120 }
    ]
  },
  {
    label: "新样本号",
    children: [
      { prop: "targetCheckTime", label: "检验时间", minWidth: 130 },
      { prop: "targetGroupName", label: "小组", minWidth: 120 },
      { prop: "targetSampleNo", label: "样本号", minWidth: 120 }
    ]
  },
  { prop: "name", label: "姓名", minWidth: 120 },
  { prop: "patientSexStr", label: "性别", minWidth: 120 },
  { prop: "ageStr", label: "年龄", minWidth: 80 }
];

/**
 * 右侧样本信息复制选项
 */
const sampleInfoOptions = computed(() => {
  return sampleInfoCopyOptions.value;
});

/**
 * 计算说明：判断原样本号范围是否为多个样本
 */
const isMultipleSourceSampleRange = computed(() => {
  if (!ruleForm.sourceSampleRange || !isValidSampleRange(ruleForm.sourceSampleRange)) {
    return false;
  }
  return getSampleRangeList(ruleForm.sourceSampleRange).length > 1;
});

/**
 * 重置复制内容和样本信息复制选项
 */
const resetCopyOptions = () => {
  selectedCopyContent.value = 3;
  sampleInfoCopyOptions.value.forEach((item) => {
    item.checked = item.value == 2 || item.value == 3;
  });
};

/**
 * 计算说明：应用默认检验组
 */
const applyDefaultGroups = () => {
  if (!groupOptions.value.length) {
    return;
  }
  const currentGroup = groupOptions.value.find((item) => item.value == props.groupId);
  const defaultGroupValue = currentGroup?.value || groupOptions.value[0]?.value || "";
  if (!ruleForm.sourceGroup) {
    ruleForm.sourceGroup = defaultGroupValue;
  }
  if (!ruleForm.targetGroup) {
    ruleForm.targetGroup = defaultGroupValue;
  }
};

/**
 * 获取当前用户检验组
 */
const loadGroupOptions = async () => {
  const res = await getCurrentUserCheckGroup({ spcialtyType: props.groupType, useType: 1 });
  if (res?.code == 200 && Array.isArray(res.data)) {
    groupOptions.value = res.data.map((item) => ({
      label: item.tname,
      value: item.id
    }));
    applyDefaultGroups();
    resetProjectSelect();
  }
};

/**
 * 计算说明：获取复制内容编码
 */
const getCopyContents = () => {
  return selectedCopyContent.value || 3;
};

/**
 * 计算说明：获取样本信息复制选项编码
 */
const getSampleInfoCopyOptions = () => {
  return sampleInfoCopyOptions.value.filter((item) => item.checked).map((item) => item.value);
};

/**
 * 计算说明：构建批量复制查询参数
 */
const getBatchCopyQueryParams = () => {
  return {
    originalSampleTime: ruleForm.sourceDate,
    originalSampleGroup: ruleForm.sourceGroup,
    originalSampleRange: ruleForm.sourceSampleRange,
    targetSampleTime: ruleForm.targetDate,
    targetSampleGroup: ruleForm.targetGroup,
    targetSampleRange: ruleForm.targetSampleRange,
    copyProjectIds: ruleForm.copyProjectIds.length ? ruleForm.copyProjectIds : undefined,
    copyContents: getCopyContents(),
    sampleInfoCopyOptions: getSampleInfoCopyOptions()
  };
};

/**
 * 计算说明：构建批量复制项目查询参数
 */
const getBatchCopyProjectQueryParams = () => {
  return {
    originalSampleTime: ruleForm.sourceDate,
    originalSampleGroup: ruleForm.sourceGroup,
    originalSampleRange: ruleForm.sourceSampleRange
  };
};

/**
 * 重置项目选择
 */
const resetProjectSelect = () => {
  ruleForm.copyProjectIds = [];
  selectedProjectOptions.value = [];
};

/**
 * 获取项目下拉
 */
const getProjectList = async (params) => {
  if (!ruleForm.sourceDate || !ruleForm.sourceGroup) {
    return {
      data: {
        list: [],
        total: 0
      }
    };
  }
  if (ruleForm.sourceSampleRange && !validateSingleSampleRange(ruleForm.sourceSampleRange, "原样本号范围")) {
    return {
      data: {
        list: [],
        total: 0
      }
    };
  }
  const res = await ybjy_left_batchCopyProjectQuery({
    ...params,
    ...getBatchCopyProjectQueryParams(),
    itemKeyword: params.keyword
  });
  if ((res?.code == 0 || res?.code == 200) && Array.isArray(res.data)) {
    return {
      data: {
        list: res.data,
        total: res.data.length
      }
    };
  }
  ElMessage.error(res?.message || "项目查询失败");
  return {
    data: {
      list: [],
      total: 0
    }
  };
};

/**
 * 源样本条件变更后重置项目选择
 */
const handleSourceProjectChange = () => {
  resetProjectSelect();
};

/**
 * 原样本号范围失焦处理
 */
const handleSourceSampleRangeBlur = () => {
  if (validateSingleSampleRange(ruleForm.sourceSampleRange, "原样本号范围")) {
    handleSourceProjectChange();
  }
};

/**
 * 监听说明：多个原样本号时禁用项目复制并清空已选项目
 */
watch(isMultipleSourceSampleRange, (val) => {
  if (!val) {
    return;
  }
  resetProjectSelect();
  if (selectedCopyContent.value == 7) {
    selectedCopyContent.value = 3;
  }
});

/**
 * 计算说明：构建批量复制保存参数
 */
const getBatchCopySaveParams = () => {
  return {
    ...getBatchCopyQueryParams(),
    reason: processForm.reason,
    operatorId: processForm.operator,
    password: processForm.password
  };
};

/**
 * 计算说明：解析单个样本号范围片段
 */
const parseSampleRangeItem = (sampleRangeItem) => {
  if (!sampleRangeItem.includes("-")) {
    return [sampleRangeItem];
  }
  const rangeParts = sampleRangeItem.split("-");
  const start = Number(rangeParts[0]);
  const end = Number(rangeParts[1]);
  if (Number.isNaN(start) || Number.isNaN(end) || start > end) {
    return [];
  }
  const rangeList = [];
  for (let current = start; current <= end; current += 1) {
    rangeList.push(String(current));
  }
  return rangeList;
};

/**
 * 计算说明：解析样本号范围
 */
const getSampleRangeList = (sampleRange) => {
  return sampleRange.split(";").flatMap((item) => parseSampleRangeItem(item));
};

/**
 * 校验说明：校验单个样本号范围格式
 */
const isValidSampleRange = (sampleRange) => {
  const semicolonPattern = /^\d+(;\d+)*$/;
  const rangePattern = /^\d+-\d+$/;
  if (!semicolonPattern.test(sampleRange) && !rangePattern.test(sampleRange)) {
    return false;
  }
  if (rangePattern.test(sampleRange) && parseSampleRangeItem(sampleRange).length == 0) {
    return false;
  }
  return true;
};

/**
 * 校验说明：校验单个样本号范围格式提示
 */
const validateSingleSampleRange = (sampleRange, label) => {
  if (!sampleRange) {
    return true;
  }
  if (!isValidSampleRange(sampleRange)) {
    ElMessage.warning(`${label}格式不正确，仅支持 1;2;3 或 1-3`);
    return false;
  }
  return true;
};

/**
 * 校验说明：校验样本号范围格式
 */
const validateSampleRange = () => {
  if (!validateSingleSampleRange(ruleForm.sourceSampleRange, "原样本号范围")) {
    return false;
  }
  if (!validateSingleSampleRange(ruleForm.targetSampleRange, "目标样本号范围")) {
    return false;
  }
  const sourceRangeList = getSampleRangeList(ruleForm.sourceSampleRange);
  const targetRangeList = getSampleRangeList(ruleForm.targetSampleRange);
  if (sourceRangeList.length != targetRangeList.length) {
    ElMessage.warning("样本号匹配数量有误,请检查");
    return false;
  }
  return true;
};

/**
 * 查询并带入
 */
const handleQuery = () => {
  if (!ruleForm.sourceDate || !ruleForm.sourceGroup || !ruleForm.sourceSampleRange || !ruleForm.targetDate || !ruleForm.targetGroup || !ruleForm.targetSampleRange) {
    ElMessage.warning("请先填写完整复制规则");
    return;
  }
  if (!validateSampleRange()) {
    return;
  }
  tableRef.value?.getList(getBatchCopyQueryParams(), true);
};

/**
 * 表格查询说明：供 ShowTable 调用的列表接口
 */
const getListApi = async (params) => {
  try {
    const res = await ybjy_left_batchCopyQuery(params);
    if (res?.code == 0 || res?.code == 200) {
      tableData.value = (res.data || []).map((item) => ({
        ...item,
        patientSexStr: item.patientSexStr || item.sex || ""
      }));
      return {
        ...res,
        data: {
          records: tableData.value,
          total: tableData.value.length
        }
      };
    }
    tableData.value = [];
    ElMessage.error(res?.message || "查询失败");
    return {
      ...res,
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  } catch (error) {
    tableData.value = [];
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
};

/**
 * 保存批量复制
 */
const handleSave = async () => {
  if (!tableData.value.length) {
    ElMessage.warning("请先查询并带入复制信息");
    return;
  }
  if (!processForm.operator) {
    ElMessage.warning("未获取到当前操作人");
    return;
  }
  try {
    saveLoading.value = true;
    const res = await ybjy_left_batchCopySave(getBatchCopySaveParams());
    if (res?.code == 0 || res?.code == 200) {
      ElMessage.success(res?.message || "保存成功");
      // 保存成功后通知首页刷新左侧样本列表
      emit("refresh");
      handleClose();
      return;
    }
    ElMessage.error(res?.message || "保存失败");
  } finally {
    saveLoading.value = false;
  }
};

/**
 * 打开弹窗
 */
const open = (data) => {
  const currentUser = getCurrentUser();
  dialogData.value = data;
  Object.assign(ruleForm, getDefaultRuleForm());
  Object.assign(processForm, getDefaultProcessForm());
  processForm.operator = currentUser.id || "";
  processForm.operatorName = currentUser.displayName || "";
  tableData.value = [];
  resetCopyOptions();
  resetProjectSelect();
  loadGroupOptions();
  visible.value = true;
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  dialogData.value = null;
  Object.assign(ruleForm, getDefaultRuleForm());
  Object.assign(processForm, getDefaultProcessForm());
  tableData.value = [];
  resetCopyOptions();
  resetProjectSelect();
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="批量复制" width="90%" top="2vh" :close-on-click-modal="false" destroy-on-close @close="handleClose">
    <div class="batch-copy-dialog">
      <div class="batch-copy-dialog__main">
        <div class="section-block">
          <div class="section-title">复制规则</div>
          <CustomForm :form-data="ruleForm" :form-config="ruleFormConfig" label-width="100px" class="rule-form">
            <template #sourceRule>
              <div class="field-row">
                <el-date-picker v-model="ruleForm.sourceDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD" class="field-date" @change="handleSourceProjectChange" />
                <el-select v-model="ruleForm.sourceGroup" class="field-group" @change="handleSourceProjectChange">
                  <el-option v-for="item in groupOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-input v-model="ruleForm.sourceSampleRange" placeholder="请输入原样本号范围，如 1;2;3 或 1-3" class="field-range" @blur="handleSourceSampleRangeBlur">
                  <template #suffix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </div>
            </template>
            <template #targetRule>
              <div class="field-row">
                <el-date-picker v-model="ruleForm.targetDate" type="date" value-format="YYYY-MM-DD" format="YYYY-MM-DD" class="field-date" />
                <el-select v-model="ruleForm.targetGroup" class="field-group">
                  <el-option v-for="item in groupOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-input v-model="ruleForm.targetSampleRange" placeholder="请输入目标样本号范围，如 1;2;3 或 1-3" class="field-range" @blur="validateSingleSampleRange(ruleForm.targetSampleRange, '目标样本号范围')">
                  <template #suffix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </div>
            </template>
          </CustomForm>
          <div class="flex justify-end">
            <el-button type="primary" class="query-btn" @click="handleQuery">查询并带入</el-button>
          </div>
        </div>

        <div class="section-block section-block--table">
          <div class="section-title">复制信息列表</div>
          <div class="table-wrapper">
            <ShowTable ref="tableRef" :columns="tableColumns" :get-list-api="getListApi" :pagination-is-show="false" :index-type="true" :highlight-current-row="false" />
          </div>
        </div>
      </div>

      <div class="batch-copy-dialog__side">
        <div class="batch-copy-dialog__side-content">
          <div class="side-section">
            <div class="section-title">复制内容选择</div>
            <el-radio-group v-model="selectedCopyContent" class="copy-content-group">
              <el-radio v-for="item in copyContentOptions" :key="item.value" :label="item.value" :disabled="item.value == 7 && isMultipleSourceSampleRange" class="copy-content-radio">{{ item.label }}</el-radio>
            </el-radio-group>
          </div>

          <div class="side-section">
            <div class="section-title">样本信息复制选项</div>
            <div class="copy-checkbox-group">
              <el-checkbox v-for="item in sampleInfoOptions" :key="item.label" v-model="item.checked" :disabled="item.disabled" class="copy-checkbox">
                {{ item.label }}
              </el-checkbox>
            </div>
          </div>

          <div class="side-section side-section--bottom">
            <div class="section-title">处理信息</div>
            <CustomForm :form-data="processForm" :form-config="processFormConfig" label-width="72px" class="side-form"></CustomForm>
          </div>
        </div>

        <div class="side-actions">
          <el-button @click="handleClose">取消</el-button>
          <el-button type="primary" :loading="saveLoading" @click="handleSave">确定</el-button>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<style scoped lang="scss">
.batch-copy-dialog {
  display: flex;
  height: calc(95vh - 118px);
  min-height: 0;
  margin: -8px -16px -6px;
  overflow: hidden;
}

.batch-copy-dialog__main {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 14px 20px 0px 18px;
  min-height: 0;
  overflow-y: auto;
}

.batch-copy-dialog__side {
  width: 520px;
  display: flex;
  flex-direction: column;
  padding: 14px 20px 0;
  border-left: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
  box-sizing: border-box;
  min-height: 0;
  overflow: hidden;
}

.batch-copy-dialog__side-content {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.section-block {
  margin-bottom: 20px;
}

.section-block--table {
  margin-bottom: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.section-title {
  margin-bottom: 14px;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.2;
  color: #1d4ed8;
}

.rule-form {
  width: 100%;
}

.field-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.field-date {
  width: 164px;
}

.field-group {
  width: 138px;
}

.field-range {
  flex: 1;
}

.query-btn {
  width: 108px;
  height: 32px;
  margin-left: 4px;
  font-size: 14px;
}

.table-wrapper {
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.copy-content-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.copy-content-radio {
  margin-right: 0;
  margin-bottom: 10px;
  font-size: 14px;
}

.copy-checkbox-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.copy-checkbox {
  margin-right: 0;
  margin-bottom: 10px;
  font-size: 14px;
}

.side-section {
  margin-bottom: 20px;
}

.side-section--bottom {
  margin-bottom: 0;
}

.side-form {
  width: 100%;
}

.side-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  flex-shrink: 0;
  padding: 12px 0 12px;
  border-top: 1px solid #ebeef5;
  background: #fff;
}

.required-label::before {
  content: "*";
  margin-right: 4px;
  color: #f56c6c;
}

::deep(.el-dialog) {
  border-radius: 4px;
  max-height: 96vh;
  display: flex;
  flex-direction: column;
}

::deep(.el-dialog__header) {
  padding: 16px 18px 14px;
  margin-right: 0;
  border-bottom: 1px solid #ebeef5;
}

::deep(.el-dialog__title) {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

::deep(.el-dialog__body) {
  padding: 0;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

::deep(.el-dialog__footer) {
  display: none;
}

::deep(.el-radio__label),
::deep(.el-checkbox__label) {
  font-size: 14px;
  color: #303133;
}

::deep(.rule-form .el-form-item),
::deep(.side-form .el-form-item) {
  margin-bottom: 10px;
}

::deep(.rule-form .el-form-item__label),
::deep(.side-form .el-form-item__label) {
  font-size: 14px;
  color: #303133;
  line-height: 32px;
  padding-right: 8px;
}

::deep(.rule-form .el-form-item__content),
::deep(.side-form .el-form-item__content) {
  line-height: 32px;
}

::deep(.rule-form .el-input__wrapper),
::deep(.rule-form .el-select__wrapper),
::deep(.rule-form .el-textarea__inner),
::deep(.rule-form .el-date-editor.el-input__wrapper),
::deep(.side-form .el-input__wrapper),
::deep(.side-form .el-select__wrapper),
::deep(.side-form .el-textarea__inner),
::deep(.side-form .el-date-editor.el-input__wrapper) {
  font-size: 14px;
}

::deep(.rule-form .el-input__wrapper),
::deep(.rule-form .el-select__wrapper),
::deep(.rule-form .el-date-editor.el-input__wrapper),
::deep(.side-form .el-input__wrapper),
::deep(.side-form .el-select__wrapper),
::deep(.side-form .el-date-editor.el-input__wrapper) {
  min-height: 32px;
}
</style>
