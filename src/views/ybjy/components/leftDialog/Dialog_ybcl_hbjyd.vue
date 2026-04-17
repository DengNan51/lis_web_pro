<script setup>
import { computed, nextTick, ref } from "vue";
import { ElMessage } from "element-plus";
import { Plus, DArrowRight } from "@element-plus/icons-vue";
import { getCurrentUserCheckGroup, ybjy_left_getSampleInfo, ybjy_left_mergeInspection } from "@/api/server/ybjy/ybjy_left_yb";
import ShowTable from "@/components/showTable/index.vue";

// 样本一、样本二顶部查询区使用的表单结构，对齐 getSampleInfo 入参与页面操作状态
const emptyTopForm = {
  groupId: "",
  groupName: "",
  checkDate: "",
  sampleNo: "",
  isInvalidSample: false
};

// 三块基础信息展示区共用的对象结构，对齐 getSampleInfo 返回主信息字段
const emptyInfoForm = {
  id: "",
  groupId: "",
  groupName: "",
  checkDate: "",
  sampleNo: "",
  patientName: "",
  genderName: "",
  age: "",
  sampleTypeName: "",
  barCode: "",
  remarkAge: ""
};

const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupName: {
    type: String,
    default: ""
  }
});

const visible = ref(false);
const sampleData = ref(null);
const sampleOneTableRef = ref(null);
const sampleTwoTableRef = ref(null);

// 样本一、样本二保持独立状态，目标样本只保留真实接口需要的字段
const sampleOneForm = ref({ ...emptyTopForm });
const sampleTwoForm = ref({ ...emptyTopForm });
const targetForm = ref({
  sampleThreeInspectionGroup: "",
  groupName: "",
  sampleThreeInspectionTime: "",
  sampleThreeSampleNo: ""
});

const sampleOneInfo = ref({ ...emptyInfoForm });
const sampleTwoInfo = ref({ ...emptyInfoForm });
const mergeLoading = ref(false);

// 下拉默认值来自当前页面已选样本或查询结果，保证弹窗打开后可直接回显
const sampleOneGroupDefaults = computed(() => {
  if (!sampleOneForm.value.groupId && !sampleOneForm.value.groupName) {
    return [];
  }
  return [{ id: sampleOneForm.value.groupId, tname: sampleOneForm.value.groupName }];
});

const sampleTwoGroupDefaults = computed(() => {
  if (!sampleTwoForm.value.groupId && !sampleTwoForm.value.groupName) {
    return [];
  }
  return [{ id: sampleTwoForm.value.groupId, tname: sampleTwoForm.value.groupName }];
});

const targetGroupDefaults = computed(() => {
  if (!targetForm.value.sampleThreeInspectionGroup && !targetForm.value.groupName) {
    return [];
  }
  return [{ id: targetForm.value.sampleThreeInspectionGroup, tname: targetForm.value.groupName }];
});

// 计算属性：样本一标题（有患者名就带上，便于确认当前样本）
const sampleOneTitle = computed(() => {
  return sampleData.value?.patientName ? `样本一【${sampleData.value.patientName}】` : "样本一【采样该患者信息】";
});

// 计算属性：合并前的提示文案（按当前必填校验结果给出指引）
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
  return "请确认目标样本信息和作废选项后执行合并";
});

// 计算属性：目标样本基础信息（以目标表单为准，患者信息优先取已加载样本）
const targetInfo = computed(() => {
  return {
    ...emptyInfoForm,
    groupId: targetForm.value.sampleThreeInspectionGroup,
    groupName: targetForm.value.groupName,
    checkDate: targetForm.value.sampleThreeInspectionTime,
    sampleNo: targetForm.value.sampleThreeSampleNo,
    patientName: sampleOneInfo.value.patientName || sampleTwoInfo.value.patientName,
    genderName: sampleOneInfo.value.genderName || sampleTwoInfo.value.genderName,
    age: sampleOneInfo.value.age || sampleTwoInfo.value.age,
    sampleTypeName: sampleOneInfo.value.sampleTypeName || sampleTwoInfo.value.sampleTypeName,
    barCode: sampleOneInfo.value.barCode || sampleTwoInfo.value.barCode,
    remarkAge: sampleOneInfo.value.remarkAge || sampleTwoInfo.value.remarkAge
  };
});

// 计算属性：样本一项目数量（用于 UI 展示/按钮文案）
const sampleOneItemCount = computed(() => {
  return sampleOneTableRef.value?.tableData?.length || 0;
});

// 计算属性：样本二项目数量（用于 UI 展示/按钮文案）
const sampleTwoItemCount = computed(() => {
  return sampleTwoTableRef.value?.tableData?.length || 0;
});

const infoFields = [
  { key: "groupName", label: "检验小组" },
  { key: "checkDate", label: "检验日期" },
  { key: "sampleNo", label: "样本号" },
  { key: "patientName", label: "姓名" },
  { key: "genderName", label: "性别" },
  { key: "age", label: "年龄" },
  { key: "sampleTypeName", label: "样本类型" },
  { key: "barCode", label: "条码号" },
  { key: "remarkAge", label: "年龄" }
];

const tableColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 180 },
  { prop: "itemShortName", label: "简称", minWidth: 120 },
  { prop: "resultValue", label: "报告值", minWidth: 120 }
];

// 生成基础信息展示对象（以 emptyInfoForm 为模板，补齐缺省字段）
// data: 接口返回的样本主信息（可能包含旧字段 testGroupId）
const createInfoForm = (data = {}) => {
  return {
    ...emptyInfoForm,
    id: data?.id || "",
    groupId: data?.groupId || data?.testGroupId || "",
    groupName: data?.groupName || "",
    checkDate: data?.checkDate || "",
    sampleNo: data?.sampleNo || "",
    patientName: data?.patientName || "",
    genderName: data?.genderName || "",
    age: data?.age || "",
    sampleTypeName: data?.sampleTypeName || "",
    barCode: data?.barCode || "",
    remarkAge: data?.remarkAge || ""
  };
};

// 查询当前用户可用检验小组（下拉组件使用）
const getCurrentUserCheckGroupForSelect = () => {
  return getCurrentUserCheckGroup();
};

// 统一判断接口返回是否成功（兼容 code=0 / code=200）
const isRequestSuccess = (res) => {
  return res?.code == 0 || res?.code == 200;
};

// 规范化弹窗传入样本数据（统一成 groupId/groupName，兼容旧字段 testGroupId）
// 统一字段命名：组件内部统一使用 groupId/groupName
// 这里仅兼容 testGroupId，避免旧数据结构影响功能
const normalizeSampleData = (data = {}) => {
  const groupId = data?.groupId || data?.testGroupId || props.groupId || "";
  const groupName = data?.groupName || props.groupName || "";
  return {
    ...data,
    groupId,
    groupName
  };
};

// 写入样本信息：同步顶部查询表单与基础信息展示区
// formRef/infoRef: 样本一/样本二对应的响应式引用
// sampleInfo: getSampleInfo 返回的主信息对象
const setSampleData = (formRef, infoRef, sampleInfo) => {
  formRef.value = {
    ...formRef.value,
    groupId: sampleInfo?.groupId || sampleInfo?.testGroupId || "",
    groupName: sampleInfo?.groupName || "",
    checkDate: sampleInfo?.checkDate || "",
    sampleNo: sampleInfo?.sampleNo || ""
  };
  infoRef.value = createInfoForm(sampleInfo);
};

// 查询样本信息并返回检验项目列表（供 ShowTable 渲染）
// - 表单缺关键字段时直接返回空列表，并清空基础信息展示
// - 接口返回结构兼容数组/对象两种形式
const getSampleList = async (formRef, infoRef) => {
  const sampleNo = formRef.value.sampleNo?.trim();
  const groupId = formRef.value.groupId || sampleData.value?.groupId;

  if (!sampleNo || !groupId) {
    infoRef.value = { ...emptyInfoForm };
    return { code: 200, data: [] };
  }

  const res = await ybjy_left_getSampleInfo({
    sampleNo,
    groupId: Number(groupId)
  });
  if (!isRequestSuccess(res)) return res;

  const sampleInfo = Array.isArray(res?.data) ? res.data[0] : res?.data;
  if (!sampleInfo) {
    infoRef.value = { ...emptyInfoForm };
    return { code: 200, data: [] };
  }

  setSampleData(formRef, infoRef, sampleInfo);

  return {
    ...res,
    data: sampleInfo?.list || []
  };
};

// ShowTable 样本一：适配 getList API（内部会调用 getSampleList 并回填信息）
const sampleOneGetListApi = async () => {
  return getSampleList(sampleOneForm, sampleOneInfo);
};

// ShowTable 样本二：适配 getList API（内部会调用 getSampleList 并回填信息）
const sampleTwoGetListApi = async () => {
  return getSampleList(sampleTwoForm, sampleTwoInfo);
};

// 打开弹窗并初始化三列数据（样本一自动带入并触发首次查询）
const open = (data) => {
  visible.value = true;
  const normalizedData = normalizeSampleData(data || {});
  sampleData.value = normalizedData;

  // 样本一
  sampleOneForm.value = {
    groupId: normalizedData?.groupId || "",
    groupName: normalizedData?.groupName || "",
    checkDate: normalizedData?.checkDate || "",
    sampleNo: normalizedData?.sampleNo || "",
    isInvalidSample: false
  };
  sampleOneInfo.value = createInfoForm({
    ...normalizedData,
    groupId: normalizedData?.groupId || "",
    groupName: normalizedData?.groupName
  });

  // 样本二
  sampleTwoForm.value = {
    ...emptyTopForm
  };
  sampleTwoInfo.value = {
    ...emptyInfoForm
  };

  // 目标样本
  targetForm.value = {
    sampleThreeInspectionGroup: "",
    groupName: "",
    sampleThreeInspectionTime: "",
    sampleThreeSampleNo: ""
  };

  nextTick(() => {
    handleLoadSampleOne();
  });
};

// 点击“加载样本”：校验输入后直接触发表格查询，由表格内部完成数据刷新
// tableRef: ShowTable 实例引用（依赖其 getList 方法）
// formRef/infoRef: 当前样本（样本一/样本二）的顶部表单与基础信息引用
const handleLoadSample = async (tableRef, formRef, infoRef, sampleLabel) => {
  const sampleNo = formRef.value.sampleNo?.trim();
  const groupId = formRef.value.groupId || sampleData.value?.groupId;
  if (!sampleNo) {
    ElMessage.warning(`请输入${sampleLabel}样本号`);
    return;
  }
  if (!groupId) {
    ElMessage.warning(`请选择${sampleLabel}检验小组`);
    return;
  }

  infoRef.value = { ...emptyInfoForm };
  if (!tableRef.value?.getList) {
    return;
  }

  try {
    await tableRef.value?.getList();
  } catch (error) {
    console.error(`查询${sampleLabel}信息失败:`, error);
  }
};

// 样本一加载入口（复用通用加载逻辑）
const handleLoadSampleOne = async () => {
  await handleLoadSample(sampleOneTableRef, sampleOneForm, sampleOneInfo, "样本一");
};

// 样本二加载入口（复用通用加载逻辑）
const handleLoadSampleTwo = async () => {
  await handleLoadSample(sampleTwoTableRef, sampleTwoForm, sampleTwoInfo, "样本二");
};

// 执行合并：补齐目标默认值 -> 校验必填 -> 调用 merge 接口 -> 成功后关闭并重置
const handleExecuteMerge = () => {
  if (!targetForm.value.sampleThreeInspectionGroup) {
    targetForm.value.sampleThreeInspectionGroup = sampleOneForm.value.groupId || sampleTwoForm.value.groupId;
  }
  if (!targetForm.value.groupName) {
    targetForm.value.groupName = sampleOneForm.value.groupName || sampleTwoForm.value.groupName;
  }
  if (!targetForm.value.sampleThreeInspectionTime) {
    targetForm.value.sampleThreeInspectionTime = sampleOneForm.value.checkDate || sampleTwoForm.value.checkDate;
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
};

// 关闭弹窗：统一清空状态，避免下次打开残留上一次的查询/合并信息
const handleClose = () => {
  visible.value = false;
  sampleData.value = null;
  sampleOneForm.value = { ...emptyTopForm };
  sampleTwoForm.value = { ...emptyTopForm };
  targetForm.value = {
    sampleThreeInspectionGroup: "",
    groupName: "",
    sampleThreeInspectionTime: "",
    sampleThreeSampleNo: ""
  };
  sampleOneInfo.value = { ...emptyInfoForm };
  sampleTwoInfo.value = { ...emptyInfoForm };
  mergeLoading.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="合并检验单" width="80%" top="4vh" :close-on-click-modal="false" destroy-on-close @close="handleClose">
    <div class="merge-layout">
      <el-alert type="info" :closable="false" show-icon class="merge-alert" title="样本一自动带入并查询，样本二可通过样本号查询，填写目标样本信息后直接执行真实合并。" />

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
              <el-tag type="primary" effect="light">项目 {{ sampleOneItemCount }}</el-tag>
            </div>
            <div class="info-grid">
              <div v-for="field in infoFields" :key="field.key" class="info-field">
                <span class="info-label">{{ field.label }}</span>
                <el-input :model-value="sampleOneInfo[field.key]" readonly />
              </div>
            </div>
            <div style="height: 300px">
              <ShowTable ref="sampleOneTableRef" :getListApi="sampleOneGetListApi" :columns="tableColumns" :paginationIsShow="false" :indexType="false" />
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
              <el-tag effect="light">项目 {{ sampleTwoItemCount }}</el-tag>
            </div>
            <div class="info-grid">
              <div v-for="field in infoFields" :key="field.key" class="info-field">
                <span class="info-label">{{ field.label }}</span>
                <el-input :model-value="sampleTwoInfo[field.key]" readonly />
              </div>
            </div>
            <div style="height: 300px">
              <ShowTable ref="sampleTwoTableRef" :getListApi="sampleTwoGetListApi" :columns="tableColumns" :paginationIsShow="false" :indexType="false" />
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
                  <div class="merge-card-desc">填写目标样本信息后直接执行合并</div>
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
              <el-tag type="warning" effect="light">自动带出</el-tag>
            </div>
            <div class="info-grid">
              <div v-for="field in infoFields" :key="field.key" class="info-field">
                <span class="info-label">{{ field.label }}</span>
                <el-input :model-value="targetInfo[field.key]" readonly />
              </div>
            </div>
            <div class="target-tip">这里不再做前端拼接预览，执行合并时直接调用真实接口。</div>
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

.target-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 300px;
  border: 1px dashed var(--el-border-color);
  border-radius: 10px;
  color: var(--el-text-color-secondary);
  background: rgba(255, 255, 255, 0.6);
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
