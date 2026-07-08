<script setup>
import { computed, reactive, ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import { ElMessage } from "element-plus";
import dayjs from "dayjs";
import CustomForm from "@/components/CustomForm/index.vue";
import ShowTable from "@/components/showTable/index.vue";
import { getCurrentUserCheckGroup, getUserListByGroup, ybjy_left_batchCopyProjectQuery, ybjy_left_batchCopyQuery, ybjy_left_batchCopySave } from "@/api/server/ybjy/ybjy_left_yb.js";

const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  }
});

const visible = ref(false);
const tableRef = ref();
const dialogData = ref(null);
const selectedCopyContent = ref("");
const saveLoading = ref(false);
const projectDefaults = ref([]);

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
    selectedProject: ""
  };
};

/**
 * 计算说明：处理信息表单默认值
 */
const getDefaultProcessForm = () => {
  return {
    selectedReasonType: "",
    reason: "",
    operator: "",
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
  { label: "不复制检验目的", value: 1, checked: false },
  { label: "不复制条码号", value: 2, checked: false },
  { label: "不复制就诊号", value: 3, checked: false },
  { label: "覆盖目标样本已存在的项目结果", value: 4, checked: false },
  { label: "删除原样本", value: 5, checked: false },
  { label: "删除原样本结果", value: 6, checked: false },
  { label: "不复制样本类型", value: 7, checked: false }
]);

const groupOptions = ref([]);

const reasonTypeOptions = ref([{ label: "请选择", value: "" }]);

const operatorDefaults = ref([]);

/**
 * 计算说明：拼接操作人下拉显示文案
 */
const getOperatorLabel = (item) => {
  const userCode = item?.userCode || item?.code || item?.username || "";
  const userName = item?.name || item?.nickname || "";
  if (userCode && userName) {
    return `${userCode} ${userName}`;
  }
  return userCode || userName;
};

/**
 * 获取操作人下拉数据
 */
const getOperatorUserList = async (data) => {
  const res = await getUserListByGroup(data);
  const records = Array.isArray(res?.data?.records) ? res.data.records : [];
  if (!res.data) {
    res.data = {};
  }
  res.data.records = records.map((item) => ({
    ...item,
    displayName: getOperatorLabel(item)
  }));
  return res;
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
      prop: "selectedProject",
      labelPosition: "left",
      attrs: {
        placeholder: "请选择",
        clearable: true,
        httpFn: getProjectList,
        sendData: getBatchCopyProjectQueryParams(),
        label: "itemName",
        value: "itemId",
        listName: "list",
        pageSizeKey: "pageSize",
        pageKey: "pageNum",
        keywordName: "keyword",
        includeKeyword: true,
        defaults: projectDefaults.value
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
      type: "select",
      label: "原因类型",
      span: 24,
      prop: "selectedReasonType",
      labelPosition: "left",
      options: reasonTypeOptions.value,
      attrs: { placeholder: "请选择" }
    },
    {
      type: "input",
      label: "原因",
      span: 24,
      prop: "reason",
      labelPosition: "left",
      attrs: { type: "textarea", rows: 4, placeholder: "请输入" }
    },
    {
      type: "search-select-val",
      label: "操作人",
      span: 24,
      prop: "operator",
      labelPosition: "left",
      attrs: {
        placeholder: "请选择",
        clearable: true,
        httpFn: getOperatorUserList,
        sendData: { status: 1, isAudit: 1 },
        label: "displayName",
        value: "id",
        listName: "records",
        pageSizeKey: "pageSize",
        pageKey: "pageNum",
        includeKeyword: true,
        defaults: operatorDefaults.value
      },
      events: {
        change: (value, item) => {
          if (!item) {
            operatorDefaults.value = [];
            return;
          }
          operatorDefaults.value = [item];
        }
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
  { prop: "status", label: "状态", minWidth: 110 },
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
  { prop: "age", label: "年龄", minWidth: 80 }
];

/**
 * 右侧样本信息复制选项
 */
const sampleInfoOptions = computed(() => {
  return sampleInfoCopyOptions.value;
});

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
  const res = await getCurrentUserCheckGroup();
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
    copyProjectId: ruleForm.selectedProject || undefined,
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
  ruleForm.selectedProject = "";
  projectDefaults.value = [];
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
    projectDefaults.value = res.data;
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
 * 计算说明：构建批量复制保存参数
 */
const getBatchCopySaveParams = () => {
  return {
    ...getBatchCopyQueryParams(),
    reasonType: processForm.selectedReasonType,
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
    ElMessage.warning("原样本号范围与目标样本号范围的数量必须一一对应一致");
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
    ElMessage.error(error?.message || "查询失败");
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
  if (!processForm.operator || !processForm.password) {
    ElMessage.warning("请选择操作人并输入密码");
    return;
  }
  try {
    saveLoading.value = true;
    const res = await ybjy_left_batchCopySave(getBatchCopySaveParams());
    if ((res?.code == 0 || res?.code == 200) && res?.data) {
      ElMessage.success(res?.message || "保存成功");
      handleClose();
      return;
    }
    ElMessage.error(res?.message || "保存失败");
  } catch (error) {
    ElMessage.error(error?.message || "保存失败");
  } finally {
    saveLoading.value = false;
  }
};

/**
 * 打开弹窗
 */
const open = (data) => {
  dialogData.value = data;
  Object.assign(ruleForm, getDefaultRuleForm());
  Object.assign(processForm, getDefaultProcessForm());
  tableData.value = [];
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
  resetProjectSelect();
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="批量复制" width="1800px" top="2vh" :close-on-click-modal="false" destroy-on-close @close="handleClose">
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
              <el-radio v-for="item in copyContentOptions" :key="item.value" :label="item.value" class="copy-content-radio">{{ item.label }}</el-radio>
            </el-radio-group>
          </div>

          <div class="side-section">
            <div class="section-title">样本信息复制选项</div>
            <div class="copy-checkbox-group">
              <el-checkbox v-for="item in sampleInfoOptions" :key="item.label" v-model="item.checked" class="copy-checkbox">
                {{ item.label }}
              </el-checkbox>
            </div>
          </div>

          <div class="side-section side-section--bottom">
            <div class="section-title">处理信息</div>
            <CustomForm :form-data="processForm" :form-config="processFormConfig" label-width="72px" class="side-form">
              <template #label-operator>
                <span class="required-label">操作人</span>
              </template>
              <template #label-password>
                <span class="required-label">密码</span>
              </template>
            </CustomForm>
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
