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
        <el-select v-model="query.bloodCategory" placeholder="请选择" clearable class="!w-[150px]">
          <el-option v-for="item in dicts.blood_category" :key="item.value" :label="item.name" :value="item.value" />
        </el-select>
        <el-input v-model="query.keyword" placeholder="请输入血液名称/简称/编码" clearable class="!w-[220px]" />
      </div>
    </div>

    <div class="min-h-0 flex-1 px-[16px]">
      <el-table ref="tableRef" :data="filteredTableList" height="100%" border @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="42" align="center" show-overflow-tooltip />
        <el-table-column type="index" label="序号" width="56" align="center" show-overflow-tooltip />
        <el-table-column prop="code" label="编码" min-width="92" show-overflow-tooltip />
        <el-table-column prop="bloodProduct" label="血液品种" min-width="180" show-overflow-tooltip />
        <el-table-column prop="bloodCategoryName" label="血液大类" min-width="90" show-overflow-tooltip />
        <el-table-column prop="crossmatchTypeName" label="交叉类型" min-width="88" show-overflow-tooltip />
        <el-table-column prop="unitName" label="单位" min-width="76" show-overflow-tooltip />
        <el-table-column prop="conversionFactor" label="转换系数" min-width="86" align="center" show-overflow-tooltip />
        <el-table-column prop="warningDays" label="过期预警(天)" min-width="100" align="center" show-overflow-tooltip />
        <el-table-column prop="crossmatchMethodName" label="配血方法" min-width="96" show-overflow-tooltip />
        <el-table-column prop="majorResultName" label="主侧结果" min-width="90" show-overflow-tooltip />
        <el-table-column prop="minorResultName" label="次侧结果" min-width="90" show-overflow-tooltip />
        <el-table-column prop="comprehensiveResultName" label="综合结果" min-width="90" show-overflow-tooltip />
        <el-table-column label="状态" min-width="76" align="center" show-overflow-tooltip>
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'" effect="light" size="small">{{ row.enabled ? "启用" : "停用" }}</el-tag>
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
      <span>共 {{ filteredTableList.length }} 条记录</span>
      <el-pagination background layout="prev, pager, next" :total="filteredTableList.length" :page-size="20" />
    </div>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="560px" append-to-body destroy-on-close>
      <el-form label-width="88px" class="blood-form">
        <el-row :gutter="28">
          <el-col :span="12">
            <el-form-item label="血液品种" required>
              <el-input v-model="dialog.form.bloodProduct" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" required>
              <el-select v-model="dialog.form.unit" placeholder="请选择">
                <el-option v-for="item in dicts.blood_product_unit" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="血液大类" required>
              <el-select v-model="dialog.form.bloodCategory" placeholder="请选择">
                <el-option v-for="item in dicts.blood_category" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="转换系数"><el-input v-model="dialog.form.conversionFactor" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="过期预警">
              <el-input v-model="dialog.form.warningDays"><template #append>天</template></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="配血方法">
              <el-select v-model="dialog.form.crossmatchMethod" placeholder="请选择">
                <el-option v-for="item in dicts.blood_cross_match_method" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="主侧结果">
              <el-select v-model="dialog.form.majorResult" placeholder="请选择">
                <el-option v-for="item in dicts.blood_cross_match_result" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="次侧结果">
              <el-select v-model="dialog.form.minorResult" placeholder="请选择">
                <el-option v-for="item in dicts.blood_cross_match_result" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="综合结果">
              <el-select v-model="dialog.form.comprehensiveResult" placeholder="请选择">
                <el-option v-for="item in dicts.blood_cross_match_result" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交叉类型" required>
              <el-radio-group v-model="dialog.form.crossmatchType">
                <el-radio value="crossmatch">交叉类</el-radio>
                <el-radio value="nonCrossmatch">非交叉类</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="设置默认项" class="default-item">
          <el-checkbox-group v-model="dialog.form.defaultItems">
            <el-checkbox label="配血方法" />
            <el-checkbox label="主侧结果" />
            <el-checkbox label="次侧结果" />
            <el-checkbox label="综合结果" />
          </el-checkbox-group>
        </el-form-item>
        <el-form-item label="是否启用" class="mb-0"><el-switch v-model="dialog.form.enabled" /></el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-actions flex justify-end gap-2">
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" @click="handleDialogConfirm">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { useDicts } from "@/hooks/useDicts";
import {
  deleteBloodProduct,
  disableBloodProducts,
  enableBloodProducts,
  getBloodProductPage,
  saveOrUpdateBloodProduct
} from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";

const tableRef = ref();
const selectedRows = ref([]);
const query = reactive({ bloodCategory: "", keyword: "" });
const { dicts } = useDicts(["blood_category", "blood_product_unit", "blood_cross_match_method", "blood_cross_match_result"]);
const EMPTY_FORM = () => ({
  bloodProduct: "",
  unit: "",
  bloodCategory: "",
  conversionFactor: "",
  warningDays: "",
  crossmatchMethod: "",
  majorResult: "",
  minorResult: "",
  comprehensiveResult: "",
  crossmatchType: "crossmatch",
  defaultItems: ["配血方法"],
  enabled: true
});
const dialog = reactive({ visible: false, title: "新增", editId: "", form: EMPTY_FORM() });
const tableList = ref([]);
const total = ref(0);
const normalizeRow = (row) => ({
  ...row,
  bloodProduct: row.bloodProduct || row.productName || row.name || "",
  crossmatchTypeName: String(row.crossType) === "1" ? "交叉类" : "非交叉类",
  enabled: Number(row.status) === 1
});
// 根据字典编码获取表格展示名称，保留原始编码供编辑和提交使用。
const getDictName = (dict, value) => dict?.find((item) => item.value == value)?.name;
// 将接口返回的编码转换为表格展示名称，并在字典异步加载完成后自动更新。
const filteredTableList = computed(() =>
  tableList.value.map((row) => ({
    ...row,
    bloodCategoryName: getDictName(dicts.value.blood_category, row.bloodCategory),
    unitName: getDictName(dicts.value.blood_product_unit, row.unit),
    crossmatchMethodName: getDictName(dicts.value.blood_cross_match_method, row.crossmatchMethod),
    majorResultName: getDictName(dicts.value.blood_cross_match_result, row.majorResult),
    minorResultName: getDictName(dicts.value.blood_cross_match_result, row.minorResult),
    comprehensiveResultName: getDictName(dicts.value.blood_cross_match_result, row.comprehensiveResult)
  }))
);
const loadTable = async () => {
  const res = await getBloodProductPage({ pageNum: 1, pageSize: 20, ...query });
  tableList.value = (res.data?.records || []).map(normalizeRow);
  total.value = res.data?.total || 0;
};
let queryTimer;
watch(
  () => [query.bloodCategory, query.keyword],
  () => {
    clearTimeout(queryTimer);
    queryTimer = setTimeout(loadTable, 300);
  }
);
const handleSelectionChange = (rows) => (selectedRows.value = rows);
const openAdd = () => {
  dialog.title = "新增";
  dialog.editId = "";
  Object.assign(dialog.form, EMPTY_FORM());
  dialog.visible = true;
};
const openEdit = (row) => {
  dialog.title = "编辑";
  dialog.editId = row.id;
  Object.assign(dialog.form, EMPTY_FORM(), {
    bloodProduct: row.bloodProduct,
    unit: row.unit,
    bloodCategory: row.bloodCategory,
    conversionFactor: row.conversionFactor,
    warningDays: row.warningDays,
    crossmatchMethod: row.crossmatchMethod,
    majorResult: row.majorResult,
    minorResult: row.minorResult,
    comprehensiveResult: row.comprehensiveResult,
    crossmatchType: row.crossmatchTypeName === "交叉类" ? "crossmatch" : "nonCrossmatch",
    enabled: row.enabled
  });
  dialog.visible = true;
};
const handleDialogConfirm = async () => {
  if (!dialog.form.bloodProduct || !dialog.form.unit || !dialog.form.bloodCategory) {
    ElMessage.warning("请完善必填信息");
    return;
  }

  const rowData = {
    ...(dialog.editId ? { id: dialog.editId } : {}),
    bloodProduct: dialog.form.bloodProduct,
    bloodCategory: dialog.form.bloodCategory,
    crossType: dialog.form.crossmatchType === "crossmatch" ? "1" : "2",
    unit: dialog.form.unit,
    conversionFactor: dialog.form.conversionFactor,
    warningDays: dialog.form.warningDays,
    crossmatchMethod: dialog.form.crossmatchMethod,
    majorResult: dialog.form.majorResult,
    minorResult: dialog.form.minorResult,
    comprehensiveResult: dialog.form.comprehensiveResult,
    status: dialog.form.enabled ? 1 : 0
  };
  await saveOrUpdateBloodProduct(rowData);
  dialog.visible = false;
  ElMessage.success(dialog.editId ? "修改成功" : "新增成功");
  await loadTable();
};
const changeStatus = async (enabled) => {
  if (!selectedRows.value.length) return ElMessage.warning("请先选择血液品种");
  const ids = selectedRows.value.map((row) => row.id);
  await (enabled ? enableBloodProducts({ ids }) : disableBloodProducts({ ids }));
  ElMessage.success(`${enabled ? "启用" : "停用"}成功`);
  tableRef.value?.clearSelection();
  await loadTable();
};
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
