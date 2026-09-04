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
      <el-table ref="tableRef" :data="tableList" height="100%" border @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="42" align="center" show-overflow-tooltip />
        <el-table-column type="index" label="序号" width="56" align="center" show-overflow-tooltip />
        <el-table-column prop="code" label="编码" min-width="92" show-overflow-tooltip />
        <el-table-column prop="bloodProduct" label="血液品种" min-width="180" show-overflow-tooltip />
        <el-table-column prop="bloodCategoryName" label="血液大类" min-width="90" show-overflow-tooltip />
        <el-table-column prop="crossTypeName" label="交叉类型" min-width="88" show-overflow-tooltip />
        <el-table-column prop="unitName" label="单位" min-width="76" show-overflow-tooltip />
        <el-table-column prop="conversionFactor" label="转换系数" min-width="86" align="center" show-overflow-tooltip />
        <el-table-column prop="expiryWarningDays" label="过期预警(天)" min-width="100" align="center" show-overflow-tooltip />
        <el-table-column prop="crossMatchMethodName" label="配血方法" min-width="96" show-overflow-tooltip />
        <el-table-column prop="mainSideResultName" label="主侧结果" min-width="90" show-overflow-tooltip />
        <el-table-column prop="secondarySideResultName" label="次侧结果" min-width="90" show-overflow-tooltip />
        <el-table-column prop="comprehensiveResultName" label="综合结果" min-width="90" show-overflow-tooltip />
        <el-table-column label="状态" min-width="76" align="center" show-overflow-tooltip>
          <template #default="{ row }">
            <el-tag :type="row.status == 1 ? 'success' : 'danger'" effect="light" size="small">{{ row.status == 1 ? "启用" : "停用" }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="112" align="center" fixed="right" show-overflow-tooltip>
          <template #default="{ row }">
            <div class="operation-actions flex justify-center gap-2">
              <el-button link type="primary" size="small" @click="openEdit(row)">编辑</el-button>
              <el-button link type="danger" size="small" @click="removeRow(row)">删除</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <div class="flex items-center justify-between px-[16px] pb-[8px] text-[13px] text-[#606266]">
      <span>共 {{ total }} 条记录</span>
      <el-pagination background layout="prev, pager, next" :total="total" :current-page="currentPage" :page-size="pageSize" @current-change="handlePageChange" />
    </div>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px" append-to-body destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="88px" class="blood-form">
        <el-row :gutter="28">
          <el-col :span="12">
            <el-form-item label="血液品种" prop="bloodProduct">
              <el-input v-model="form.bloodProduct" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" prop="unit">
              <el-select v-model="form.unit" placeholder="请选择">
                <el-option v-for="item in dicts.blood_product_unit" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="血液大类" prop="bloodCategory">
              <el-select v-model="form.bloodCategory" placeholder="请选择">
                <el-option v-for="item in dicts.blood_category" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="转换系数"><el-input v-model="form.conversionFactor" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="过期预警">
              <el-input v-model="form.expiryWarningDays"><template #append>天</template></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配血方法">
              <el-select v-model="form.crossMatchMethod" placeholder="请选择">
                <el-option v-for="item in dicts.blood_cross_match_method" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="主侧结果">
              <el-select v-model="form.mainSideResult" placeholder="请选择">
                <el-option v-for="item in dicts.blood_cross_match_result" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="次侧结果">
              <el-select v-model="form.secondarySideResult" placeholder="请选择">
                <el-option v-for="item in dicts.blood_cross_match_result" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="综合结果">
              <el-select v-model="form.comprehensiveResult" placeholder="请选择">
                <el-option v-for="item in dicts.blood_cross_match_result" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交叉类型" prop="crossType">
              <el-radio-group v-model="form.crossType">
                <el-radio value="1">交叉类</el-radio>
                <el-radio value="2">非交叉类</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="设置默认项" class="default-item">
          <el-checkbox v-model="form.isDefaultMethod" :true-value="1" :false-value="0">配血方法</el-checkbox>
          <el-checkbox v-model="form.isDefaultMain" :true-value="1" :false-value="0">主侧结果</el-checkbox>
          <el-checkbox v-model="form.isDefaultSecondary" :true-value="1" :false-value="0">次侧结果</el-checkbox>
          <el-checkbox v-model="form.isDefaultComprehensive" :true-value="1" :false-value="0">综合结果</el-checkbox>
        </el-form-item>
        <el-form-item label="是否启用" class="mb-0"><el-switch v-model="form.status" :active-value="1" :inactive-value="0" /></el-form-item>
      </el-form>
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
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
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
  conversionFactor: "",
  expiryWarningDays: "",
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
const tableList = ref([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(20);
const formRules = {
  bloodProduct: [{ required: true, message: "请输入血液品种", trigger: "blur" }],
  unit: [{ required: true, message: "请选择单位", trigger: "change" }],
  bloodCategory: [{ required: true, message: "请选择血液大类", trigger: "change" }],
  crossType: [{ required: true, message: "请选择交叉类型", trigger: "change" }]
};
// 初始化血液品种弹窗表单，字段与新增/编辑接口保持一致。
const resetForm = () => {
  form.value = EMPTY_FORM();
};
// 按当前查询条件和分页参数加载血液品种列表。
const loadTable = async () => {
  const res = await getBloodProductPage({ pageNum: currentPage.value, pageSize: pageSize.value, bloodCategory: bloodCategory.value, keyword: keyword.value });
  tableList.value = res.data.records;
  total.value = res.data.total;
};
let queryTimer;
// 条件变化时回到第一页，避免新条件下当前页没有数据。
watch([bloodCategory, keyword], () => {
  currentPage.value = 1;
  clearTimeout(queryTimer);
  queryTimer = setTimeout(loadTable, 300);
});
// 切换列表页码并重新查询。
const handlePageChange = (page) => {
  currentPage.value = page;
  loadTable();
};
// 保存表格当前选中的血液品种。
const handleSelectionChange = (rows) => (selectedRows.value = rows);
// 打开新增弹窗并恢复表单初始值。
const openAdd = () => {
  dialogTitle.value = "新增";
  editId.value = "";
  resetForm();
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
  const valid = await formRef.value?.validate().catch(() => false);
  if (!valid) return;
  const rowData = {
    ...form.value,
    ...(editId.value ? { id: editId.value } : {}),
    conversionFactor: form.value.conversionFactor ? Number(form.value.conversionFactor) : undefined,
    expiryWarningDays: form.value.expiryWarningDays ? Number(form.value.expiryWarningDays) : undefined
  };
  await saveOrUpdateBloodProduct(rowData);
  dialogVisible.value = false;
  ElMessage.success(editId.value ? "修改成功" : "新增成功");
  await loadTable();
};
// 按选中记录的主键批量启用或停用。
const changeStatus = async (enabled) => {
  if (!selectedRows.value.length) return ElMessage.warning("请先选择血液品种");
  const ids = selectedRows.value.map((row) => row.id);
  await (enabled ? enableBloodProducts({ ids }) : disableBloodProducts({ ids }));
  ElMessage.success(`${enabled ? "启用" : "停用"}成功`);
  tableRef.value?.clearSelection();
  await loadTable();
};
// 删除单条血液品种记录并刷新当前列表。
const removeRow = (row) =>
  ElMessageBox.confirm(`确认删除“${row.bloodProduct}”吗？`, "提示", { type: "warning", confirmButtonText: "确认", cancelButtonText: "取消" })
    .then(async () => {
      await deleteBloodProduct(row.id);
      ElMessage.success("删除成功");
      await loadTable();
    })
    .catch(() => {});
onMounted(loadTable);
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
.default-item :deep(.el-form-item__content) {
  line-height: 28px;
}
</style>
