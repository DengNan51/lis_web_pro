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
          <el-option v-for="item in bloodCategoryOptions" :key="item" :label="item" :value="item" />
        </el-select>
        <el-input v-model="query.keyword" placeholder="请输入血液名称/简称/编码" clearable class="!w-[220px]" />
      </div>
    </div>

    <div class="min-h-0 flex-1 px-[16px]">
      <el-table ref="tableRef" :data="filteredTableList" height="100%" border @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="42" align="center" />
        <el-table-column type="index" label="序号" width="56" align="center" />
        <el-table-column prop="code" label="编码" min-width="92" show-overflow-tooltip />
        <el-table-column prop="bloodProduct" label="血液品种" min-width="180" show-overflow-tooltip />
        <el-table-column prop="bloodCategory" label="血液大类" min-width="90" show-overflow-tooltip />
        <el-table-column prop="crossmatchTypeName" label="交叉类型" min-width="88" />
        <el-table-column prop="unit" label="单位" min-width="76" />
        <el-table-column prop="conversionFactor" label="转换系数" min-width="86" align="center" />
        <el-table-column prop="warningDays" label="过期预警(天)" min-width="100" align="center" />
        <el-table-column prop="crossmatchMethod" label="配血方法" min-width="96" />
        <el-table-column prop="majorResult" label="主侧结果" min-width="90" />
        <el-table-column prop="minorResult" label="次侧结果" min-width="90" />
        <el-table-column prop="comprehensiveResult" label="综合结果" min-width="90" />
        <el-table-column label="状态" width="76" align="center">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'" effect="light" size="small">{{ row.enabled ? "启用" : "停用" }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="112" align="center" fixed="right">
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
              <el-select v-model="dialog.form.bloodProduct" placeholder="请选择"><el-option v-for="item in bloodProductOptions" :key="item" :label="item" :value="item" /></el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="单位" required>
              <el-select v-model="dialog.form.unit" placeholder="请选择"><el-option v-for="item in unitOptions" :key="item" :label="item" :value="item" /></el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="血液大类" required>
              <el-select v-model="dialog.form.bloodCategory" placeholder="请选择"><el-option v-for="item in bloodCategoryOptions" :key="item" :label="item" :value="item" /></el-select>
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
                <el-option label="盐水法" value="盐水法" />
                <el-option label="凝聚胺法" value="凝聚胺法" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="主侧结果">
              <el-select v-model="dialog.form.majorResult" placeholder="请选择">
                <el-option label="相合" value="相合" />
                <el-option label="不相合" value="不相合" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="次侧结果">
              <el-select v-model="dialog.form.minorResult" placeholder="请选择">
                <el-option label="相合" value="相合" />
                <el-option label="不相合" value="不相合" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="综合结果">
              <el-select v-model="dialog.form.comprehensiveResult" placeholder="请选择">
                <el-option label="相合" value="相合" />
                <el-option label="不相合" value="不相合" />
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
import { computed, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";

const tableRef = ref();
const selectedRows = ref([]);
const query = reactive({ bloodCategory: "", keyword: "" });
const bloodCategoryOptions = ["红细胞", "血浆", "血小板", "冷沉淀", "自体血"];
const bloodProductOptions = ["悬浮红细胞", "洗涤红细胞", "冰冻血浆", "血小板"];
const unitOptions = ["U", "ML", "治疗量"];
const EMPTY_FORM = () => ({ bloodProduct: "", unit: "", bloodCategory: "", conversionFactor: "", warningDays: "", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", crossmatchType: "crossmatch", defaultItems: ["配血方法"], enabled: false });
const dialog = reactive({ visible: false, title: "新增", editId: "", form: EMPTY_FORM() });
const tableList = ref([
  { id: 1, code: "10001", bloodProduct: "辐照悬浮去白细胞红细胞", bloodCategory: "红细胞", crossmatchTypeName: "交叉类", unit: "U", conversionFactor: "200", warningDays: "7", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 2, code: "10002", bloodProduct: "去白细胞悬浮红细胞", bloodCategory: "红细胞", crossmatchTypeName: "交叉类", unit: "U", conversionFactor: "200", warningDays: "7", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: false },
  { id: 3, code: "10003", bloodProduct: "滤白悬浮红细胞", bloodCategory: "红细胞", crossmatchTypeName: "交叉类", unit: "U", conversionFactor: "200", warningDays: "7", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 4, code: "10004", bloodProduct: "洗涤红细胞", bloodCategory: "红细胞", crossmatchTypeName: "交叉类", unit: "U", conversionFactor: "200", warningDays: "7", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 5, code: "10005", bloodProduct: "冰冻解冻去甘油红细胞", bloodCategory: "红细胞", crossmatchTypeName: "交叉类", unit: "U", conversionFactor: "200", warningDays: "7", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 6, code: "10006", bloodProduct: "解冻红细胞", bloodCategory: "红细胞", crossmatchTypeName: "交叉类", unit: "U", conversionFactor: "200", warningDays: "7", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 7, code: "10007", bloodProduct: "病毒灭活冰冻血浆", bloodCategory: "血浆", crossmatchTypeName: "非交叉类", unit: "ML", conversionFactor: "0", warningDays: "90", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 8, code: "10008", bloodProduct: "新鲜冰冻血浆", bloodCategory: "血浆", crossmatchTypeName: "非交叉类", unit: "ML", conversionFactor: "0", warningDays: "90", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 9, code: "10009", bloodProduct: "去白细胞单采血小板", bloodCategory: "血小板", crossmatchTypeName: "非交叉类", unit: "治疗量", conversionFactor: "", warningDays: "2", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 10, code: "10010", bloodProduct: "冷沉淀凝血因子", bloodCategory: "冷沉淀", crossmatchTypeName: "非交叉类", unit: "U", conversionFactor: "", warningDays: "90", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 11, code: "10011", bloodProduct: "自体PRP", bloodCategory: "自体血", crossmatchTypeName: "非交叉类", unit: "ML", conversionFactor: "", warningDays: "10", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true },
  { id: 12, code: "10012", bloodProduct: "自体全血", bloodCategory: "自体血", crossmatchTypeName: "非交叉类", unit: "ML", conversionFactor: "", warningDays: "10", crossmatchMethod: "", majorResult: "", minorResult: "", comprehensiveResult: "", enabled: true }
]);
const filteredTableList = computed(() => {
  const keyword = query.keyword.trim().toLowerCase();
  return tableList.value.filter((item) => (!query.bloodCategory || item.bloodCategory === query.bloodCategory) && (!keyword || [item.code, item.bloodProduct, item.bloodCategory].some((value) => value.toLowerCase().includes(keyword))));
});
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
const handleDialogConfirm = () => {
  if (!dialog.form.bloodProduct || !dialog.form.unit || !dialog.form.bloodCategory) {
    ElMessage.warning("请完善必填信息");
    return;
  }

  const rowData = {
    bloodProduct: dialog.form.bloodProduct,
    bloodCategory: dialog.form.bloodCategory,
    crossmatchTypeName: dialog.form.crossmatchType === "crossmatch" ? "交叉类" : "非交叉类",
    unit: dialog.form.unit,
    conversionFactor: dialog.form.conversionFactor,
    warningDays: dialog.form.warningDays,
    crossmatchMethod: dialog.form.crossmatchMethod,
    majorResult: dialog.form.majorResult,
    minorResult: dialog.form.minorResult,
    comprehensiveResult: dialog.form.comprehensiveResult,
    enabled: dialog.form.enabled
  };
  const isEdit = Boolean(dialog.editId);
  if (isEdit) {
    Object.assign(
      tableList.value.find((item) => item.id === dialog.editId),
      rowData
    );
  } else {
    const maxCode = Math.max(...tableList.value.map((item) => Number(item.code) || 0));
    tableList.value.push({ id: Date.now(), code: String(maxCode + 1), ...rowData });
  }
  dialog.visible = false;
  ElMessage.success(isEdit ? "修改成功" : "新增成功");
};
const changeStatus = (enabled) => {
  if (!selectedRows.value.length) return ElMessage.warning("请先选择血液品种");
  selectedRows.value.forEach((row) => (row.enabled = enabled));
  ElMessage.success(`${enabled ? "启用" : "停用"}成功`);
  tableRef.value?.clearSelection();
};
const removeRow = (row) =>
  ElMessageBox.confirm(`确认删除“${row.bloodProduct}”吗？`, "提示", { type: "warning", confirmButtonText: "确认", cancelButtonText: "取消" })
    .then(() => {
      tableList.value = tableList.value.filter((item) => item.id !== row.id);
      ElMessage.success("删除成功");
    })
    .catch(() => {});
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
