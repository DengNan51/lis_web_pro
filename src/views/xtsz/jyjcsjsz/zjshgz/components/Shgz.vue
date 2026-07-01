<template>
  <div class="h-full w-full flex flex-col">
    <el-scrollbar>
      <div class="flex justify-end items-center mb-2">
        <zy-button type="primary" @click="handleSave">保存</zy-button>
      </div>

      <div class="flex-1 min-h-0 overflow-hidden pr-1">
        <div class="border border-dashed border-[#e5e6eb] rounded p-3">
          <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-attrs="{ labelWidth: 90, gutter: 16 }">
            <template #titleBase>
              <div class="text-[#4e5969] font-medium mb-1">基本信息</div>
              <div class="border-b border-dashed border-[#e5e6eb] mb-2"></div>
            </template>
            <template #titleFilter>
              <div class="text-[#4e5969] font-medium mt-1 mb-1">选择条件</div>
              <div class="border-b border-dashed border-[#e5e6eb] mb-2"></div>
            </template>
            <template #titleDetail>
              <div class="text-[#4e5969] font-medium mt-1 mb-1">规则明细</div>
              <div class="border-b border-dashed border-[#e5e6eb] mb-2"></div>
            </template>
            <!-- 检验小组 -->
            <template #sampleGroup>
              <searchSelectVal
                v-model="form.sampleGroup"
                placeholder="请选择"
                clearable
                class="w-[240px]"
                :httpFn="jyzsz_getTableList"
                :sendData="{ status: 1,isMicrobe:0 }"
                label="tname"
                value="id"
                listName="records"
                pageSizeKey="pageSize"
                pageKey="pageNum"
                :includeKeyword="true"
                :defaults="[{ id: form.sampleGroup, tname: form.sampleGroupName }]"
              />
            </template>
            <!-- 仪器ID -->
            <template #instrumentId>
              <searchSelectVal
                v-model="form.instrumentId"
                placeholder="请选择"
                clearable
                class="w-[240px]"
                :httpFn="yqsz_getTableList"
                :sendData="{ type: 'instrument', status: 1 }"
                label="tname"
                value="id"
                listName="records"
                pageSizeKey="pageSize"
                pageKey="pageNum"
                :includeKeyword="true"
                :defaults="[{ id: form.instrumentId, tname: form.instrumentName }]"
              />
            </template>
            <template #ageRange>
              <div class="flex items-center gap-2">
                <el-input-number v-model="form.ageLow" placeholder="起始年龄" :controls="false" :min="0" style="width: 110px" />
                <span>-</span>
                <el-input-number v-model="form.ageHigh" placeholder="结束年龄" :controls="false" :min="0" style="width: 110px" />
                <el-select v-model="form.ageUnit" style="width: 95px" placeholder="单位" clearable>
                  <el-option v-for="(item, index) in dicts.age_unit" :key="index" :label="item.name" :value="item.value" />
                </el-select>
              </div>
            </template>
          </CustomForm>
        </div>
      </div>
    </el-scrollbar>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, nextTick } from "vue";
import { ElMessage } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import { zjshgz_save, jyzsz_getTableList, yqsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { useFixedDicts, useDicts } from "@/hooks/useDicts";
import { getDictList } from "@/api/server/xtsz/jcsjsz/ywzd.js";
const { fixedDicts } = useFixedDicts([
  "AuditRuleWarningLevelEnum", //警告级别
  "AuditRuleRelationEnum" //规则内关系
]);
const { dicts } = useDicts([
  "dept", //科室
  "age_unit", //年龄单位
  "gender", //性别
  "sample_type", //样本类型
  // "icd" //诊断类型
]);
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  selectedRow: { type: Object, default: () => ({}) }
});
const emits = defineEmits(["save"]);

const formRef = ref();
const emptyForm = {
  id: "",
  sampleGroup: "",
  sampleGroupName: "",
  tname: "",
  ruleGroup: "",
  warnLevel: "",
  relation: "",
  tipFlag: 0,
  instrumentId: "",
  instrumentName: "",
  deptId: "",
  sampleType: "",
  sex: "",
  ageLow: null,
  ageUnit: "",
  ageHigh: null,
  diagnos: [],
  status: 1,
  resultRule: ""
};
const form = reactive({ ...emptyForm });

const diagnosRef = ref();

// 诊断下拉标签统一显示 名称 + 编码
const buildDiagnosisLabel = (item) => {
  return [item?.name, item?.code].filter((val) => val).join(" ");
};

// 远程诊断字典补充展示字段，供下拉显示
const getDiagnosisDictList = async (data) => {
  const res = await getDictList(data);
  res.data.records = (res.data.records || []).map((item) => ({
    ...item,
    displayLabel: buildDiagnosisLabel(item) || item.name
  }));
  return res;
};

// 编辑态下保留已有诊断内容回显
const diagnosisDefaults = computed(() => {
  return (form.diagList || []).map((item) => ({
    ...item,
    displayLabel: buildDiagnosisLabel(item) || item.name
  }));
});

const formConfig = computed(() => [
  // 基本信息
  { type: "slot", label: "", labelWidth: "10px", span: 24, prop: "titleBase" },
  { type: "slot", label: "检验小组", span: 8, prop: "sampleGroup", rules: [{ required: true, message: "请选择", trigger: "blur" }] },
  { type: "input", label: "规则名称", span: 8, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入规则名称" } },
  { type: "input", label: "规则组", span: 8, prop: "ruleGroup", attrs: { placeholder: "请输入规则组" } },
  { type: "select", label: "警示级别", span: 8, prop: "warnLevel", options: fixedDicts.value.AuditRuleWarningLevelEnum, attrs: { placeholder: "请选择警示级别", labelKey: "name", valueKey: "value", clearable: true } },
  { type: "select", label: "规则内关系", span: 8, prop: "relation", options: fixedDicts.value.AuditRuleRelationEnum, attrs: { placeholder: "请选择规则内关系", labelKey: "name", valueKey: "value", clearable: true } },
  { type: "switch", label: "弹窗提示", span: 4, prop: "tipFlag", attrs: { activeValue: 1, inactiveValue: 0 } },
  { type: "switch", label: "是否启用", span: 4, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } },
  // 选择条件
  { type: "slot", label: "", labelWidth: "10px", span: 24, prop: "titleFilter" },
  { type: "slot", label: "仪器", span: 8, prop: "instrumentId" },
  { type: "select", label: "科室", span: 8, prop: "deptId", options: dicts.value.dept, attrs: { placeholder: "请选择科室", labelKey: "name", valueKey: "value", clearable: true } },
  { type: "select", label: "样本类型", span: 8, prop: "sampleType", options: dicts.value.sample_type, attrs: { placeholder: "请选择样本类型", labelKey: "name", valueKey: "value", clearable: true } },
  { type: "select", label: "性别", span: 8, prop: "sex", options: dicts.value.gender, attrs: { placeholder: "请选择性别", labelKey: "name", valueKey: "value", clearable: true } },
  { type: "slot", label: "年龄范围", span: 12, prop: "ageRange" },
  // { type: "select", label: "临床诊断", span: 8, prop: "diagnos", options: [], attrs: { placeholder: "请选择临床诊断", labelKey: "name", valueKey: "value", multiple: true, collapseTags: true, collapseTagsTooltip: true , filterable:true} },
  {
    type: "search-select-val",
    label: "临床诊断",
    span: 8,
    prop: "diagnos",
    options: [],
    attrs: {
      ref: (el) => (diagnosRef.value = el),
      clearable: true,
      placeholder: "请选择临床诊断",
      httpFn: getDiagnosisDictList,
      pageSizeKey: "pageSize",
      pageKey: "pageNum",
      listName: "records",
      label: "displayLabel",
      multiple: true,
      sendData: { type: "icd" },
      defaults: diagnosisDefaults.value
    },
    events: {}
  },
  // 规则明细
  { type: "slot", label: "", labelWidth: "10px", span: 24, prop: "titleDetail" },
  { type: "input", label: "", span: 24, prop: "resultRule", attrs: { type: "textarea", rows: 3, placeholder: "自动生成规则表达式或明细", disabled: true } }
]);

const reset = () => {
  Object.assign(form, emptyForm);
};

const loadData = () => {
  if (props.selectedRow && props.selectedRow.id) {
    Object.assign(form, props.selectedRow);
  } else {
    reset();
  }
};

const handleSave = async () => {
  await formRef.value?.validate?.();
  const res = await zjshgz_save(form);
  ElMessage.success("保存成功");
  emits("save", { ...(res?.data || {}), id: res?.data?.id || form.id });
};

watch(
  () => props.selectedRow,
  (newValue, oldValue) => {
    // 避免重复触发
    if (newValue?.id === oldValue?.id && newValue?.id) return;
    // 清除表单验证
    formRef.value?.clearValidate?.();
    // 加载数据
    loadData();
  },
  { deep: true, immediate: true }
);

defineExpose({ reset, loadData, formRef });
</script>

<style scoped></style>
