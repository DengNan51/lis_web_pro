<script setup>
import { computed, nextTick, ref } from "vue";
import { ElMessage } from "element-plus";
import { Plus, DArrowRight } from "@element-plus/icons-vue";
import dayjs from "dayjs";
import { getCurrentUserCheckGroup, ybjy_left_getSampleInfo, ybjy_left_mergeInspection } from "@/api/server/ybjy/ybjy_left_yb";
import ShowTable from "@/components/showTable/index.vue";
import { useDicts } from "@/hooks/useDicts";

// 样本一、样本二顶部查询区使用的表单结构，对齐 getSampleInfo 入参与页面操作状态
const emptyTopForm = {
  groupId: "",
  testGroupName: "",
  checkDate: "",
  sampleNo: ""
};

// 三块基础信息展示区共用的对象结构，对齐 getSampleInfo 返回主信息字段
const emptyInfoForm = {
  id: "",
  groupId: "",
  testGroup: "",
  checkDate: "",
  sampleNo: "",
  patientName: "",
  patientSex: "",
  age: "",
  sampleTypeName: "",
  barCode: "",
  remarkAge: ""
};

const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  }
});
const emit = defineEmits(["refresh"]);

const visible = ref(false);
const sampleData = ref(null);
const sampleOneTableRef = ref(null);
const sampleTwoTableRef = ref(null);
const { dicts } = useDicts(["gender"]);

// 根据性别字典把接口值转成展示文本
const getGenderText = (value) => {
  return dicts.value.gender?.find((item) => item.value == value)?.name;
};

// 下拉选择检验组后，把名称写回对应表单，供基本信息展示使用
const handleGroupChange = (formData, _value, item) => {
  formData.testGroupName = item?.tname || "";
};

// 样本一、样本二保持独立状态，目标样本默认沿用样本一信息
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
const mergeLoading = ref(false);
const sampleOneLoading = ref(false);
const sampleTwoLoading = ref(false);

// 计算属性：目标样本默认展示样本一信息
const targetSampleInfo = computed(() => {
  return {
    ...emptyInfoForm,
    ...sampleOneInfo.value
  };
});

// 计算属性：合并后基本信息跟随当前目标样本来源展示
const mergedInfo = computed(() => {
  return {
    ...emptyInfoForm,
    ...targetSampleInfo.value,
    // 目标样本顶部可编辑字段修改后，实时同步到合并后基本信息
    testGroup: targetForm.value.testGroupName,
    checkDate: targetForm.value.sampleThreeInspectionTime,
    sampleNo: targetForm.value.sampleThreeSampleNo
  };
});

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

// 计算属性：目标样本检验小组默认回显，便于继续修改
const targetGroupDefaults = computed(() => {
  if (!targetForm.value.sampleThreeInspectionGroup && !targetForm.value.testGroupName) {
    return [];
  }
  return [{ id: targetForm.value.sampleThreeInspectionGroup, tname: targetForm.value.testGroupName }];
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
  return "目标样本默认显示样本一信息，检验组、时间、样本号可继续修改";
});

// 计算属性：样本一项目数量（用于 UI 展示/按钮文案）
const sampleOneItemCount = computed(() => {
  return sampleOneTableRef.value?.tableData?.length;
});

// 计算属性：样本二项目数量（用于 UI 展示/按钮文案）
const sampleTwoItemCount = computed(() => {
  return sampleTwoTableRef.value?.tableData?.length;
});

// 计算属性：合并后项目列表按项目名称去重，重复项目保留样本一数据
const mergedTableData = computed(() => {
  const sampleOneList = sampleOneTableRef.value?.tableData || [];
  const sampleTwoList = sampleTwoTableRef.value?.tableData || [];
  const mergedList = [];
  const itemNameMap = new Map();

  sampleOneList.forEach((item) => {
    itemNameMap.set(item.itemName, true);
    mergedList.push(item);
  });

  sampleTwoList.forEach((item) => {
    if (itemNameMap.has(item.itemName)) {
      return;
    }
    itemNameMap.set(item.itemName, true);
    mergedList.push(item);
  });

  return mergedList;
});

// 计算属性：合并后项目总数
const mergedItemCount = computed(() => {
  return mergedTableData.value.length;
});

const infoFields = [
  { key: "testGroup", label: "检验小组" },
  { key: "checkDate", label: "检验日期" },
  { key: "sampleNo", label: "样本号" },
  { key: "patientName", label: "姓名" },
  { key: "patientSex", label: "性别" },
  { key: "age", label: "年龄" },
  { key: "sampleTypeName", label: "样本类型" },
  { key: "barCode", label: "条码号" }
];

const tableColumns = [
  { prop: "itemName", label: "项目名称", minWidth: 180 },
  { prop: "itemShortName", label: "简称", minWidth: 120 },
  { prop: "resultValue", label: "报告值", minWidth: 120 }
];

// 统一日期展示格式：只保留年月日，兼容接口返回包含时分秒的场景
const formatDateToYmd = (dateValue) => {
  if (!dateValue) {
    return "";
  }
  return dayjs(dateValue).format("YYYY-MM-DD");
};

// 生成基础信息展示对象
const createInfoForm = (data = {}) => {
  // 年龄文案：避免 null + null 被 JS 隐式计算成 0
  // 年龄为 0 时不展示，只展示有实际年龄值的数据
  const ageText = data?.age ? `${data?.age}${data?.ageUnitName || ""}` : "";
  return {
    ...emptyInfoForm,
    id: data?.id,
    groupId: data?.groupId,
    testGroup: data?.testGroup || data?.testGroupName,
    checkDate: formatDateToYmd(data?.checkDate),
    sampleNo: data?.sampleNo,
    patientName: data?.patientName,
    patientSex: data?.patientSexName || getGenderText(data?.patientSex),
    // 年龄展示需要拼接单位
    age: ageText,
    sampleTypeName: data?.sampleTypeName,
    barCode: data?.barCode,
    remarkAge: data?.remarkAge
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

// 规范化弹窗传入样本数据
const normalizeSampleData = (data = {}) => {
  return {
    ...data,
    groupId: data?.groupId,
    testGroupName: data?.testGroupName || data?.testGroup || "",
    checkDate: formatDateToYmd(data?.checkDate)
  };
};

// 写入样本信息：同步顶部查询表单与基础信息展示区
// formRef/infoRef: 样本一/样本二对应的响应式引用
// sampleInfo: getSampleInfo 返回的主信息对象
const setSampleData = (formRef, infoRef, sampleInfo) => {
  // 查询条件以上方表单为准，避免接口回填把用户输入覆盖掉
  infoRef.value = createInfoForm({
    ...sampleInfo,
    groupId: formRef.value.groupId,
    testGroupName: formRef.value.testGroupName,
    checkDate: formatDateToYmd(formRef.value.checkDate),
    sampleNo: formRef.value.sampleNo
  });
};

// 同步目标样本默认值：默认展示样本一信息
const syncTargetFormWithSource = () => {
  const currentTargetInfo = targetSampleInfo.value;
  targetForm.value = {
    ...targetForm.value,
    sampleThreeInspectionGroup: currentTargetInfo.groupId,
    testGroupName: currentTargetInfo.testGroup,
    sampleThreeInspectionTime: formatDateToYmd(currentTargetInfo.checkDate),
    sampleThreeSampleNo: currentTargetInfo.sampleNo
  };
};

// 查询样本信息并返回检验项目列表（供 ShowTable 渲染）
// - 表单缺关键字段时直接返回空列表，并清空基础信息展示
// - 接口返回结构兼容数组/对象两种形式
const getSampleList = async (formRef, infoRef) => {
  const sampleNo = formRef.value.sampleNo?.trim();
  const groupId = formRef.value.groupId;

  if (!sampleNo || !groupId) {
    infoRef.value = { ...emptyInfoForm };
    return { code: 200, data: [] };
  }

  // 查询时间取顶部表单选择的检验日期
  const currentInspectionTime = formRef.value.checkDate;
  const res = await ybjy_left_getSampleInfo({
    // id 取顶部检验小组选择值
    // id: Number(groupId),
    sampleNo,
    groupId: Number(groupId),
    inspectionTime: formatDateToYmd(currentInspectionTime),
    status: 1
  });
  if (!isRequestSuccess(res)) return res;

  const sampleInfo = Array.isArray(res?.data) ? res.data[0] : res?.data;
  if (!sampleInfo) {
    infoRef.value = { ...emptyInfoForm };
    return { code: 200, data: [] };
  }

  setSampleData(formRef, infoRef, sampleInfo);
  if (formRef == sampleOneForm) {
    syncTargetFormWithSource();
  }

  return {
    ...res,
    data: sampleInfo?.list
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
  const normalizedData = normalizeSampleData(data);
  sampleData.value = normalizedData;

  // 样本一
  sampleOneForm.value = {
    groupId: normalizedData?.groupId,
    testGroupName: normalizedData?.testGroupName,
    checkDate: formatDateToYmd(normalizedData?.checkDate),
    sampleNo: normalizedData?.sampleNo
  };
  sampleOneInfo.value = createInfoForm(normalizedData);

  // 样本二
  sampleTwoForm.value = {
    ...emptyTopForm
  };
  sampleTwoInfo.value = {
    ...emptyInfoForm
  };

  // 目标样本
  targetForm.value = {
    sampleThreeInspectionGroup: normalizedData?.groupId,
    testGroupName: normalizedData?.testGroupName,
    sampleThreeInspectionTime: formatDateToYmd(normalizedData?.checkDate),
    sampleThreeSampleNo: normalizedData?.sampleNo
  };

  nextTick(() => {
    handleLoadSampleOne();
  });
};

// 点击“加载样本”：校验输入后直接触发表格查询，由表格内部完成数据刷新
// tableRef: ShowTable 实例引用（依赖其 getList 方法）
// formRef/infoRef: 当前样本（样本一/样本二）的顶部表单与基础信息引用
const handleLoadSample = async (tableRef, formRef, infoRef, sampleLabel, loadingRef) => {
  if (loadingRef.value) {
    return;
  }
  const sampleNo = formRef.value.sampleNo?.trim();
  const groupId = formRef.value.groupId;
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
    loadingRef.value = true;
    await tableRef.value?.getList();
    // 查询完成后，如果没有返回项目数据，给出明确提示
    if (!tableRef.value?.tableData?.length) {
      // ElMessage.warning(`${sampleLabel}无查询数据`);
      ElMessage.warning(`样本无明细数据，无需合并`);
    }
  } catch (error) {
    console.error(`查询${sampleLabel}信息失败:`, error);
  } finally {
    loadingRef.value = false;
  }
};

// 样本一加载入口（复用通用加载逻辑）
const handleLoadSampleOne = async () => {
  await handleLoadSample(sampleOneTableRef, sampleOneForm, sampleOneInfo, "样本一", sampleOneLoading);
};

// 样本二加载入口（复用通用加载逻辑）
const handleLoadSampleTwo = async () => {
  await handleLoadSample(sampleTwoTableRef, sampleTwoForm, sampleTwoInfo, "样本二", sampleTwoLoading);
};

// 执行合并：补齐目标默认值 -> 校验必填 -> 调用 merge 接口 -> 成功后关闭并重置
const handleExecuteMerge = () => {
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
  // 执行合并前必须保证样本一、样本二都已查询出检验项目
  if (!sampleOneItemCount.value || !sampleTwoItemCount.value) {
    ElMessage.warning("样本1、样本2查询结果都必须大于0");
    return;
  }

  mergeLoading.value = true;
  // 执行合并只提交 mergeInspection 明确要求的 DTO 字段
  ybjy_left_mergeInspection({
    sampleIdOne: Number(sampleOneInfo.value.id),
    sampleIdTwo: Number(sampleTwoInfo.value.id),
    sampleThreeInspectionTime: targetForm.value.sampleThreeInspectionTime,
    sampleThreeSampleNo: targetForm.value.sampleThreeSampleNo.trim(),
    sampleThreeInspectionGroup: Number(targetForm.value.sampleThreeInspectionGroup)
  })
    .then((res) => {
      if (!isRequestSuccess(res)) {
        ElMessage.error(res?.message);
        return;
      }
      ElMessage.success("执行合并成功");
      // 合并成功后通知父级刷新左侧 table
      emit("refresh");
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
    testGroupName: "",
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
  <el-dialog v-model="visible" class="merge-dialog" title="合并检验单" width="80%" top="4vh" :close-on-click-modal="false" destroy-on-close @close="handleClose">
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
                  <searchSelectVal v-model="sampleOneForm.groupId" placeholder="请选择" :httpFn="getCurrentUserCheckGroupForSelect" label="tname" value="id" :includeKeyword="false" :defaults="sampleOneGroupDefaults" @change="(value, item) => handleGroupChange(sampleOneForm, value, item)" />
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
                <el-button type="primary" plain @click="handleLoadSampleOne">查询</el-button>
              </div>
            </section>
          </div>

          <section class="merge-card info-card" v-loading="sampleOneLoading">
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
          <div class="operator-button operator-button-plain">
            <el-icon :size="24"><Plus /></el-icon>
          </div>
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
                  <searchSelectVal v-model="sampleTwoForm.groupId" placeholder="请选择" :httpFn="getCurrentUserCheckGroupForSelect" label="tname" value="id" :includeKeyword="false" :defaults="sampleTwoGroupDefaults" @change="(value, item) => handleGroupChange(sampleTwoForm, value, item)" />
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
                <el-button type="primary" plain @click="handleLoadSampleTwo">查询</el-button>
              </div>
            </section>
          </div>

          <section class="merge-card info-card" v-loading="sampleTwoLoading">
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
          <div class="operator-button operator-button-arrow">
            <el-icon :size="24"><DArrowRight /></el-icon>
          </div>
        </div>

        <!--样本3-->
        <div class="merge-column">
          <div class="merge-stage-wrap">
            <section class="merge-card merge-card-target merge-stage-card">
              <div class="merge-card-head">
                <div>
                  <div class="merge-card-title">目标样本</div>
                  <div class="merge-card-desc">默认显示样本一信息，检验组、时间、样本号可修改</div>
                </div>
                <el-tag type="warning" effect="light">目标样本</el-tag>
              </div>
              <div class="top-form-grid">
                <div class="top-field">
                  <span class="top-label">检验小组</span>
                  <searchSelectVal
                    v-model="targetForm.sampleThreeInspectionGroup"
                    placeholder="请选择"
                    :httpFn="getCurrentUserCheckGroupForSelect"
                    label="tname"
                    value="id"
                    :includeKeyword="false"
                    :defaults="targetGroupDefaults"
                    @change="(value, item) => handleGroupChange(targetForm, value, item)"
                  />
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
              <el-tag type="warning" effect="light">项目 {{ mergedItemCount }}</el-tag>
            </div>
            <div class="info-grid">
              <div v-for="field in infoFields" :key="field.key" class="info-field">
                <span class="info-label">{{ field.label }}</span>
                <el-input :model-value="mergedInfo[field.key]" readonly />
              </div>
            </div>
            <div style="height: 300px">
              <ShowTable :data="mergedTableData" :columns="tableColumns" :paginationIsShow="false" :indexType="false" />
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
  justify-content: flex-end;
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
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  box-shadow: 0 8px 20px rgba(64, 158, 255, 0.16);
}

.operator-button-plain {
  color: var(--el-color-primary);
  background: var(--el-fill-color-blank);
  border: 1px solid var(--el-color-primary);
}

.operator-button-arrow {
  color: var(--el-color-white);
  background: var(--el-color-primary);
  border: 1px solid var(--el-color-primary);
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

// 合并检验单弹窗最小宽度
:deep(.merge-dialog) {
  min-width: 1500px;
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
