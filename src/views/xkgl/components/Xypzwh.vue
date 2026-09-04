<template>
  <div class="h-full box-border flex flex-col gap-[8px] bg-white">
    <div class="flex items-center justify-between px-[16px] pt-[8px]">
      <div class="button-actions flex gap-2">
        <el-button type="primary" @click="openAdd">新增</el-button>
        <el-button type="success" plain @click="changeStatus(true)">启用</el-button>
        <el-button type="danger" plain @click="changeStatus(false)">停用</el-button>
      </div>
      <div class="flex items-center gap-[12px]">
        <span class="text-[14px] text-[#303133]">血液大类</span>
        <el-select v-model="bloodCategory" placeholder="请选择" clearable class="!w-[150px]">
          <el-option v-for="item in dicts.blood_category" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
        <el-input v-model="keyword" placeholder="请输入血液名称/简称/编码" clearable class="!w-[220px]" />
      </div>
    </div>

    <div class="min-h-0 flex-1 px-[16px]">
      <ShowTable
        ref="tableRef"
        class="blood-product-table"
        :columns="columns"
        :get-list-api="getListApi"
        :is-show-selection="true"
        :pagination-is-show="true"
        :page-size="20"
        row-key="id"
        @handleSelectionChange="handleSelectionChange"
      >
        <template #status="{ row }">
          <el-tag :type="row.status == 1 ? 'success' : 'danger'" effect="light" size="small">{{ row.status == 1 ? "启用" : "停用" }}</el-tag>
        </template>
        <template #operation="{ row }">
          <div class="operation-actions flex justify-center gap-2">
            <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="removeRow(row)">删除</el-button>
          </div>
        </template>
      </ShowTable>
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="700px" append-to-body destroy-on-close>
      <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" :form-rules="formRules" class="blood-form">
        <template #defaultItems>
          <div class="default-options flex flex-wrap gap-x-4 gap-y-2">
            <el-checkbox v-model="form.isDefaultMethod" :true-value="1" :false-value="0">配血方法</el-checkbox>
            <el-checkbox v-model="form.isDefaultMain" :true-value="1" :false-value="0">主侧结果</el-checkbox>
            <el-checkbox v-model="form.isDefaultSecondary" :true-value="1" :false-value="0">次侧结果</el-checkbox>
            <el-checkbox v-model="form.isDefaultComprehensive" :true-value="1" :false-value="0">综合结果</el-checkbox>
          </div>
        </template>
      </CustomForm>
      <template #footer>
        <div class="dialog-actions flex justify-end gap-2">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleDialogConfirm">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import CustomForm from "@/components/CustomForm/index.vue";
import ShowTable from "@/components/showTable/index.vue";
import { useDicts } from "@/hooks/useDicts";
import {
  deleteBloodProduct,
  disableBloodProducts,
  enableBloodProducts,
  getBloodProductById,
  getBloodProductPage,
  saveOrUpdateBloodProduct
} from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";

const tableRef = ref();
const formRef = ref();
const selectedRows = ref([]);
const bloodCategory = ref("");
const keyword = ref("");
const { dicts } = useDicts(["blood_category", "blood_product_unit", "blood_cross_match_method", "blood_cross_match_result"]);
// 定义新增弹窗的默认表单值，全部使用血液品种接口字段。
const EMPTY_FORM = () => ({
  bloodProduct: "",
  unit: "",
  bloodCategory: "",
  conversionFactor: null,
  expiryWarningDays: null,
  crossMatchMethod: "",
  mainSideResult: "",
  secondarySideResult: "",
  comprehensiveResult: "",
  crossType: "1",
  isDefaultMethod: 1,
  isDefaultMain: 0,
  isDefaultSecondary: 0,
  isDefaultComprehensive: 0,
  status: 1
});
const dialogVisible = ref(false);
const dialogTitle = ref("新增");
const editId = ref("");
const form = ref(EMPTY_FORM());
const formRules = {
  bloodProduct: [{ required: true, message: "请输入血液品种", trigger: "blur" }],
  unit: [{ required: true, message: "请选择单位", trigger: "change" }],
  bloodCategory: [{ required: true, message: "请选择血液大类", trigger: "change" }],
  crossType: [{ required: true, message: "请选择交叉类型", trigger: "change" }]
};
// 将血库字典转换为 CustomForm 和查询条件使用的选项。
const getDictOptions = (dict) => dict.map((item) => ({ label: item.name, value: item.value }));
const bloodCategoryOptions = computed(() => getDictOptions(dicts.value.blood_category));
const unitOptions = computed(() => getDictOptions(dicts.value.blood_product_unit));
const crossMatchMethodOptions = computed(() => getDictOptions(dicts.value.blood_cross_match_method));
const crossMatchResultOptions = computed(() => getDictOptions(dicts.value.blood_cross_match_result));
// 配置血液品种弹窗表单，字段与新增/编辑接口保持一致。
const formConfig = computed(() => [
  { type: "input", label: "血液品种", prop: "bloodProduct", span: 12, labelPosition: "right", attrs: { placeholder: "请输入" } },
  { type: "select", label: "单位", prop: "unit", span: 12, labelPosition: "right", options: unitOptions.value, attrs: { placeholder: "请选择", valueKey: "value", labelKey: "label" } },
  { type: "select", label: "血液大类", prop: "bloodCategory", span: 12, labelPosition: "right", options: bloodCategoryOptions.value, attrs: { placeholder: "请选择", valueKey: "value", labelKey: "label" } },
  { type: "input-number", label: "转换系数", prop: "conversionFactor", span: 12, labelPosition: "right", attrs: { min: 0, precision: 2, controlsPosition: "right" } },
  { type: "input-number", label: "过期预警(天)", prop: "expiryWarningDays", span: 12, labelPosition: "right", attrs: { min: 0, precision: 0, controlsPosition: "right" } },
  { type: "select", label: "配血方法", prop: "crossMatchMethod", span: 12, labelPosition: "right", options: crossMatchMethodOptions.value, attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "label" } },
  { type: "select", label: "主侧结果", prop: "mainSideResult", span: 12, labelPosition: "right", options: crossMatchResultOptions.value, attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "label" } },
  { type: "select", label: "次侧结果", prop: "secondarySideResult", span: 12, labelPosition: "right", options: crossMatchResultOptions.value, attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "label" } },
  { type: "select", label: "综合结果", prop: "comprehensiveResult", span: 12, labelPosition: "right", options: crossMatchResultOptions.value, attrs: { placeholder: "请选择", clearable: true, valueKey: "value", labelKey: "label" } },
  { type: "radio", label: "交叉类型", prop: "crossType", span: 12, labelPosition: "right", options: [{ label: "交叉类", value: "1" }, { label: "非交叉类", value: "2" }] },
  { type: "custom", label: "设置默认项", prop: "defaultItems", span: 24, labelPosition: "right" },
  { type: "switch", label: "是否启用", prop: "status", span: 12, labelPosition: "right", attrs: { activeValue: 1, inactiveValue: 0 } }
]);
// 配置 ShowTable 列，展示字段直接使用血液品种接口返回字段。
const columns = [
  { prop: "code", label: "编码", minWidth: 92 },
  { prop: "bloodProduct", label: "血液品种", minWidth: 180 },
  { prop: "bloodCategoryName", label: "血液大类", minWidth: 90 },
  { prop: "crossTypeName", label: "交叉类型", minWidth: 88 },
  { prop: "unitName", label: "单位", minWidth: 76 },
  { prop: "conversionFactor", label: "转换系数", minWidth: 86, align: "center" },
  { prop: "expiryWarningDays", label: "过期预警(天)", minWidth: 100, align: "center" },
  { prop: "crossMatchMethodName", label: "配血方法", minWidth: 96 },
  { prop: "mainSideResultName", label: "主侧结果", minWidth: 90 },
  { prop: "secondarySideResultName", label: "次侧结果", minWidth: 90 },
  { prop: "comprehensiveResultName", label: "综合结果", minWidth: 90 },
  { prop: "status", label: "状态", minWidth: 76, align: "center", showOverflowTooltip: false },
  { prop: "operation", label: "操作", minWidth: 112, align: "center", fixed: "right", showOverflowTooltip: false }
];
// ShowTable 负责分页，仅将当前筛选条件合并到接口请求中。
const getListApi = (params = {}) => getBloodProductPage({ pageNum: params.pageNum, pageSize: params.pageSize, bloodCategory: bloodCategory.value, keyword: keyword.value });
// 刷新 ShowTable 数据，可选择同时回到第一页。
const refreshTable = (reset = false) => tableRef.value?.getList?.({}, reset);
let queryTimer;
// 条件变化时回到第一页，避免新条件下当前页没有数据。
watch([bloodCategory, keyword], () => {
  clearTimeout(queryTimer);
  queryTimer = setTimeout(() => refreshTable(true), 300);
});
// 保存表格当前选中的血液品种。
const handleSelectionChange = (rows) => (selectedRows.value = rows);
// 打开新增弹窗并恢复表单初始值。
const openAdd = () => {
  dialogTitle.value = "新增";
  editId.value = "";
  form.value = EMPTY_FORM();
  formRef.value?.clearValidate();
  dialogVisible.value = true;
};
// 按接口详情回填编辑弹窗，避免使用列表展示字段提交。
const openEdit = async (row) => {
  const res = await getBloodProductById(row.id);
  const data = res.data;
  dialogTitle.value = "编辑";
  editId.value = row.id;
  form.value = {
    ...EMPTY_FORM(),
    bloodProduct: data.bloodProduct,
    unit: data.unit,
    bloodCategory: data.bloodCategory,
    conversionFactor: data.conversionFactor,
    expiryWarningDays: data.expiryWarningDays,
    crossMatchMethod: data.crossMatchMethod,
    mainSideResult: data.mainSideResult,
    secondarySideResult: data.secondarySideResult,
    comprehensiveResult: data.comprehensiveResult,
    crossType: data.crossType,
    isDefaultMethod: data.isDefaultMethod,
    isDefaultMain: data.isDefaultMain,
    isDefaultSecondary: data.isDefaultSecondary,
    isDefaultComprehensive: data.isDefaultComprehensive,
    status: data.status
  };
  dialogVisible.value = true;
};
// 校验并提交血液品种新增或编辑数据。
const handleDialogConfirm = async () => {
  try {
    await formRef.value.validate();
  } catch {
    return;
  }
  const rowData = {
    ...(editId.value ? { id: editId.value } : {}),
    bloodProduct: form.value.bloodProduct,
    bloodCategory: form.value.bloodCategory,
    crossType: form.value.crossType,
    unit: form.value.unit,
    conversionFactor: form.value.conversionFactor,
    expiryWarningDays: form.value.expiryWarningDays,
    crossMatchMethod: form.value.crossMatchMethod,
    mainSideResult: form.value.mainSideResult,
    secondarySideResult: form.value.secondarySideResult,
    comprehensiveResult: form.value.comprehensiveResult,
    isDefaultMethod: form.value.isDefaultMethod,
    isDefaultMain: form.value.isDefaultMain,
    isDefaultSecondary: form.value.isDefaultSecondary,
    isDefaultComprehensive: form.value.isDefaultComprehensive,
    status: form.value.status
  };
  await saveOrUpdateBloodProduct(rowData);
  dialogVisible.value = false;
  ElMessage.success(editId.value ? "修改成功" : "新增成功");
  await refreshTable();
};
// 按选中记录的主键批量启用或停用。
const changeStatus = async (enabled) => {
  if (!selectedRows.value.length) return ElMessage.warning("请先选择血液品种");
  const ids = selectedRows.value.map((row) => row.id);
  await (enabled ? enableBloodProducts({ ids }) : disableBloodProducts({ ids }));
  ElMessage.success(`${enabled ? "启用" : "停用"}成功`);
  tableRef.value?.elTableRef?.clearSelection?.();
  await refreshTable();
};
// 删除单条血液品种记录并刷新当前列表。
const removeRow = (row) =>
  ElMessageBox.confirm(`确认删除“${row.bloodProduct}”吗？`, "提示", { type: "warning", confirmButtonText: "确认", cancelButtonText: "取消" })
    .then(async () => {
      await deleteBloodProduct(row.id);
      ElMessage.success("删除成功");
      await refreshTable();
    })
    .catch(() => {});
// 页面加载时主动触发 ShowTable 首次查询。
onMounted(() => refreshTable());
onBeforeUnmount(() => clearTimeout(queryTimer));
</script>

<style scoped lang="scss">
.button-actions :deep(.el-button),
.operation-actions :deep(.el-button),
.dialog-actions :deep(.el-button) {
  margin-left: 0;
}

.blood-form {
  padding: 6px 10px 0;
  .el-select,
  .el-input {
    width: 100%;
  }
}
</style>
