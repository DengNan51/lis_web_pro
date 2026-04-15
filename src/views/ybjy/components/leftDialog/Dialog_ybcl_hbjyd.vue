<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import { Plus, DArrowRight } from "@element-plus/icons-vue";
import { getCurrentUserCheckGroup } from "@/api/server/ybjy/ybjy_left_yb";
import ShowTable from "@/components/showTable/index.vue";

const emits = defineEmits(["refresh"]);

const emptyTopForm = {
  testGroupId: "",
  testGroupName: "",
  inspectDate: "",
  sampleNo: "",
  invalidateAfterMerge: false
};

const emptyInfoForm = {
  testGroupId: "",
  testGroupName: "",
  inspectDate: "",
  sampleNo: "",
  patientName: "",
  genderName: "",
  ageText: "",
  sampleTypeName: "",
  barCode: "",
  remarkAge: ""
};

const visible = ref(false);
const sampleData = ref(null);
const sampleOneTableRef = ref(null);
const sampleTwoTableRef = ref(null);

const sampleOneForm = ref({ ...emptyTopForm });
const sampleTwoForm = ref({ ...emptyTopForm });
const targetForm = ref({ ...emptyTopForm });

const sampleOneInfo = ref({ ...emptyInfoForm });
const sampleTwoInfo = ref({ ...emptyInfoForm });
const targetInfo = ref({ ...emptyInfoForm });

const sampleOneItems = ref([]);
const sampleTwoItems = ref([]);
const targetItems = ref([]);
const sampleOneSelection = ref([]);
const sampleTwoSelection = ref([]);

const sampleOneGroupDefaults = computed(() => {
  if (!sampleOneForm.value.testGroupId && !sampleOneForm.value.testGroupName) {
    return [];
  }
  return [{ id: sampleOneForm.value.testGroupId, tname: sampleOneForm.value.testGroupName }];
});

const sampleTwoGroupDefaults = computed(() => {
  if (!sampleTwoForm.value.testGroupId && !sampleTwoForm.value.testGroupName) {
    return [];
  }
  return [{ id: sampleTwoForm.value.testGroupId, tname: sampleTwoForm.value.testGroupName }];
});

const targetGroupDefaults = computed(() => {
  if (!targetForm.value.testGroupId && !targetForm.value.testGroupName) {
    return [];
  }
  return [{ id: targetForm.value.testGroupId, tname: targetForm.value.testGroupName }];
});

const sampleOneTitle = computed(() => {
  return sampleData.value?.patientName ? `样本一【${sampleData.value.patientName}】` : "样本一【采样该患者信息】";
});

const mergeWarningText = computed(() => {
  if (!sampleOneInfo.value.sampleNo) {
    return "样本一不存在不能合并；目标样本号存在不能合并";
  }
  if (!targetForm.value.sampleNo) {
    return "请先生成目标样本预览";
  }
  return "当前为原型框架，后续接入真实校验规则和合并接口";
});

const infoFields = [
  { key: "testGroupName", label: "检验小组" },
  { key: "inspectDate", label: "检验日期" },
  { key: "sampleNo", label: "样本号" },
  { key: "patientName", label: "姓名" },
  { key: "genderName", label: "性别" },
  { key: "ageText", label: "年龄" },
  { key: "sampleTypeName", label: "样本类型" },
  { key: "barCode", label: "条码号" },
  { key: "remarkAge", label: "年龄" }
];

const tableColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 180 },
  { prop: "shortName", label: "简称", minWidth: 120 },
  { prop: "reportValue", label: "报告值", minWidth: 120 }
];

function getCurrentUserCheckGroupForSelect() {
  // `searchSelectVal` 会传入分页/keyword 等参数；该接口不需要入参，直接忽略即可
  return getCurrentUserCheckGroup();
}

function createMockItems(type) {
  const itemMap = {
    one: [
      ["白细胞计数", "WBC", "7.80"],
      ["红细胞计数", "RBC", "4.85"],
      ["血红蛋白", "HGB", "137"],
      ["血小板", "PLT", "251"],
      ["中性粒细胞%", "NEUT%", "61.2"],
      ["淋巴细胞%", "LYM%", "29.3"]
    ],
    two: [
      ["丙氨酸氨基转移酶", "ALT", "19"],
      ["天门冬氨酸氨基转移酶", "AST", "24"],
      ["总蛋白", "TP", "71"],
      ["白蛋白", "ALB", "44"],
      ["尿素", "UREA", "4.9"],
      ["肌酐", "CREA", "73"]
    ]
  };

  return (itemMap[type] || []).map((item, index) => ({
    id: `${type}_${index}`,
    itemName: item[0],
    shortName: item[1],
    reportValue: item[2]
  }));
}

function open(data) {
  visible.value = true;
  sampleData.value = data || null;

  const currentGroup = data?.testGroupName || data?.groupName || "当前检验组";
  sampleOneForm.value = {
    testGroupId: data?.testGroupId || data?.groupId || "",
    testGroupName: data?.testGroupName || data?.groupName || currentGroup,
    inspectDate: data?.inspectDate || data?.inspectionDate || data?.reportDate || data?.acceptTime || "",
    sampleNo: data?.sampleNo || "",
    invalidateAfterMerge: false
  };
  sampleOneInfo.value = {
    testGroupId: data?.testGroupId || data?.groupId || "",
    testGroupName: data?.testGroupName || data?.groupName || currentGroup,
    inspectDate: data?.inspectDate || data?.inspectionDate || data?.reportDate || data?.acceptTime || "",
    sampleNo: data?.sampleNo || "",
    patientName: data?.patientName || "",
    genderName: data?.genderName || "",
    ageText: `${data?.age || ""}${data?.ageUnitName || ""}`,
    sampleTypeName: data?.sampleTypeName || "",
    barCode: data?.barCode || "",
    remarkAge: `${data?.age || ""}${data?.ageUnitName || ""}`
  };
  sampleOneItems.value = createMockItems("one");

  sampleTwoForm.value = {
    ...emptyTopForm,
    testGroupId: data?.testGroupId || data?.groupId || "",
    testGroupName: currentGroup
  };
  sampleTwoInfo.value = { ...emptyInfoForm };
  sampleTwoItems.value = [];

  targetForm.value = {
    ...emptyTopForm,
    testGroupId: data?.testGroupId || data?.groupId || "",
    testGroupName: currentGroup
  };
  targetInfo.value = { ...emptyInfoForm };
  targetItems.value = [];

  sampleOneSelection.value = [];
  sampleTwoSelection.value = [];
}

function handleLoadSampleTwo() {
  if (!sampleTwoForm.value.sampleNo) {
    ElMessage.warning("请输入样本二样本号");
    return;
  }

  const mockData = {
    testGroupId: sampleTwoForm.value.testGroupId || sampleOneForm.value.testGroupId,
    testGroupName: sampleTwoForm.value.testGroupName || sampleOneForm.value.testGroupName,
    inspectDate: sampleTwoForm.value.inspectDate || sampleOneForm.value.inspectDate,
    sampleNo: sampleTwoForm.value.sampleNo,
    patientName: sampleData.value?.patientName || "同患者",
    genderName: sampleData.value?.genderName || "",
    age: sampleData.value?.age || "",
    ageUnitName: sampleData.value?.ageUnitName || "",
    sampleTypeName: sampleData.value?.sampleTypeName || "血清",
    barCode: `HB${sampleTwoForm.value.sampleNo}`
  };

  sampleTwoInfo.value = {
    testGroupId: mockData.testGroupId || "",
    testGroupName: mockData.testGroupName || "",
    inspectDate: mockData.inspectDate || "",
    sampleNo: mockData.sampleNo || "",
    patientName: mockData.patientName || "",
    genderName: mockData.genderName || "",
    ageText: `${mockData.age || ""}${mockData.ageUnitName || ""}`,
    sampleTypeName: mockData.sampleTypeName || "",
    barCode: mockData.barCode || "",
    remarkAge: `${mockData.age || ""}${mockData.ageUnitName || ""}`
  };
  sampleTwoItems.value = createMockItems("two");
  sampleTwoSelection.value = [];
  sampleTwoTableRef.value?.clearSelection();
  ElMessage.success("样本二已载入到框架预览");
}

function getMergedItems() {
  const leftItems = sampleOneSelection.value.length ? sampleOneSelection.value : sampleOneItems.value;
  const rightItems = sampleTwoSelection.value.length ? sampleTwoSelection.value : sampleTwoItems.value;
  return leftItems.concat(rightItems).map((item, index) => ({
    id: `target_${index}`,
    itemName: item.itemName,
    shortName: item.shortName,
    reportValue: item.reportValue
  }));
}

function handleBuildTarget() {
  if (!sampleOneInfo.value.sampleNo) {
    ElMessage.warning("样本一不存在不能合并");
    return;
  }

  if (!sampleTwoInfo.value.sampleNo) {
    ElMessage.warning("请先载入样本二");
    return;
  }

  targetForm.value = {
    testGroupId: sampleOneForm.value.testGroupId || sampleTwoForm.value.testGroupId,
    testGroupName: sampleOneForm.value.testGroupName || sampleTwoForm.value.testGroupName,
    inspectDate: sampleOneForm.value.inspectDate || sampleTwoForm.value.inspectDate,
    sampleNo: sampleOneForm.value.sampleNo || sampleTwoForm.value.sampleNo,
    invalidateAfterMerge: false
  };

  targetInfo.value = {
    testGroupId: targetForm.value.testGroupId,
    testGroupName: targetForm.value.testGroupName,
    inspectDate: targetForm.value.inspectDate,
    sampleNo: targetForm.value.sampleNo,
    patientName: sampleOneInfo.value.patientName || sampleTwoInfo.value.patientName,
    genderName: sampleOneInfo.value.genderName || sampleTwoInfo.value.genderName,
    ageText: sampleOneInfo.value.ageText || sampleTwoInfo.value.ageText,
    sampleTypeName: sampleOneInfo.value.sampleTypeName || sampleTwoInfo.value.sampleTypeName,
    barCode: sampleOneInfo.value.barCode || sampleTwoInfo.value.barCode,
    remarkAge: sampleOneInfo.value.remarkAge || sampleTwoInfo.value.remarkAge
  };

  targetItems.value = getMergedItems();
  ElMessage.success("目标样本预览已生成");
}

function handleSampleOneSelectionChange(rows) {
  sampleOneSelection.value = rows || [];
}

function handleSampleTwoSelectionChange(rows) {
  sampleTwoSelection.value = rows || [];
}

function handleExecuteMerge() {
  if (!targetItems.value.length) {
    ElMessage.warning("请先生成目标样本预览");
    return;
  }

  ElMessage.success("已完成原型级合并演示，下一步可接真实合并逻辑");
  emits("refresh");
}

function handleClose() {
  visible.value = false;
  sampleData.value = null;
  sampleOneForm.value = { ...emptyTopForm };
  sampleTwoForm.value = { ...emptyTopForm };
  targetForm.value = { ...emptyTopForm };
  sampleOneInfo.value = { ...emptyInfoForm };
  sampleTwoInfo.value = { ...emptyInfoForm };
  targetInfo.value = { ...emptyInfoForm };
  sampleOneItems.value = [];
  sampleTwoItems.value = [];
  targetItems.value = [];
  sampleOneSelection.value = [];
  sampleTwoSelection.value = [];
}

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="合并检验单" width="1600px" top="4vh" :close-on-click-modal="false" destroy-on-close @close="handleClose">
    <div class="merge-layout">
      <el-alert
        type="info"
        :closable="false"
        show-icon
        class="merge-alert"
        title="按原型保留三段流程，当前先展示框架交互。样本二查询与执行合并稍后接真实接口。"
      />

      <div class="merge-columns">
        <div class="merge-column relative">
          <div class="merge-stage-wrap has-next">
            <section class="merge-card merge-stage-card">
              <div class="merge-card-head">
                <div>
                  <div class="merge-card-title">{{ sampleOneTitle }}</div>
                  <div class="merge-card-desc">系统自动带入当前选中样本</div>
                </div>
                <el-tag type="primary" effect="light">样本一</el-tag>
              </div>
              <div class="top-form-grid">
                <div class="top-field">
                  <span class="top-label">检验小组</span>
                  <searchSelectVal
                    v-model="sampleOneForm.testGroupId"
                    placeholder="请选择"
                    :httpFn="getCurrentUserCheckGroupForSelect"
                    label="tname"
                    value="id"
                    :includeKeyword="false"
                    :defaults="sampleOneGroupDefaults"
                  />
                </div>
                <div class="top-field">
                  <span class="top-label">检验日期</span>
                  <el-date-picker v-model="sampleOneForm.inspectDate" type="date" placeholder="请选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
                </div>
                <div class="top-field">
                  <span class="top-label">样本号</span>
                  <el-input v-model="sampleOneForm.sampleNo" placeholder="请输入样本号" />
                </div>
              </div>
              <div class="card-footer">
                <el-checkbox v-model="sampleOneForm.invalidateAfterMerge">合并后作废</el-checkbox>
              </div>
            </section>

            <div class="operator-box">
              <div class="operator-line"></div>
              <el-button type="primary" plain class="operator-button" circle @click="handleLoadSampleTwo">
                <el-icon :size="24"><Plus /></el-icon>
              </el-button>
            </div>
          </div>

          <section class="merge-card info-card">
            <div class="merge-card-head merge-card-head-inner">
              <div class="info-title">样本一基本信息</div>
              <el-tag type="primary" effect="light">项目 {{ sampleOneItems.length }}</el-tag>
            </div>
            <div class="info-grid">
              <div v-for="field in infoFields" :key="field.key" class="info-field">
                <span class="info-label">{{ field.label }}</span>
                <el-input :model-value="sampleOneInfo[field.key]" readonly />
              </div>
            </div>
            <div style="height: 300px">
              <ShowTable
                ref="sampleOneTableRef"
                :data="sampleOneItems"
                :columns="tableColumns"
                :paginationIsShow="false"
                :indexType="false"
                :isShowSelection="true"
                :selectionWidth="44"
                @handleSelectionChange="handleSampleOneSelectionChange"
              />
            </div>
          </section>
        </div>

        <div class="merge-column relative">
          <div class="merge-stage-wrap has-next">
            <section class="merge-card merge-stage-card">
              <div class="merge-card-head">
                <div>
                  <div class="merge-card-title">样本二</div>
                  <div class="merge-card-desc">输入样本号后，点击右侧箭头生成目标预览</div>
                </div>
                <el-tag effect="light">样本二</el-tag>
              </div>
              <div class="top-form-grid">
                <div class="top-field">
                  <span class="top-label">检验小组</span>
                  <searchSelectVal
                    v-model="sampleTwoForm.testGroupId"
                    placeholder="请选择"
                    :httpFn="getCurrentUserCheckGroupForSelect"
                    label="tname"
                    value="id"
                    :includeKeyword="false"
                    :defaults="sampleTwoGroupDefaults"
                  />
                </div>
                <div class="top-field">
                  <span class="top-label">检验日期</span>
                  <el-date-picker v-model="sampleTwoForm.inspectDate" type="date" placeholder="请选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
                </div>
                <div class="top-field">
                  <span class="top-label">样本号</span>
                  <el-input v-model="sampleTwoForm.sampleNo" placeholder="请输入样本号" @keyup.enter="handleLoadSampleTwo" />
                </div>
              </div>
              <div class="card-footer">
                <el-checkbox v-model="sampleTwoForm.invalidateAfterMerge">合并后作废</el-checkbox>
              </div>
            </section>

            <div class="operator-box">
              <div class="operator-line"></div>
              <el-button type="primary" class="operator-button operator-button-arrow" circle @click="handleBuildTarget">
                <el-icon :size="24"><DArrowRight /></el-icon>
              </el-button>
            </div>
          </div>

          <section class="merge-card info-card">
            <div class="merge-card-head merge-card-head-inner">
              <div class="info-title">样本二基本信息</div>
              <el-tag effect="light">项目 {{ sampleTwoItems.length }}</el-tag>
            </div>
            <div class="info-grid">
              <div v-for="field in infoFields" :key="field.key" class="info-field">
                <span class="info-label">{{ field.label }}</span>
                <el-input :model-value="sampleTwoInfo[field.key]" readonly />
              </div>
            </div>
            <div style="height: 300px">
              <ShowTable
                ref="sampleTwoTableRef"
                :data="sampleTwoItems"
                :columns="tableColumns"
                :paginationIsShow="false"
                :indexType="false"
                :isShowSelection="true"
                :selectionWidth="44"
                @handleSelectionChange="handleSampleTwoSelectionChange"
              />
            </div>
          </section>
        </div>

        <div class="merge-column">
          <div class="merge-stage-wrap">
            <section class="merge-card merge-card-target merge-stage-card">
              <div class="merge-card-head">
                <div>
                  <div class="merge-card-title">目标样本</div>
                  <div class="merge-card-desc">由样本一和样本二生成合并结果预览</div>
                </div>
                <el-tag type="warning" effect="light">目标样本</el-tag>
              </div>
              <div class="top-form-grid">
                <div class="top-field">
                  <span class="top-label">检验小组</span>
                  <searchSelectVal
                    v-model="targetForm.testGroupId"
                    placeholder="请选择"
                    :httpFn="getCurrentUserCheckGroupForSelect"
                    label="tname"
                    value="id"
                    :includeKeyword="false"
                    :defaults="targetGroupDefaults"
                  />
                </div>
                <div class="top-field">
                  <span class="top-label">检验日期</span>
                  <el-date-picker v-model="targetForm.inspectDate" type="date" placeholder="请选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
                </div>
                <div class="top-field">
                  <span class="top-label">样本号</span>
                  <el-input v-model="targetForm.sampleNo" placeholder="请输入样本号" />
                </div>
              </div>
              <el-alert type="warning" :closable="false" class="warning-alert" :title="mergeWarningText" />
            </section>
          </div>

          <section class="merge-card info-card merge-card-target">
            <div class="merge-card-head merge-card-head-inner">
              <div class="info-title">合并后基本信息</div>
              <el-tag type="warning" effect="light">项目 {{ targetItems.length }}</el-tag>
            </div>
            <div class="info-grid">
              <div v-for="field in infoFields" :key="field.key" class="info-field">
                <span class="info-label">{{ field.label }}</span>
                <el-input :model-value="targetInfo[field.key]" readonly />
              </div>
            </div>
            <div style="height: 300px">
              <ShowTable
                :data="targetItems"
                :columns="tableColumns"
                :paginationIsShow="false"
                :indexType="false"
                :isShowSelection="true"
                :selectionWidth="44"
              />
            </div>
          </section>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="footer-actions">
        <el-button type="primary" size="large" class="execute-button" @click="handleExecuteMerge">执行合并</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.merge-layout {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 4px 2px;
}

.merge-alert {
  margin-bottom: 2px;
}

.merge-columns {
  --merge-gap: 82px;
  --operator-size: 58px;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--merge-gap);
}

.merge-column {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
}

.merge-stage-wrap {
  //position: relative;
}

.merge-stage-card {
  min-height: 228px;
}

.merge-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  padding: 16px;
  border: 1px solid var(--el-border-color-light);
  border-radius: 12px;
  background: linear-gradient(180deg, #ffffff 0%, #fbfdff 100%);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.06);
}

.merge-card-target {
  background: linear-gradient(180deg, #fffdf7 0%, #fff8eb 100%);
  border-color: #f7d8a1;
}

.merge-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
}

.merge-card-head-inner {
  align-items: center;
}

.merge-card-title {
  margin-bottom: 6px;
  font-size: 16px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.merge-card-desc {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}

.info-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--el-text-color-primary);
}

.top-form-grid {
  display: grid;
  flex: 1;
  align-content: start;
  gap: 16px;
  margin-bottom: 14px;
}

.top-field,
.info-field {
  display: grid;
  align-items: center;
}

.top-field {
  grid-template-columns: 96px minmax(0, 1fr);
  column-gap: 12px;
}

.top-label,
.info-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-regular);
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  min-height: 32px;
}

.warning-alert {
  display: flex;
  align-items: center;
  min-height: 32px;
  margin-top: auto;
}

.operator-box {
  position: absolute;
  top: 50%;
  right: calc((var(--merge-gap) + var(--operator-size)) / -2);
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--operator-size);
  transform: translateY(-50%);
}

.operator-line {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, var(--el-border-color) 20%, var(--el-border-color) 80%, transparent 100%);
}

.operator-button {
  position: relative;
  z-index: 1;
  width: 48px;
  height: 48px;
  box-shadow: 0 8px 20px rgba(64, 158, 255, 0.16);
}

.operator-button:hover {
  transform: translateY(-1px);
}

.operator-button-arrow {
  width: 52px;
  height: 52px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px 18px;
  margin-bottom: 16px;
}

.info-card {
  padding-bottom: 14px;
}

.info-field {
  grid-template-columns: 72px minmax(0, 1fr);
  column-gap: 8px;
}

.footer-actions {
  display: flex;
  justify-content: center;
}

.execute-button {
  min-width: 160px;
}

:deep(.el-input__wrapper),
:deep(.el-select__wrapper) {
  border-radius: 8px;
  box-shadow: 0 0 0 1px var(--el-border-color) inset;
  background: #ffffff;
}

:deep(.el-table) {
  --el-table-border-color: var(--el-border-color-lighter);
  --el-table-header-bg-color: #f8fafc;
  --el-table-row-hover-bg-color: #f5f9ff;
  border-radius: 10px;
  overflow: hidden;
}

:deep(.el-dialog__body) {
  padding-top: 18px;
}

:deep(.el-checkbox) {
  color: var(--el-text-color-regular);
}

@media (max-width: 1600px) {
  .merge-columns {
    --merge-gap: 18px;
    grid-template-columns: minmax(0, 1fr);
  }

  .merge-stage-wrap.has-next {
    padding-bottom: 58px;
  }

  .operator-box {
    top: auto;
    left: 50%;
    right: auto;
    bottom: -29px;
    transform: translateX(-50%);
  }
}
</style>
