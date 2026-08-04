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
        <el-input v-model="query.keyword" placeholder="请输入血液品种/简称/编码" clearable class="!w-[220px]" />
      </div>
    </div>

    <div class="min-h-0 flex-1 px-[16px]">
      <el-table ref="tableRef" :data="filteredTableList" height="100%" border @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="42" align="center" />
        <el-table-column type="index" label="序号" width="56" align="center" />
        <el-table-column prop="bloodProduct" label="血液品种" min-width="210" show-overflow-tooltip />
        <el-table-column prop="aboType" label="ABO血型" min-width="100" />
        <el-table-column prop="rhdType" label="RhD血型" min-width="100" />
        <el-table-column prop="warningValue" label="预警值" min-width="110" />
        <el-table-column prop="remindValue" label="提醒值" min-width="110" />
        <el-table-column prop="unit" label="单位" min-width="80" />
        <el-table-column label="状态" width="90" align="center">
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
      <el-form label-width="88px" class="warning-form">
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
            <el-form-item label="ABO血型" required>
              <el-select v-model="dialog.form.aboType" placeholder="请选择"><el-option v-for="item in aboOptions" :key="item" :label="item" :value="item" /></el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="RhD血型" required>
              <el-select v-model="dialog.form.rhdType" placeholder="请选择"><el-option v-for="item in rhdOptions" :key="item" :label="item" :value="item" /></el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="预警值"><el-input v-model="dialog.form.warningValue" /></el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="提醒值"><el-input v-model="dialog.form.remindValue" /></el-form-item>
          </el-col>
        </el-row>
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
const bloodProductOptions = ["辐照悬浮去白细胞红细胞", "去白细胞悬浮红细胞", "滤白悬浮红细胞", "洗涤红细胞", "冰冻解冻去甘油红细胞", "解冻红细胞"];
const unitOptions = ["U", "ML", "治疗量"];
const aboOptions = ["A型", "B型", "AB型", "O型"];
const rhdOptions = ["阳性", "阴性"];
const EMPTY_FORM = () => ({ bloodProduct: "", unit: "", aboType: "", rhdType: "", warningValue: "", remindValue: "", enabled: false });
const dialog = reactive({ visible: false, title: "新增", editId: "", form: EMPTY_FORM() });
const tableList = ref([
  { id: 1, bloodProduct: "辐照悬浮去白细胞红细胞", bloodCategory: "红细胞", aboType: "AB型", rhdType: "阳性", warningValue: "2", remindValue: "10", unit: "U", enabled: true },
  { id: 2, bloodProduct: "去白细胞悬浮红细胞", bloodCategory: "红细胞", aboType: "A型", rhdType: "阳性", warningValue: "2", remindValue: "", unit: "U", enabled: false },
  { id: 3, bloodProduct: "滤白悬浮红细胞", bloodCategory: "红细胞", aboType: "B型", rhdType: "阳性", warningValue: "2", remindValue: "", unit: "U", enabled: true },
  { id: 4, bloodProduct: "洗涤红细胞", bloodCategory: "红细胞", aboType: "O型", rhdType: "阳性", warningValue: "2", remindValue: "", unit: "U", enabled: true },
  { id: 5, bloodProduct: "冰冻解冻去甘油红细胞", bloodCategory: "红细胞", aboType: "O型", rhdType: "阴性", warningValue: "2", remindValue: "", unit: "U", enabled: true },
  { id: 6, bloodProduct: "解冻红细胞", bloodCategory: "红细胞", aboType: "O型", rhdType: "阴性", warningValue: "2", remindValue: "", unit: "U", enabled: true }
]);
const filteredTableList = computed(() => {
  const keyword = query.keyword.trim().toLowerCase();
  return tableList.value.filter((item) => (!query.bloodCategory || item.bloodCategory === query.bloodCategory) && (!keyword || [item.bloodProduct, item.aboType, item.rhdType].some((value) => value.toLowerCase().includes(keyword))));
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
  Object.assign(dialog.form, EMPTY_FORM(), row);
  dialog.visible = true;
};
const handleDialogConfirm = () => {
  if (!dialog.form.bloodProduct || !dialog.form.unit || !dialog.form.aboType || !dialog.form.rhdType) {
    ElMessage.warning("请完善必填信息");
    return;
  }

  const rowData = {
    bloodProduct: dialog.form.bloodProduct,
    bloodCategory: "红细胞",
    aboType: dialog.form.aboType,
    rhdType: dialog.form.rhdType,
    warningValue: dialog.form.warningValue,
    remindValue: dialog.form.remindValue,
    unit: dialog.form.unit,
    enabled: dialog.form.enabled
  };
  const isEdit = Boolean(dialog.editId);
  if (isEdit) {
    Object.assign(
      tableList.value.find((item) => item.id === dialog.editId),
      rowData
    );
  } else {
    tableList.value.push({ id: Date.now(), ...rowData });
  }
  dialog.visible = false;
  ElMessage.success(isEdit ? "修改成功" : "新增成功");
};
const changeStatus = (enabled) => {
  if (!selectedRows.value.length) return ElMessage.warning("请先选择库存预警记录");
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

.warning-form {
  padding: 6px 10px 0;
  .el-select,
  .el-input {
    width: 100%;
  }
}
</style>
