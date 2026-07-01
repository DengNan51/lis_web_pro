<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex justify-end items-center mb-2 gap-2">
      <el-button type="primary" @click="addRule">添加规则</el-button>
      <el-button type="danger" plain :disabled="!selectedObj?.id" @click="handleDelete">删除</el-button>
    </div>

    <!-- 表格区域 -->
    <div class="border border-[#e5e6eb] rounded-md flex-1 min-h-0 overflow-hidden">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick" />
    </div>

    <!-- 规则设置表单 -->
    <div class="mt-3 border border-dashed border-[#e5e6eb] rounded-md p-3">
      <div class="text-[#4e5969] font-medium mb-2 flex items-center justify-between">
        <span>规则设置</span>
        <el-button type="primary" :disabled="!(selectedObj?.id || isAdding)" @click="handleSave">
          {{ isAdding ? "新增" : "保存" }}
        </el-button>
      </div>
      <template v-if="selectedObj?.id || isAdding">
        <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" label-width="150px">
          <!--<template #label-dellaPercent>-->
          <!--<span class="text-blue-600">或</span>-->
          Della百分比报警界限
          <!--</template>-->
          <!--<template #label-historyCompareValue>-->
          <!--<span class="text-blue-600">或</span>-->
          <!--历史结果差比对值报警界限-->
          <!--</template>-->
          <!--<template #label-calcLogic>-->
          <!--<span class="text-blue-600">或</span>-->
          <!--多项目结果联合判断-->
          <!--</template>-->

          <!-- 单个项目 -->
          <template #singleItemId>
            <searchSelectVal
              v-model="form.singleItemId"
              placeholder="请选择"
              clearable
              class="w-[240px]"
              :httpFn="xmsz_getTableList"
              :sendData="{ status: 1, testGroupId: props.selectedRow.sampleGroup }"
              label="tname"
              value="id"
              listName="records"
              pageSizeKey="pageSize"
              pageKey="pageNum"
              :includeKeyword="true"
              :defaults="form.singleItemId && form.singleItemName ? [{ id: form.singleItemId, tname: form.singleItemName }] : []"
            />
          </template>
          <template #judgeGroup>
            <div class="flex items-center gap-6">
              <el-radio-group v-model="form.compareJudgFlag" :disabled="!isAdding && !(selectedObj.historyCompareValue || selectedObj.dellaPercent)">
                <el-radio value="1">比对判断最近一次历史结果</el-radio>
                <el-radio value="2">
                  比对判断
                  <el-input v-model="form.compareDay" placeholder="" class="w-[100px]" :disabled="!isAdding && !(selectedObj.historyCompareValue || selectedObj.dellaPercent)" />
                  天以内上一次历史结果
                </el-radio>
              </el-radio-group>
            </div>
          </template>
          <!--          <template #calcLogic>-->
          <!--            <div>-->
          <!--              <p class="flex items-center gap-2">-->
          <!--                <span class="whitespace-nowrap">计算逻辑：</span>-->
          <!--                <el-input v-model="form.itemRules" placeholder="计算公式"></el-input>-->
          <!--              </p>-->
          <!--              <p class="text-[#999]">计算逻辑举例：项目A编码+项目B编码>100;项目A编码+项目B编码<项目C编码; 项目A编码/项目B编码>10等</p>-->
          <!--            </div>-->
          <!--          </template>-->
        </CustomForm>
      </template>
      <template v-else>
        <el-empty description="请点击上方表格记录查看详情，或点击【添加规则】新增" />
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { zjshgz_mx_save, zjshgz_mx_del, zjshgz_mx_getTableList, xmsz_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { useFixedDicts, useDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "AuditRuleWarningLevelEnum", //警告级别
  "AuditRuleRelationEnum", //规则内关系
  "AuditRuleResultTypeEnum" //结果类型
  // "AuditRuleCompareTypeEnum", //对比方式
]);

const emits = defineEmits(["save"]);
const props = defineProps({
  selectedId: {
    type: [String, Number],
    default: ""
  },
  selectedRow: { type: Object, default: () => ({}) }
});
const tableRef = ref();
const selectedObj = ref(null);
const isAdding = ref(false);
const formRef = ref();

const AuditRuleCompareTypeEnum = [
  { id: ">", name: ">" },
  { id: ">=", name: ">=" },
  { id: "<", name: "<" },
  { id: "<=", name: "<=" },
  { id: "=", name: "=" }
];

const MultiItemSymbolEnum = [
  { label: ">", value: ">" },
  { label: "≥", value: "≥" },
  { label: "<", value: "<" },
  { label: "≤", value: "≤" },
  { label: "+", value: "+" },
  { label: "-", value: "-" },
  { label: "×", value: "×" },
  { label: "÷", value: "÷" },
  { label: "=", value: "=" }
];

const emptyForm = {
  id: "",
  professorId: "",
  resultType: "",
  singleItemId: "",
  singleItemName: "",
  compareWay: "",
  compareValue: "",
  dellaPercent: null,
  historyCompareValue: "",
  compareJudgFlag: "1",
  compareDay: null,
  itemRules: "",
  multiOneItemId: "",
  multiOneItemSymbol: "",
  multiTwoItemId: "",
  multiTwoItemSymbol: "",
  multiThirdItemId: "",
  multiItemResultSymbol: "",
  multiItemResult: "",
  multiItemResultHx: computed(() => {
    // 多项目结果联合判断计算逻辑, 空显示字符串
    return (form.multiOneItemShortCode || "") + (form.multiOneItemSymbol || "") + (form.multiTwoItemShortCode || "") + (form.multiTwoItemSymbol || "") + (form.multiThirdItemShortCode || "") + (form.multiItemResultSymbol || "") + (form.multiItemResult || "");
  })
};
const form = reactive({ ...emptyForm });

const formRules = computed(() => {
  // 关键限制规则（单项目场景）：
  // 1) 选了单个项目后：对比数值 / Della百分比报警界限 / 历史结果差比对值报警界限 至少填一个（也可全部填）
  // 2) 对比方式 与 对比数值 强绑定：选了对比方式 => 对比数值必填；填了对比数值 => 对比方式必填
  const validateSingleAnyOne = (rule, value, callback) => {
    // 非“单个项目”不做此组校验（多项目不互斥，按你的选择 1 保持现状）
    if (!form.singleItemId) return callback();

    // 编辑历史数据时，字段可能被禁用；避免出现“校验不通过但又无法编辑补填”的死锁
    if (!isAdding.value && selectedObj.value && !selectedObj.value.compareValue && !selectedObj.value.dellaPercent && !selectedObj.value.historyCompareValue) return callback();

    if (!form.compareValue && !form.dellaPercent && !form.historyCompareValue) return callback(new Error("对比数值、Della百分比报警界限、历史结果差比对值报警界限 必填一个"));
    return callback();
  };

  const validateCompareWay = (rule, value, callback) => {
    if (form.compareValue && !form.compareWay) return callback(new Error("填写对比数值后，对比方式必填"));
    return callback();
  };

  const validateCompareValue = (rule, value, callback) => {
    if (form.compareWay && !form.compareValue) return callback(new Error("选择对比方式后，对比数值必须填"));
    return callback();
  };

  return {
    compareWay: [{ validator: validateCompareWay, trigger: ["change", "blur"] }],
    compareValue: [{ validator: validateCompareValue, trigger: ["change", "blur"] }, { validator: validateSingleAnyOne, trigger: ["change", "blur"] }],
    dellaPercent: [{ validator: validateSingleAnyOne, trigger: ["change", "blur"] }],
    historyCompareValue: [{ validator: validateSingleAnyOne, trigger: ["change", "blur"] }]
  };
});

const formConfig = computed(() => [
  // {
  //   type: "select",
  //   label: "结果类型",
  //   span: 8,
  //   prop: "resultType",
  //   options: fixedDicts.value.AuditRuleResultTypeEnum,
  //   attrs: { valueKey: "id", labelKey: "name" }
  // },
  { type: "slot", label: "单个项目", span: 8, prop: "singleItemId" },
  {
    type: "select",
    label: "对比方式",
    span: 8,
    prop: "compareWay",
    options: AuditRuleCompareTypeEnum,
    attrs: {
      valueKey: "id",
      labelKey: "name",
      clearable: true,
      // 编辑时：对比方式、对比数值都为空，则不允许补录（只允许修改已有值）
      disabled: !isAdding.value && !(selectedObj.value?.compareWay || selectedObj.value?.compareValue)
    }
  },
  {
    type: "input",
    label: "对比数值",
    span: 8,
    prop: "compareValue",
    attrs: {
      // 编辑时：对比方式、对比数值都为空，则不允许补录（只允许修改已有值）
      disabled: !isAdding.value && !(selectedObj.value?.compareWay || selectedObj.value?.compareValue)
    }
  },

  {
    type: "input",
    label: "Della百分比报警界限",
    span: 8,
    prop: "dellaPercent",
    attrs: {
      type: "number",
      disabled: !isAdding.value && !selectedObj.value.dellaPercent
    }
  },
  {
    type: "input",
    label: "历史结果差比对值报警界限",
    span: 8,
    prop: "historyCompareValue",
    attrs: {
      disabled: !isAdding.value && !selectedObj.value.historyCompareValue
    }
  },
  {
    type: "slot",
    label: "",
    labelWidth: "0px",
    span: 24,
    prop: "judgeGroup"
  },

  {
    type: "slot",
    label: "多项目结果联合判断",
    span: 24,
    prop: "calcLogic"
  },

  {
    type: "search-select-val",
    span: 4,
    prop: "multiOneItemId",
    attrs: {
      defaults: form.multiOneItemName && [{ id: form.multiOneItemId, tname: form.multiOneItemName }],
      clearable: true,
      sendData: { testGroupId: props.selectedRow.sampleGroup },
      httpFn: xmsz_getTableList,
      label: "tname",
      value: "id",
      listName: "records",
      pageSizeKey: "pageSize",
      pageKey: "pageNum"
    },
    events: {
      change: (val, datas) => {
        form.multiOneItemCode = datas?.code;
        form.multiOneItemShortCode = datas?.shortCode;
      }
    }
  },
  {
    type: "select",
    span: 3,
    prop: "multiOneItemSymbol",
    options: MultiItemSymbolEnum,
    attrs: { clearable: true }
  },

  {
    type: "search-select-val",
    span: 4,
    prop: "multiTwoItemId",
    attrs: {
      defaults: form.multiTwoItemName && [{ id: form.multiTwoItemId, tname: form.multiTwoItemName }],
      clearable: true,
      sendData: { clearable: true, testGroupId: props.selectedRow.sampleGroup },
      httpFn: xmsz_getTableList,
      label: "tname",
      value: "id",
      listName: "records",
      pageSizeKey: "pageSize",
      pageKey: "pageNum"
    },
    events: {
      change: (val, datas) => {
        form.multiTwoItemCode = datas?.code;
        form.multiTwoItemShortCode = datas?.shortCode;
      }
    }
  },
  {
    type: "select",
    span: 3,
    prop: "multiTwoItemSymbol",
    options: MultiItemSymbolEnum,
    attrs: { clearable: true }
  },

  {
    type: "search-select-val",
    span: 4,
    prop: "multiThirdItemId",
    attrs: {
      defaults: form.multiThirdItemName && [{ id: form.multiThirdItemId, tname: form.multiThirdItemName }],
      clearable: true,
      sendData: { clearable: true, testGroupId: props.selectedRow.sampleGroup },
      httpFn: xmsz_getTableList,
      label: "tname",
      value: "id",
      listName: "records",
      pageSizeKey: "pageSize",
      pageKey: "pageNum"
    },
    events: {
      change: (val, datas) => {
        form.multiThirdItemCode = datas?.code;
        form.multiThirdItemShortCode = datas?.shortCode;
      }
    }
  },
  {
    type: "select",
    span: 3,
    prop: "multiItemResultSymbol",
    options: [
      { label: ">", value: ">" },
      { label: "≥", value: "≥" },
      { label: "<", value: "<" },
      { label: "≤", value: "≤" },
      { label: "=", value: "=" }
    ],
    attrs: { clearable: true }
  },

  {
    type: "input",
    span: 3,
    prop: "multiItemResult",
    attrs: {}
  },
  { type: "input", span: 24, prop: "multiItemResultHx" }
]);

const columns = [
  { prop: "itemCodes", label: "项目编码", minWidth: 140 },
  { prop: "itemNames", label: "参与项目", minWidth: 160, showOverflowTooltip: true },
  { prop: "resultRule", label: "规则明细", minWidth: 200, showOverflowTooltip: true }
];

const getListApi = async (params) => {
  const res = await zjshgz_mx_getTableList({
    pageNum: params?.currentPage || 1,
    pageSize: params?.pageSize || 20,
    offset: ((params?.currentPage || 1) - 1) * (params?.pageSize || 20),
    keyword: params?.keyword || "",
    professorId: props.selectedId
  });
  return res;
};

const refreshTable = (reset = false) => tableRef.value?.getList({}, reset);

const onRowClick = (row) => {
  // 切换表格选中行时，清空上一次表单校验提示
  formRef.value?.clearValidate?.();
  isAdding.value = false;
  selectedObj.value = row;
  if (row?.id) {
    Object.assign(form, row);
  } else {
    Object.assign(form, emptyForm);
  }
};

const addRule = () => {
  // 清除表格选中和高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  selectedObj.value = null;
  isAdding.value = true;
  // 清空表单
  Object.assign(form, emptyForm);
};

const handleSave = async () => {
  if (!selectedObj.value?.id && !isAdding.value) return;
  await formRef.value?.validate?.();
  form.professorId = props.selectedId;

  await zjshgz_mx_save(form);
  ElMessage.success(isAdding.value ? "新增成功" : "保存成功");
  isAdding.value = false;
  selectedObj.value = null;
  Object.assign(form, emptyForm);
  refreshTable(true);
  emits("save");
};

const handleDelete = async () => {
  if (!selectedObj.value?.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前明细？", "提示", {
      type: "warning",
      confirmButtonText: "确认", // 确认按钮文字
      cancelButtonText: "取消" // 取消按钮文字
    });
    await zjshgz_mx_del({ ids: [selectedObj.value.id] });
    ElMessage.success("删除成功");
    selectedObj.value = null;
    Object.assign(form, emptyForm);
    refreshTable(true);
  } catch (e) {}
};

onMounted(() => {
  refreshTable(true);
});
watch(
  () => props.selectedId,
  (newVal, oldVal) => {
    // 避免重复触发
    if (newVal === oldVal) return;
    if (newVal) {
      selectedObj.value = null;
      isAdding.value = false;
      Object.assign(form, emptyForm);
      refreshTable(true);
    }
  },
  { immediate: true }
);
</script>

<style scoped>
::v-deep(.el-form-item__content) {
  overflow: unset !important;
}
</style>
