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
        <el-input v-model="query.keyword" placeholder="请输入血液品种/简称/编码" clearable class="!w-[220px]" />
      </div>
    </div>

    <div class="min-h-0 flex-1 px-[16px]">
      <el-table ref="tableRef" :data="filteredTableList" height="100%" border @selection-change="handleSelectionChange">
        <el-table-column type="selection" width="42" align="center" />
        <el-table-column type="index" label="序号" width="56" align="center" />
        <el-table-column prop="bloodProductName" label="血液品种" min-width="210" show-overflow-tooltip />
        <el-table-column prop="aboType" label="ABO血型" min-width="100" :formatter="getAboTypeName" />
        <el-table-column prop="rhdType" label="RhD血型" min-width="100" :formatter="getRhdTypeName" />
        <el-table-column prop="warningValue" label="预警值" min-width="110" />
        <el-table-column prop="remindValue" label="提醒值" min-width="110" />
        <el-table-column prop="unit" label="单位" min-width="80" :formatter="getUnitName" />
        <el-table-column label="状态" min-width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.enabled ? 'success' : 'danger'" effect="light" size="small">{{ row.enabled ? "启用" : "停用" }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="112" align="center" fixed="right">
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
              <searchSelectVal
                v-model="dialog.form.bloodProductId"
                placeholder="请选择"
                clearable
                :httpFn="getBloodProductPage"
                label="bloodProduct"
                value="id"
                listName="records"
                pageSizeKey="pageSize"
                pageKey="pageNum"
                :sendData="{ status: 1 }"
                :defaults="dialog.bloodProductDefaults"
              />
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
            <el-form-item label="ABO血型" required>
              <el-select v-model="dialog.form.aboType" placeholder="请选择">
                <el-option v-for="item in dicts.blood_abo_type" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="RhD血型" required>
              <el-select v-model="dialog.form.rhdType" placeholder="请选择">
                <el-option v-for="item in dicts.blood_rhd_type" :key="item.value" :label="item.name" :value="item.value" />
              </el-select>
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
import { onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { useDicts } from "@/hooks/useDicts";
import {
  deleteInventoryAlert,
  disableInventoryAlerts,
  enableInventoryAlerts,
  getBloodProductPage,
  getInventoryAlertPage,
  saveOrUpdateInventoryAlert
} from "@/api/server/xkgl/xyjcsjsz/bloodBaseData";

const tableRef = ref();
const selectedRows = ref([]);
const query = reactive({ bloodCategory: "", keyword: "" });
const { dicts } = useDicts(["blood_category", "blood_abo_type", "blood_rhd_type", "blood_product_unit"]);
const EMPTY_FORM = () => ({ bloodProductId: "", unit: "", aboType: "", rhdType: "", warningValue: "", remindValue: "", enabled: true });
const dialog = reactive({ visible: false, title: "新增", editId: "", form: EMPTY_FORM(), bloodProductDefaults: [] });
const tableList = ref([]);
const total = ref(0);
const filteredTableList = tableList;
const normalizeRow = (row) => ({
  ...row,
  warningValue: row.alertValue,
  remindValue: row.reminderValue,
  enabled: Number(row.status) === 1
});
// 将库存预警列表中的字典编码转换为展示名称。
const getDictName = (dict, value) => dict?.find((item) => item.value == value)?.name;
const getAboTypeName = (row) => getDictName(dicts.value.blood_abo_type, row.aboType);
const getRhdTypeName = (row) => getDictName(dicts.value.blood_rhd_type, row.rhdType);
const getUnitName = (row) => getDictName(dicts.value.blood_product_unit, row.unit);
const loadTable = async () => {
  const res = await getInventoryAlertPage({ pageNum: 1, pageSize: 20, ...query });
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
  dialog.bloodProductDefaults = [];
  Object.assign(dialog.form, EMPTY_FORM());
  dialog.visible = true;
};
const openEdit = (row) => {
  dialog.title = "编辑";
  dialog.editId = row.id;
  dialog.bloodProductDefaults = [{ id: row.bloodProductId, bloodProduct: row.bloodProductName }];
  Object.assign(dialog.form, EMPTY_FORM(), {
    bloodProductId: row.bloodProductId,
    unit: row.unit,
    aboType: row.aboType,
    rhdType: row.rhdType,
    warningValue: row.warningValue,
    remindValue: row.remindValue,
    enabled: row.enabled
  });
  dialog.visible = true;
};
const handleDialogConfirm = async () => {
  if (!dialog.form.bloodProductId || !dialog.form.unit || !dialog.form.aboType || !dialog.form.rhdType) {
    ElMessage.warning("请完善必填信息");
    return;
  }

  const rowData = {
    ...(dialog.editId ? { id: dialog.editId } : {}),
    bloodProductId: dialog.form.bloodProductId,
    aboType: dialog.form.aboType,
    rhdType: dialog.form.rhdType,
    alertValue: Number(dialog.form.warningValue),
    reminderValue: Number(dialog.form.remindValue),
    unit: dialog.form.unit,
    status: dialog.form.enabled ? 1 : 0
  };
  await saveOrUpdateInventoryAlert(rowData);
  dialog.visible = false;
  ElMessage.success(dialog.editId ? "修改成功" : "新增成功");
  await loadTable();
};
const changeStatus = async (enabled) => {
  if (!selectedRows.value.length) return ElMessage.warning("请先选择库存预警记录");
  const ids = selectedRows.value.map((row) => row.id);
  await (enabled ? enableInventoryAlerts({ ids }) : disableInventoryAlerts({ ids }));
  ElMessage.success(`${enabled ? "启用" : "停用"}成功`);
  tableRef.value?.clearSelection();
  await loadTable();
};
const removeRow = (row) =>
  ElMessageBox.confirm(`确认删除“${row.bloodProductName}”吗？`, "提示", { type: "warning", confirmButtonText: "确认", cancelButtonText: "取消" })
    .then(async () => {
      await deleteInventoryAlert(row.id);
      ElMessage.success("删除成功");
      await loadTable();
    })
    .catch(() => {});
onMounted(async () => {
  await loadTable();
});
onBeforeUnmount(() => clearTimeout(queryTimer));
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
