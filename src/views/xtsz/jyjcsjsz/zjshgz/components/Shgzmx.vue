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
            <el-checkbox v-model="form.judgeByHistoryOnce">比对判断最近一次历史结果</el-checkbox>
            <el-checkbox v-model="form.judgeByCompare">比对判断</el-checkbox>
            <el-input v-model="form.withinDays" placeholder="" class="w-[100px]" />
            <!-- css 文字不换行 -->
            <span class="whitespace-nowrap">天以内上一次历史结果</span>
          </div>
        </template>
        <template #calcLogic>
          <div>
            <p class="flex items-center gap-2">
              <span class="whitespace-nowrap">计算逻辑：</span>
              <el-input v-model="form.calcLogic" placeholder="计算公式"></el-input>
            </p>
            <p class="text-[#999]">计算逻辑举例：项目A编码+项目B编码>100;项目A编码+项目B编码<项目C编码; 项目A编码/项目B编码>10等</p>
          </div>
        </template>
      </CustomForm>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";

const emits = defineEmits(["save"]);

const tableRef = ref();
const selectedRow = ref(null);
const formRef = ref();

// 明细表单数据
const form = reactive({
  resultType: "定性结果",
  singleItem: "",
  compareOp: ">",
  compareValue: "",
  dellaPercent: "",
  historyDelta: "",
  judgeByHistoryOnce: false,
  judgeByCompare: true,
  withinDays: "",
  calcLogic: "",
  calcExpr: ""
});

// 表单配置（使用 CustomForm）
const resultTypeOptions = [
  { label: "定性结果", value: "定性结果" },
  { label: "数值结果", value: "数值结果" }
];
const itemOptions = [
  { label: "WBC", value: "WBC" },
  { label: "ALT", value: "ALT" },
  { label: "AST", value: "AST" }
];
const compareOps = [
  { label: ">", value: ">" },
  { label: ">=", value: ">=" },
  { label: "<", value: "<" },
  { label: "<=", value: "<=" },
  { label: "==", value: "==" }
];

const formConfig = computed(() => [
  { type: "select", label: "结果类型", span: 8, prop: "resultType", options: resultTypeOptions },
  { type: "select", label: "单个项目", span: 8, prop: "singleItem", options: itemOptions },
  { type: "select", label: "对比方式", span: 8, prop: "compareOp", options: compareOps },
  { type: "input", label: "对比数值", span: 8, prop: "compareValue", attrs: { type: "number" } },

  { type: "input", label: "Della百分比", span: 8, prop: "dellaPercent", attrs: { type: "number" } },
  { type: "input", label: "历史结果差比对值", span: 8, prop: "historyDelta", attrs: { type: "number" } },
  { type: "slot", label: "", labelWidth: "0px", span: 12, prop: "judgeGroup" },
  { type: "slot", label: "多项目结果联合判断", span: 24, prop: "calcLogic" }
]);

// 上表格：列 & 数据
const columns = [
  { prop: "idx", label: "序号", width: 80 },
  { prop: "code", label: "项目编码", minWidth: 140 },
  { prop: "itemName", label: "参与项目", minWidth: 160, showOverflowTooltip: true },
  { prop: "ruleDetail", label: "规则明细", minWidth: 200, showOverflowTooltip: true }
];

const USE_MOCK = true;
const MOCK_DATA = Array.from({ length: 100 }).map((_, i) => ({
  id: i + 1,
  idx: i + 1,
  code: `XM${String(i + 1).padStart(4, "0")}`,
  itemName: ["白细胞", "ALT", "AST"][i % 3],
  ruleDetail: ["WBC", "ALT>40", "AST>35"][i % 3]
  // 可扩展更多明细字段
}));

const getListApi = async (params) => {
  if (USE_MOCK) {
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 10);
    const records = MOCK_DATA.slice(start, start + (params?.pageSize || 10));
    return { code: 200, data: { records, total: MOCK_DATA.length } };
  }
  return { code: 200, data: { records: [], total: 0 } };
};

const refreshTable = (reset = false) => tableRef.value?.getList({}, reset);

const onRowClick = (row) => {
  selectedRow.value = row;
  // 深拷贝到表单
  const copy = JSON.parse(JSON.stringify(row || {}));
  form.singleItem = copy.itemName || "";
  form.calcExpr = copy.ruleDetail || "";
};

const handleSave = async () => {
  if (!selectedRow.value?.id) return;
  await formRef.value?.validate?.();
  // TODO: 调用保存接口
  ElMessage.success("保存成功（Mock）");
  emits("save");
};

const handleDelete = async () => {
  if (!selectedRow.value?.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前明细？", "提示", { type: "warning" });
    ElMessage.success("删除成功（Mock）");
    refreshTable(true);
    selectedRow.value = null;
  } catch (e) {}
};

onMounted(() => refreshTable(true));
</script>

<style scoped></style>
