<script setup>
import { computed, nextTick, ref } from "vue";
import { ElMessage } from "element-plus";
import { Plus, DArrowRight } from "@element-plus/icons-vue";
import { getCurrentUserCheckGroup, ybjy_left_getSampleInfo, ybjy_left_mergeInspection } from "@/api/server/ybjy/ybjy_left_yb";
import ShowTable from "@/components/showTable/index.vue";

// 样本一、样本二顶部查询区使用的表单结构，对齐 getSampleInfo 入参与页面操作状态
const emptyTopForm = {
  groupId: "",
  testGroupName: "",
  checkDate: "",
  sampleNo: "",
  isInvalidSample: false
};

// 三块基础信息展示区共用的对象结构，对齐 getSampleInfo 返回主信息字段
const emptyInfoForm = {
  id: "",
  testGroupId: "",
  testGroupName: "",
  checkDate: "",
  sampleNo: "",
  patientName: "",
  genderName: "",
  age: "",
  sampleTypeName: "",
  barCode: "",
  remarkAge: ""
};

const visible = ref(false);
const sampleData = ref(null);
const sampleOneTableRef = ref(null);
const sampleTwoTableRef = ref(null);

// 样本一、样本二保持独立状态，目标样本单独对齐 mergeInspection 入参
const sampleOneForm = ref({ ...emptyTopForm });
const sampleTwoForm = ref({ ...emptyTopForm });
const targetForm = ref({
  sampleThreeInspectionGroup: "",
  testGroupName: "",
  sampleThreeInspectionTime: "",
  sampleThreeSampleNo: ""
});

const sampleOneInfo = ref({ ...emptyInfoForm });
const sampleTwoInfo = ref({ ...emptyInfoForm });
const targetInfo = ref({ ...emptyInfoForm });

const targetItems = ref([]);
const sampleOneSelection = ref([]);
const sampleTwoSelection = ref([]);
const mergeLoading = ref(false);

// 下拉默认值来自当前页面已选样本或查询结果，保证弹窗打开后可直接回显
const sampleOneGroupDefaults = computed(() => {
  if (!sampleOneForm.value.groupId && !sampleOneForm.value.testGroupName) {
    return [];
  }
  return [{ id: sampleOneForm.value.groupId, tname: sampleOneForm.value.testGroupName }];
});

const sampleTwoGroupDefaults = computed(() => {
  if (!sampleTwoForm.value.groupId && !sampleTwoForm.value.testGroupName) {
    return [];
  }
  return [{ id: sampleTwoForm.value.groupId, tname: sampleTwoForm.value.testGroupName }];
});

const targetGroupDefaults = computed(() => {
  if (!targetForm.value.sampleThreeInspectionGroup && !targetForm.value.testGroupName) {
    return [];
  }
  return [{ id: targetForm.value.sampleThreeInspectionGroup, tname: targetForm.value.testGroupName }];
});

const sampleOneTitle = computed(() => {
  return sampleData.value?.patientName ? `样本一【${sampleData.value.patientName}】` : "样本一【采样该患者信息】";
});

// 目标样本区域只负责提示当前流程缺少哪一步，不做额外业务校验
const mergeWarningText = computed(() => {
  if (!sampleOneInfo.value.sampleNo) {
    return "请先确认样本一信息";
  }
  if (!sampleTwoInfo.value.sampleNo) {
    return "请先载入样本二";
  }
  if (!targetForm.value.sampleThreeSampleNo?.trim()) {
    return "请先填写目标样本号";
  }
  if (!targetForm.value.sampleThreeInspectionTime) {
    return "请先选择目标检验日期";
  }
  if (!targetItems.value.length) {
    return "请先生成目标样本预览";
  }
  return "请确认目标样本信息及作废选项后执行合并";
});

const infoFields = [
  { key: "testGroupName", label: "检验小组" },
  { key: "checkDate", label: "检验日期" },
  { key: "sampleNo", label: "样本号" },
  { key: "patientName", label: "姓名" },
  { key: "genderName", label: "性别" },
  { key: "age", label: "年龄" },
  { key: "sampleTypeName", label: "样本类型" },
  { key: "barCode", label: "条码号" },
  { key: "remarkAge", label: "年龄" }
];

// 表格字段直接使用 getSampleInfo 返回 list 中的原字段
const tableColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 180 },
  { prop: "itemShortName", label: "简称", minWidth: 120 },
  { prop: "resultValue", label: "报告值", minWidth: 120 }
];

function getCurrentUserCheckGroupForSelect() {
  // `searchSelectVal` 会传入分页/keyword 等参数；该接口不需要入参，直接忽略即可
  return getCurrentUserCheckGroup();
}

// 项目里返回码存在 0 和 200 两种成功语义，这里统一收口
function isRequestSuccess(res) {
  return res?.code == 0 || res?.code == 200;
}

// ShowTable 内部自己持有 tableData，这里只在需要拼预览时读取当前表格数据
function getSampleOneTableData() {
  return sampleOneTableRef.value?.tableData || [];
}

function getSampleTwoTableData() {
  return sampleTwoTableRef.value?.tableData || [];
}

// 纯接口请求层：只负责按样本号和检验组取数，不处理页面状态
function getSampleInfoApi({ sampleNo, groupId }) {
  if (!sampleNo || !groupId) {
    return Promise.resolve({ code: 200, data: [] });
  }

  return ybjy_left_getSampleInfo({
    sampleNo,
    groupId: Number(groupId)
  });
}

async function sampleOneGetListApi() {
  const sampleNo = sampleOneForm.value.sampleNo?.trim();
  const groupId = sampleOneForm.value.groupId || sampleData.value?.groupId;

  const res = await getSampleInfoApi({
    sampleNo,
    groupId
  });
  if (!isRequestSuccess(res)) return res;

  const sampleInfo = Array.isArray(res?.data) ? res.data[0] : res?.data;
  if (!sampleInfo) {
    sampleOneInfo.value = { ...emptyInfoForm };
    return { code: 200, data: [] };
  }

  // 表格走 getListApi，基本信息和顶部表单在这里同步回填
  sampleOneForm.value = {
    ...sampleOneForm.value,
    groupId: sampleInfo?.testGroupId || "",
    testGroupName: sampleInfo?.testGroupName || "",
    checkDate: sampleInfo?.checkDate || "",
    sampleNo: sampleInfo?.sampleNo || ""
  };
  sampleOneInfo.value = {
    ...emptyInfoForm,
    id: sampleInfo?.id || "",
    testGroupId: sampleInfo?.testGroupId || "",
    testGroupName: sampleInfo?.testGroupName || "",
    checkDate: sampleInfo?.checkDate || "",
    sampleNo: sampleInfo?.sampleNo || "",
    patientName: sampleInfo?.patientName || "",
    genderName: sampleInfo?.genderName || "",
    age: sampleInfo?.age || "",
    sampleTypeName: sampleInfo?.sampleTypeName || "",
    barCode: sampleInfo?.barCode || "",
    remarkAge: sampleInfo?.remarkAge || ""
  };

  return {
    ...res,
    data: sampleInfo?.list || []
  };
}

async function sampleTwoGetListApi() {
  const sampleNo = sampleTwoForm.value.sampleNo?.trim();
  const groupId = sampleTwoForm.value.groupId || sampleData.value?.groupId;

  const res = await getSampleInfoApi({
    sampleNo,
    groupId
  });
  if (!isRequestSuccess(res)) return res;

  const sampleInfo = Array.isArray(res?.data) ? res.data[0] : res?.data;
  if (!sampleInfo) {
    sampleTwoInfo.value = { ...emptyInfoForm };
    return { code: 200, data: [] };
  }

  // 样本二和样本一共用请求层，但页面状态各自独立处理
  sampleTwoForm.value = {
    ...sampleTwoForm.value,
    groupId: sampleInfo?.testGroupId || "",
    testGroupName: sampleInfo?.testGroupName || "",
    checkDate: sampleInfo?.checkDate || "",
    sampleNo: sampleInfo?.sampleNo || ""
  };
  sampleTwoInfo.value = {
    ...emptyInfoForm,
    id: sampleInfo?.id || "",
    testGroupId: sampleInfo?.testGroupId || "",
    testGroupName: sampleInfo?.testGroupName || "",
    checkDate: sampleInfo?.checkDate || "",
    sampleNo: sampleInfo?.sampleNo || "",
    patientName: sampleInfo?.patientName || "",
    genderName: sampleInfo?.genderName || "",
    age: sampleInfo?.age || "",
    sampleTypeName: sampleInfo?.sampleTypeName || "",
    barCode: sampleInfo?.barCode || "",
    remarkAge: sampleInfo?.remarkAge || ""
  };

  return {
    ...res,
    data: sampleInfo?.list || []
  };
}

function open(data) {
  visible.value = true;
  sampleData.value = data || null;

  // 打开弹窗时先用当前选中样本预填，再触发样本一真实查询覆盖展示
  const currentGroup = data?.testGroupName || data?.groupName || "当前检验组";
  sampleOneForm.value = {
    groupId: data?.groupId || "",
    testGroupName: data?.testGroupName || data?.groupName || currentGroup,
    checkDate: data?.checkDate || "",
    sampleNo: data?.sampleNo || "",
    isInvalidSample: false
  };
  sampleOneInfo.value = {
    ...emptyInfoForm,
    id: data?.id || "",
    testGroupId: data?.testGroupId || data?.groupId || "",
    testGroupName: data?.testGroupName || data?.groupName || currentGroup,
    checkDate: data?.checkDate || "",
    sampleNo: data?.sampleNo || "",
    patientName: data?.patientName || "",
    genderName: data?.genderName || "",
    age: data?.age || "",
    sampleTypeName: data?.sampleTypeName || "",
    barCode: data?.barCode || "",
    remarkAge: data?.remarkAge || ""
  };
  sampleTwoForm.value = {
    ...emptyTopForm,
    groupId: data?.groupId || "",
    testGroupName: currentGroup
  };
  sampleTwoInfo.value = { ...emptyInfoForm };

  targetForm.value = {
    sampleThreeInspectionGroup: data?.groupId || "",
    testGroupName: currentGroup,
    sampleThreeInspectionTime: "",
    sampleThreeSampleNo: ""
  };
  targetInfo.value = { ...emptyInfoForm };
  targetItems.value = [];

  sampleOneSelection.value = [];
  sampleTwoSelection.value = [];
  nextTick(() => {
    handleLoadSampleOne();
  });
}

async function handleLoadSampleOne() {
  const sampleNo = sampleOneForm.value.sampleNo?.trim();
  const groupId = sampleOneForm.value.groupId || sampleData.value?.groupId;

  if (!sampleNo) {
    ElMessage.warning("请输入样本一样本号");
    return;
  }
  if (!groupId) {
    ElMessage.warning("请选择样本一检验小组");
    return;
  }

  sampleOneInfo.value = { ...emptyInfoForm };
  sampleOneSelection.value = [];
  sampleOneTableRef.value?.elTableRef?.clearSelection?.();
  if (!sampleOneTableRef.value?.getList) {
    return;
  }

  try {
    const res = await sampleOneTableRef.value?.getList();
    if (!isRequestSuccess(res)) {
      ElMessage.error(res?.message || "查询样本一信息失败");
      return;
    }
    if (!sampleOneInfo.value.sampleNo) {
      ElMessage.warning("未查询到样本一信息");
    }
  } catch (error) {
    console.error("查询样本一信息失败:", error);
    ElMessage.error("查询样本一信息失败");
  }
}

async function handleLoadSampleTwo() {
  const sampleNo = sampleTwoForm.value.sampleNo?.trim();
  const groupId = sampleTwoForm.value.groupId || sampleData.value?.groupId;

  if (!sampleNo) {
    ElMessage.warning("请输入样本二样本号");
    return;
  }
  if (!groupId) {
    ElMessage.warning("请选择样本二检验小组");
    return;
  }

  sampleTwoInfo.value = { ...emptyInfoForm };
  sampleTwoSelection.value = [];
  sampleTwoTableRef.value?.elTableRef?.clearSelection?.();
  if (!sampleTwoTableRef.value?.getList) {
    return;
  }

  try {
    const res = await sampleTwoTableRef.value?.getList();
    if (!isRequestSuccess(res)) {
      ElMessage.error(res?.message || "查询样本二信息失败");
      return;
    }
    if (!sampleTwoInfo.value.sampleNo) {
      ElMessage.warning("未查询到样本二信息");
    }
  } catch (error) {
    console.error("查询样本二信息失败:", error);
    ElMessage.error("查询样本二信息失败");
  }
}

function getMergedItems() {
  const leftItems = sampleOneSelection.value.length ? sampleOneSelection.value : getSampleOneTableData();
  const rightItems = sampleTwoSelection.value.length ? sampleTwoSelection.value : getSampleTwoTableData();
  // 目标样本仍是前端预览，因此这里直接基于两侧表格当前数据生成
  return leftItems.concat(rightItems).map((item, index) => ({
    id: `target_${index}`,
    itemName: item?.itemName || "",
    itemShortName: item?.itemShortName || "",
    resultValue: item?.resultValue || ""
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
    ...targetForm.value,
    sampleThreeInspectionGroup: targetForm.value.sampleThreeInspectionGroup || sampleOneForm.value.groupId || sampleTwoForm.value.groupId,
    testGroupName: targetForm.value.testGroupName || sampleOneForm.value.testGroupName || sampleTwoForm.value.testGroupName,
    sampleThreeInspectionTime: targetForm.value.sampleThreeInspectionTime || sampleOneForm.value.checkDate || sampleTwoForm.value.checkDate
  };

  targetInfo.value = {
    testGroupId: targetForm.value.sampleThreeInspectionGroup,
    testGroupName: targetForm.value.testGroupName,
    checkDate: targetForm.value.sampleThreeInspectionTime,
    sampleNo: targetForm.value.sampleThreeSampleNo,
    patientName: sampleOneInfo.value.patientName || sampleTwoInfo.value.patientName,
    genderName: sampleOneInfo.value.genderName || sampleTwoInfo.value.genderName,
    age: sampleOneInfo.value.age || sampleTwoInfo.value.age,
    sampleTypeName: sampleOneInfo.value.sampleTypeName || sampleTwoInfo.value.sampleTypeName,
    barCode: sampleOneInfo.value.barCode || sampleTwoInfo.value.barCode,
    remarkAge: sampleOneInfo.value.remarkAge || sampleTwoInfo.value.remarkAge
  };

  targetItems.value = getMergedItems();
  ElMessage.success("目标样本预览已生成");
}

// 表格多选只参与目标样本预览，不直接参与接口请求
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
  if (!targetForm.value.sampleThreeSampleNo?.trim()) {
    ElMessage.warning("请输入目标样本号");
    return;
  }
  if (!targetForm.value.sampleThreeInspectionTime) {
    ElMessage.warning("请选择目标检验日期");
    return;
  }
  if (!targetForm.value.sampleThreeInspectionGroup) {
    ElMessage.warning("请选择目标检验小组");
    return;
  }
  if (!sampleOneInfo.value.id || !sampleTwoInfo.value.id) {
    ElMessage.warning("样本信息不完整，请重新查询样本后再试");
    return;
  }

  mergeLoading.value = true;
  // 执行合并只提交 mergeInspection 明确要求的 DTO 字段
  ybjy_left_mergeInspection({
    sampleIdOne: Number(sampleOneInfo.value.id),
    isInvalidSampleOne: sampleOneForm.value.isInvalidSample ? 1 : 0,
    sampleIdTwo: Number(sampleTwoInfo.value.id),
    isInvalidSampleTwo: sampleTwoForm.value.isInvalidSample ? 1 : 0,
    sampleThreeInspectionTime: targetForm.value.sampleThreeInspectionTime,
    sampleThreeSampleNo: targetForm.value.sampleThreeSampleNo.trim(),
    sampleThreeInspectionGroup: Number(targetForm.value.sampleThreeInspectionGroup)
  })
    .then((res) => {
      if (!isRequestSuccess(res)) {
        ElMessage.error(res?.message || "执行合并失败");
        return;
      }
      ElMessage.success("执行合并成功");
      handleClose();
    })
    .catch((error) => {
      console.error("执行合并失败:", error);
      ElMessage.error("执行合并失败");
    })
    .finally(() => {
      mergeLoading.value = false;
    });
}

function handleClose() {
  visible.value = false;
  sampleData.value = null;
  // 关闭时统一回到初始态，避免下次打开残留上一次查询和预览结果
  sampleOneForm.value = { ...emptyTopForm };
  sampleTwoForm.value = { ...emptyTopForm };
  targetForm.value = {
    sampleThreeInspectionGroup: "",
    testGroupName: "",
    sampleThreeInspectionTime: "",
    sampleThreeSampleNo: ""
  };
  sampleOneInfo.value = { ...emptyInfoForm };
  sampleTwoInfo.value = { ...emptyInfoForm };
  targetInfo.value = { ...emptyInfoForm };
  targetItems.value = [];
  sampleOneSelection.value = [];
  sampleTwoSelection.value = [];
  mergeLoading.value = false;
}

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="合并检验单" width="80%" top="4vh" :close-on-click-modal="false" destroy-on-close @close="handleClose">
    <div class="merge-layout">
      <el-alert type="info" :closable="false" show-icon class="merge-alert" title="样本一自动带入并查询，样本二可通过样本号查询，目标样本列表为前端预览，执行合并调用真实接口。" />

      <!-- 三列结构：样本一、样本二、目标样本 -->
      <div class="merge-columns">
        <!--样本1-->
        <div class="merge-column">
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
                  <searchSelectVal v-model="sampleOneForm.groupId" placeholder="请选择" :httpFn="getCurrentUserCheckGroupForSelect" label="tname" value="id" :includeKeyword="false" :defaults="sampleOneGroupDefaults" />
                </div>
                <div class="top-field">
                  <span class="top-label">检验日期</span>
                  <el-date-picker v-model="sampleOneForm.checkDate" type="date" placeholder="请选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
                </div>
                <div class="top-field">
                  <span class="top-label">样本号</span>
                  <el-input v-model="sampleOneForm.sampleNo" placeholder="请输入样本号" @keyup.enter="handleLoadSampleOne" />
                </div>
              </div>
              <div class="card-footer">
                <el-checkbox v-model="sampleOneForm.isInvalidSample">合并后作废</el-checkbox>
              </div>
            </section>
          </div>

          <section class="merge-card info-card">
            <div class="merge-card-head merge-card-head-inner">
              <div class="info-title">样本一基本信息</div>
              <el-tag type="primary" effect="light">项目 {{ getSampleOneTableData().length }}</el-tag>
            </div>
            <div class="info-grid">
              <div v-for="field in infoFields" :key="field.key" class="info-field">
                <span class="info-label">{{ field.label }}</span>
                <el-input :model-value="sampleOneInfo[field.key]" readonly />
              </div>
            </div>
            <div style="height: 300px">
              <ShowTable ref="sampleOneTableRef" :getListApi="sampleOneGetListApi" :columns="tableColumns" :paginationIsShow="false" :indexType="false" :isShowSelection="true" :selectionWidth="44" @handleSelectionChange="handleSampleOneSelectionChange" />
            </div>
          </section>
        </div>

        <div class="operator-box">
          <el-button type="primary" plain class="operator-button" circle @click="handleLoadSampleTwo">
            <el-icon :size="24"><Plus /></el-icon>
          </el-button>
        </div>

        <!--样本2-->
        <div class="merge-column">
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
                  <searchSelectVal v-model="sampleTwoForm.groupId" placeholder="请选择" :httpFn="getCurrentUserCheckGroupForSelect" label="tname" value="id" :includeKeyword="false" :defaults="sampleTwoGroupDefaults" />
                </div>
                <div class="top-field">
                  <span class="top-label">检验日期</span>
                  <el-date-picker v-model="sampleTwoForm.checkDate" type="date" placeholder="请选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
                </div>
                <div class="top-field">
                  <span class="top-label">样本号</span>
                  <el-input v-model="sampleTwoForm.sampleNo" placeholder="请输入样本号" @keyup.enter="handleLoadSampleTwo" />
                </div>
              </div>
              <div class="card-footer">
                <el-checkbox v-model="sampleTwoForm.isInvalidSample">合并后作废</el-checkbox>
              </div>
            </section>
          </div>

          <section class="merge-card info-card">
            <div class="merge-card-head merge-card-head-inner">
              <div class="info-title">样本二基本信息</div>
              <el-tag effect="light">项目 {{ getSampleTwoTableData().length }}</el-tag>
            </div>
            <div class="info-grid">
              <div v-for="field in infoFields" :key="field.key" class="info-field">
                <span class="info-label">{{ field.label }}</span>
                <el-input :model-value="sampleTwoInfo[field.key]" readonly />
              </div>
            </div>
            <div style="height: 300px">
              <ShowTable ref="sampleTwoTableRef" :getListApi="sampleTwoGetListApi" :columns="tableColumns" :paginationIsShow="false" :indexType="false" :isShowSelection="true" :selectionWidth="44" @handleSelectionChange="handleSampleTwoSelectionChange" />
            </div>
          </section>
        </div>

        <div class="operator-box">
          <!-- 这里只生成前端预览，不调用后端合并接口 -->
          <el-button type="primary" class="operator-button operator-button-arrow" circle @click="handleBuildTarget">
            <el-icon :size="24"><DArrowRight /></el-icon>
          </el-button>
        </div>

        <!--样本3-->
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
                  <searchSelectVal v-model="targetForm.sampleThreeInspectionGroup" placeholder="请选择" :httpFn="getCurrentUserCheckGroupForSelect" label="tname" value="id" :includeKeyword="false" :defaults="targetGroupDefaults" />
                </div>
                <div class="top-field">
                  <span class="top-label">检验日期</span>
                  <el-date-picker v-model="targetForm.sampleThreeInspectionTime" type="date" placeholder="请选择日期" format="YYYY-MM-DD" value-format="YYYY-MM-DD" style="width: 100%" />
                </div>
                <div class="top-field">
                  <span class="top-label">样本号</span>
                  <el-input v-model="targetForm.sampleThreeSampleNo" placeholder="请输入样本号" />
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
              <ShowTable :data="targetItems" :columns="tableColumns" :paginationIsShow="false" :indexType="false" :isShowSelection="true" :selectionWidth="44" />
            </div>
          </section>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="footer-actions">
        <el-button type="primary" size="large" class="execute-button" :loading="mergeLoading" @click="handleExecuteMerge">执行合并</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
// 整体布局：上方提示 + 下方三列内容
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
  display: flex;
  gap: 12px;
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

// 卡片容器：统一维护三列区域的边框、阴影和背景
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

// 顶部表单区与基础信息区都采用规则网格，便于保持三列对齐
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
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--operator-size);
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

// 基础信息区固定三列，避免信息项过多时挤压表格高度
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
  // 小屏时收成单列流式布局，避免三列宽度被压缩过度
  .merge-columns {
    --merge-gap: 18px;
    grid-template-columns: minmax(0, 1fr);
  }

  .merge-stage-wrap.has-next {
    padding-bottom: 58px;
  }
}
</style>
