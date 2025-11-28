<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex justify-end items-center mb-2 gap-2">
      <el-button type="danger" plain :disabled="!selectedRow?.id" @click="handleDelete">删除</el-button>
      <el-button type="primary" :disabled="!selectedRow?.id" @click="handleSave">保存</el-button>
    </div>

    <!-- 表格区域 -->
    <div class="border border-[#e5e6eb] rounded-md flex-1 min-h-0 overflow-hidden">
      <ShowTable ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick" />
    </div>

    <!-- 规则设置表单 -->
    <div class="mt-3 border border-dashed border-[#e5e6eb] rounded-md p-3">
      <div class="text-[#4e5969] font-medium mb-2">规则设置</div>
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="150px">
        <template #judgeGroup>
          <div class="flex items-center gap-6">
             <el-radio-group v-model="form.compareJudgFlag">
              <el-radio :label="1">比对判断最近一次历史结果</el-radio>
              <el-radio :label="2">
                比对判断
                <el-input v-model="form.compareDay" placeholder="" class="w-[100px]" />
                天以内上一次历史结果
                </el-radio>
            </el-radio-group>           
          </div>
        </template>
        <template #calcLogic>
          <div>
            <p class="flex items-center gap-2">
              <span class="whitespace-nowrap">计算逻辑：</span>
              <el-input v-model="form.itemRules" placeholder="计算公式"></el-input>
            </p>
            <p class="text-[#999]">计算逻辑举例：项目A编码+项目B编码>100;项目A编码+项目B编码<项目C编码; 项目A编码/项目B编码>10等</p>
          </div>
        </template>
      </CustomForm>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import {zjshgz_mx_save,zjshgz_mx_del,zjshgz_mx_getTableList  } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const emits = defineEmits(["save"]);
const props = defineProps({
  selectedId: {
    type: [String, Number],
    default: 0
  },
  selectedRow: {
    type: Object,
    default: () => ({})
  }
})
const tableRef = ref();
const selectedRow = ref(null);
const formRef = ref();

const form = reactive({
  id: 0,
  professorId: 0,
  resultType: 0,
  singleItemId: 0,
  compareWay: 0,
  compareValue: "",
  dellaPercent: 0,
  historyCompareValue: "",
  compareJudgFlag: 1,
  compareDay: 0,
  itemRules: ""
});

const resultTypeOptions = [
  { label: "定性结果", value: 0 },
  { label: "数值结果", value: 1 }
];
const itemOptions = [
  { label: "WBC", value: 1 },
  { label: "ALT", value: 2 },
  { label: "AST", value: 3 }
];
const compareOps = [
  { label: ">", value: 0 },
  { label: ">=", value: 1 },
  { label: "<", value: 2 },
  { label: "<=", value: 3 },
  { label: "==", value: 4 }
];

const formConfig = computed(() => [
  { type: "select", label: "结果类型", span: 8, prop: "resultType", options: resultTypeOptions },
  { type: "select", label: "单个项目", span: 8, prop: "singleItemId", options: itemOptions },
  { type: "select", label: "对比方式", span: 8, prop: "compareWay", options: compareOps },
  { type: "input", label: "对比数值", span: 8, prop: "compareValue" },

  { type: "input", label: "Della百分比", span: 8, prop: "dellaPercent", attrs: { type: "number" } },
  { type: "input", label: "历史结果差比对值", span: 8, prop: "historyCompareValue" },
  { type: "slot", label: "", labelWidth: "0px", span: 24, prop: "judgeGroup" },
  { type: "slot", label: "多项目结果联合判断", span: 24, prop: "calcLogic" }
]);

const columns = [
  { type: "index", label: "序号", width: 80 },
  { prop: "itemCodes", label: "项目编码", minWidth: 140 },
  { prop: "itemNames", label: "参与项目", minWidth: 160, showOverflowTooltip: true },
  { prop: "resultRule", label: "规则明细", minWidth: 200, showOverflowTooltip: true }
];

const getListApi = async (params) => {
  if (!props.selectedId) {
    return { code: 0, data: { records: [], total: 0 } };
  }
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
  selectedRow.value = row;
  if (row && row.id) {
    Object.assign(form, {
      id: row.id || 0,
      professorId: row.professorId || props.selectedId,
      resultType: row.resultType || 0,
      singleItemId: row.singleItemId || 0,
      compareWay: row.compareWay || 0,
      compareValue: row.compareValue || "",
      dellaPercent: row.dellaPercent || 0,
      historyCompareValue: row.historyCompareValue || "",
      compareJudgFlag: row.compareJudgFlag || 1,
      compareDay: row.compareDay || 0,
      itemRules: row.itemRules || ""
    });
  }
};

const handleSave = async () => {
  if (!selectedRow.value?.id) return;
  await formRef.value?.validate?.();
  form.professorId = props.selectedId;
  await zjshgz_mx_save(form);
  ElMessage.success("保存成功");
  refreshTable();
  emits("save");
};

const handleDelete = async () => {
  if (!selectedRow.value?.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前明细？", "提示", { type: "warning" });
    await zjshgz_mx_del({ ids: [selectedRow.value.id] });
    ElMessage.success("删除成功");
    refreshTable(true);
    selectedRow.value = null;
  } catch (e) {}
};

watch(() => props.selectedId, (v) => {
  if (v) {
    refreshTable(true);
  }
}, { immediate: true });
</script>

<style scoped></style>
