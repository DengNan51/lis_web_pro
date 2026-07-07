<script setup>
import { computed, ref } from "vue";
import { Search } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const dialogData = ref(null);

const sourceDate = ref("2025/09/09");
const sourceGroup = ref("临检组");
const sourceSampleRange = ref("");
const targetDate = ref("2025/09/09");
const targetGroup = ref("生化组");
const targetSampleRange = ref("");
const selectedProject = ref("");
const selectedCopyContent = ref("样本信息+检验项目+检验结果");
const selectedReasonType = ref("");
const reason = ref("");
const operator = ref("工号+名字");
const password = ref("");

const copyContentOptions = ref([
  "样本信息",
  "检验项目+检验结果",
  "样本信息+检验项目+检验结果",
  "样本信息+检验项目",
  "检验项目+检验结果+图形结果",
  "样本信息+检验项目+检验结果+图形结果",
  "选择项目结果"
]);

const sampleInfoCopyOptions = ref([
  { label: "不复制检验目的", checked: false },
  { label: "不复制条码号", checked: true },
  { label: "不复制就诊号", checked: true },
  { label: "覆盖目标样本已存在的项目结果", checked: false },
  { label: "删除原样本", checked: false },
  { label: "删除原样本结果", checked: false },
  { label: "不复制样本类型", checked: false }
]);

const groupOptions = ref([
  { label: "临检组", value: "临检组" },
  { label: "生化组", value: "生化组" }
]);

const projectOptions = ref([
  { label: "请选择", value: "" }
]);

const reasonTypeOptions = ref([
  { label: "请选择", value: "" }
]);

const operatorOptions = ref([
  { label: "工号+名字", value: "工号+名字" }
]);

const tableData = ref([
  { id: 1, status: "", sourceCheckTime: "2026-12-12\n12:12:12", sourceGroup: "临检组", sourceSampleNo: "1", targetCheckTime: "2026-12-12\n12:12:12", targetGroup: "生化组", targetSampleNo: "6", patientName: "李梦", gender: "男", age: "32" },
  { id: 2, status: "", sourceCheckTime: "2026-12-12\n12:12:12", sourceGroup: "临检组", sourceSampleNo: "2", targetCheckTime: "2026-12-12\n12:12:12", targetGroup: "生化组", targetSampleNo: "7", patientName: "张三", gender: "男", age: "12" },
  { id: 3, status: "", sourceCheckTime: "2026-12-12\n12:12:12", sourceGroup: "临检组", sourceSampleNo: "3", targetCheckTime: "2026-12-12\n12:12:12", targetGroup: "生化组", targetSampleNo: "8", patientName: "迪丽热巴", gender: "男", age: "12" },
  { id: 4, status: "", sourceCheckTime: "2026-12-12\n12:12:12", sourceGroup: "临检组", sourceSampleNo: "4", targetCheckTime: "2026-12-12\n12:12:12", targetGroup: "生化组", targetSampleNo: "9", patientName: "古力娜扎", gender: "男", age: "12" },
  { id: 5, status: "", sourceCheckTime: "2026-12-12\n12:12:12", sourceGroup: "临检组", sourceSampleNo: "5", targetCheckTime: "2026-12-12\n12:12:12", targetGroup: "生化组", targetSampleNo: "10", patientName: "李四", gender: "男", age: "12" }
]);

const tableColumns = [
  { prop: "status", label: "状态", width: 110 },
  {
    label: "原样本号",
    children: [
      { prop: "sourceCheckTime", label: "检验时间", width: 130 },
      { prop: "sourceGroup", label: "小组", width: 120 },
      { prop: "sourceSampleNo", label: "样本号", width: 120 }
    ]
  },
  {
    label: "新样本号",
    children: [
      { prop: "targetCheckTime", label: "检验时间", width: 130 },
      { prop: "targetGroup", label: "小组", width: 120 },
      { prop: "targetSampleNo", label: "样本号", width: 120 }
    ]
  },
  { prop: "patientName", label: "姓名", width: 120 },
  { prop: "gender", label: "性别", width: 120 },
  { prop: "age", label: "年龄", width: 120 }
];

/**
 * 右侧样本信息复制选项
 */
const sampleInfoOptions = computed(() => {
  return sampleInfoCopyOptions.value;
});

/**
 * 打开弹窗
 */
const open = (data) => {
  dialogData.value = data;
  visible.value = true;
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  dialogData.value = null;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="批量复制" width="1800px" top="2vh" :close-on-click-modal="false" destroy-on-close @close="handleClose">
    <div class="batch-copy-dialog">
      <div class="batch-copy-dialog__main">
        <div class="section-block">
          <div class="section-title">复制规则</div>
          <div class="rule-form">
            <div class="rule-row">
              <div class="field-row">
                <div class="field-label">原样本号</div>
                <el-date-picker v-model="sourceDate" type="date" value-format="YYYY/MM/DD" format="YYYY/MM/DD" class="field-date" />
                <el-select v-model="sourceGroup" class="field-group">
                  <el-option v-for="item in groupOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-input v-model="sourceSampleRange" placeholder="请输入原样本号范围" class="field-range">
                  <template #suffix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </div>
            </div>
            <div class="rule-row">
              <div class="field-row">
                <div class="field-label">目标样本号</div>
                <el-date-picker v-model="targetDate" type="date" value-format="YYYY/MM/DD" format="YYYY/MM/DD" class="field-date" />
                <el-select v-model="targetGroup" class="field-group">
                  <el-option v-for="item in groupOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
                <el-input v-model="targetSampleRange" placeholder="请输入目标样本号范围" class="field-range">
                  <template #suffix>
                    <el-icon><Search /></el-icon>
                  </template>
                </el-input>
              </div>
              <el-button type="primary" class="query-btn">查询并带入</el-button>
            </div>
            <div class="rule-row">
              <div class="field-row field-row--single">
                <div class="field-label">项目选择</div>
                <el-select v-model="selectedProject" placeholder="请选择" class="field-project">
                  <el-option v-for="item in projectOptions" :key="item.value" :label="item.label" :value="item.value" />
                </el-select>
              </div>
            </div>
          </div>
        </div>

        <div class="section-block section-block--table">
          <div class="section-title">复制信息列表</div>
          <div class="table-wrapper">
            <ShowTable :columns="tableColumns" :data="tableData" :pagination-is-show="false" :index-type="true" :highlight-current-row="false" />
          </div>
        </div>
      </div>

      <div class="batch-copy-dialog__side">
        <div class="side-section">
          <div class="section-title">复制内容选择</div>
          <el-radio-group v-model="selectedCopyContent" class="copy-content-group">
            <el-radio v-for="item in copyContentOptions" :key="item" :label="item" class="copy-content-radio">{{ item }}</el-radio>
          </el-radio-group>
        </div>

        <div class="side-section">
          <div class="section-title">样本信息复制选项</div>
          <div class="copy-checkbox-group">
            <el-checkbox v-for="item in sampleInfoOptions" :key="item.label" :model-value="item.checked" class="copy-checkbox">
              {{ item.label }}
            </el-checkbox>
          </div>
        </div>

        <div class="side-section side-section--bottom">
          <div class="section-title">处理信息</div>
          <div class="side-form">
            <div class="side-form-row">
              <div class="side-form-label">原因类型</div>
              <el-select v-model="selectedReasonType" placeholder="请选择" class="side-form-control">
                <el-option v-for="item in reasonTypeOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
            <div class="side-form-row side-form-row--textarea">
              <div class="side-form-label">原因</div>
              <el-input v-model="reason" type="textarea" :rows="4" placeholder="请输入" class="side-form-control" />
            </div>
            <div class="side-form-row side-form-row--required">
              <div class="side-form-label">操作人</div>
              <el-select v-model="operator" class="side-form-control">
                <el-option v-for="item in operatorOptions" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </div>
            <div class="side-form-row side-form-row--required">
              <div class="side-form-label">密码</div>
              <el-input v-model="password" show-password class="side-form-control" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.batch-copy-dialog {
  display: flex;
  height: calc(95vh - 118px);
  min-height: 0;
  margin: -12px -20px -8px;
  overflow: hidden;
}

.batch-copy-dialog__main {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 18px 28px 24px 26px;
  min-height: 0;
  overflow-y: auto;
}

.batch-copy-dialog__side {
  width: 520px;
  padding: 18px 28px 24px;
  border-left: 1px solid #e5e7eb;
  box-sizing: border-box;
  min-height: 0;
  overflow-y: auto;
}

.section-block {
  margin-bottom: 34px;
}

.section-block--table {
  margin-bottom: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.section-title {
  margin-bottom: 28px;
  font-size: 22px;
  font-weight: 600;
  line-height: 1;
  color: #1d4ed8;
}

.rule-form {
  width: 100%;
}

.rule-row {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.field-row {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
}

.field-row--single {
  width: 100%;
}

.field-label {
  width: 88px;
  margin-right: 10px;
  font-size: 18px;
  color: #303133;
  line-height: 32px;
  text-align: left;
  flex-shrink: 0;
}

.field-date {
  width: 190px;
  margin-right: 10px;
}

.field-group {
  width: 170px;
  margin-right: 10px;
}

.field-range {
  width: 360px;
}

.field-project {
  width: 818px;
}

.query-btn {
  width: 142px;
  height: 42px;
  margin-left: 24px;
  font-size: 16px;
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
  margin-bottom: 18px;
  font-size: 18px;
}

.copy-checkbox-group {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.copy-checkbox {
  margin-right: 0;
  margin-bottom: 18px;
  font-size: 18px;
}

.side-section {
  margin-bottom: 34px;
}

.side-section--bottom {
  margin-bottom: 0;
}

.side-form {
  width: 100%;
}

.side-form-row {
  display: flex;
  align-items: flex-start;
  margin-bottom: 14px;
}

.side-form-row--textarea {
  align-items: stretch;
}

.side-form-label {
  width: 92px;
  padding-top: 8px;
  margin-right: 10px;
  font-size: 18px;
  color: #303133;
  line-height: 24px;
  text-align: right;
  box-sizing: border-box;
  flex-shrink: 0;
}

.side-form-row--required .side-form-label::before {
  content: "*";
  margin-right: 4px;
  color: #f56c6c;
}

.side-form-control {
  flex: 1;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-dialog) {
  border-radius: 4px;
  max-height: 96vh;
  display: flex;
  flex-direction: column;
}

:deep(.el-dialog__header) {
  padding: 22px 24px 18px;
  margin-right: 0;
  border-bottom: 1px solid #ebeef5;
}

:deep(.el-dialog__title) {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
}

:deep(.el-dialog__body) {
  padding: 0;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

:deep(.el-dialog__footer) {
  padding: 0 28px 22px;
}

:deep(.el-radio__label),
:deep(.el-checkbox__label) {
  font-size: 18px;
  color: #303133;
}
</style>
