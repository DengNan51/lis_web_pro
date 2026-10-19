<template>
  <div class="h-full w-full flex overflow-hidden bg-white">
    <aside class="dictionary-menu">
      <button
        v-for="item in dictionaryTypes"
        :key="item.key"
        class="dictionary-menu__item"
        :class="{ 'is-active': activeType == item.key }"
        @click="switchType(item.key)"
      >
        {{ item.name }}
      </button>
    </aside>

    <main v-if="activeConfig" class="min-w-0 flex-1 flex flex-col gap-[8px]">
      <div class="flex items-center justify-between px-[16px] pt-[8px]">
        <div class="button-actions flex gap-2">
          <el-button type="primary" :disabled="currentTypeReadonly" @click="openAdd">新增</el-button>
          <el-button type="success" plain :disabled="!currentRow || currentTypeReadonly" @click="changeStatus(true)">启用</el-button>
          <el-button type="danger" plain :disabled="!currentRow || currentTypeReadonly" @click="changeStatus(false)">停用</el-button>
        </div>
        <el-input v-model="keyword" placeholder="请输入名称/拼音码" clearable class="!w-[220px]" @change="refreshTable(true)" />
      </div>

      <div class="min-h-0 flex-1">
        <ShowTable
          ref="tableRef"
          class="flex-1"
          :columns="columns"
          :highlight-current-row="true"
          :pagination-is-show="true"
          :get-list-api="getListApi"
          @handleCurrentChange="handleCurrentChange"
        >
          <template #status="{ row }">
            <el-tag :type="row.status ? 'success' : 'info'" size="small">{{ row.status ? "启用" : "停用" }}</el-tag>
          </template>
          <template #operation="{ row }">
            <div class="operation-actions flex gap-2">
              <el-button link type="primary" size="small" :disabled="currentTypeReadonly" @click.stop="openEdit(row)">编辑</el-button>
              <el-button link type="danger" size="small" :disabled="currentTypeReadonly" @click.stop="removeRow(row)">删除</el-button>
            </div>
          </template>
        </ShowTable>
      </div>
    </main>

    <el-dialog
      v-if="activeConfig"
      v-model="dialog.visible"
      :title="dialog.title"
      width="640px"
      append-to-body
      destroy-on-close
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="168px" class="dictionary-form">
        <el-form-item label="编码" prop="code" required>
          <el-input v-model="form.code" placeholder="请输入" />
        </el-form-item>
        <el-form-item :label="`${activeConfig.name}名称`" prop="name" required>
          <el-input v-model="form.name" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="简码" prop="nameShort">
          <el-input v-model="form.nameShort" placeholder="自动生成" disabled />
        </el-form-item>
        <el-form-item label="是否启用" prop="status" class="mb-0">
          <el-switch v-model="form.status" :active-value="1" :inactive-value="0" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-actions flex justify-end gap-2">
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" :disabled="currentTypeReadonly" @click="saveDialog">保存</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { addDict, deleteUser, getBloodDictTypes, getDictList, getDictNextCode, updateUser } from "@/api/server/xtsz/jcsjsz/ywzd.js";
import ShowTable from "@/components/showTable/index.vue";

const tableRef = ref();
const formRef = ref();
const dictionaryTypes = ref([]);
const activeType = ref("");
const keyword = ref("");
const currentRow = ref(null);
const dialog = reactive({ visible: false, title: "新增" });
const emptyForm = {
  id: "",
  code: "",
  nameShort: "",
  name: "",
  status: 1
};
const form = reactive({ ...emptyForm });
// 当前选中的血库字典类型
const activeConfig = computed(() => dictionaryTypes.value.find((item) => item.key == activeType.value));
// 当前字典类型是否只读
const currentTypeReadonly = computed(() => !!activeConfig.value?.readonly);
const formRules = {
  code: [{ required: true, message: "请输入编码", trigger: "blur" }],
  name: [{ required: true, message: "请输入名称", trigger: "blur" }]
};
const columns = [
  { prop: "code", label: "编码", minWidth: 170 },
  { prop: "name", label: "名称", minWidth: 420, showOverflowTooltip: true },
  { prop: "status", label: "状态", minWidth: 164 },
  { prop: "operation", label: "操作", minWidth: 218 }
];

// 查询血库字典类型并更新左侧列表，响应结构与通用字典类型接口一致
const getDictionaryTypes = async () => {
  const res = await getBloodDictTypes({ type: "", keyword: "" });
  if (res.code == "200") {
    dictionaryTypes.value = res.data.typeList.map((item) => ({ key: item.type, name: item.name, readonly: !!item.readonly }));
    if (dictionaryTypes.value.length) {
      activeType.value = dictionaryTypes.value[0].key;
      await nextTick();
      refreshTable(true);
    }
  }
};

// 查询当前字典类型下的分页数据
const getListApi = async (params) => {
  return getDictList({
    pageNum: params?.currentPage || params?.pageIndex || 1,
    pageSize: params?.pageSize || 20,
    type: activeType.value,
    name: "",
    keyword: keyword.value
  });
};

// 刷新右侧表格并按需重置分页
const refreshTable = (reset = false) => {
  if (activeType.value) tableRef.value?.getList({ keyword: keyword.value, type: activeType.value }, reset);
};

// 只读类型禁止新增、编辑、删除和状态修改
const validateReadonly = () => {
  if (!currentTypeReadonly.value) return false;
  ElMessage.warning("当前字典类型为只读，不可新增、修改、删除");
  return true;
};

// 切换左侧字典类型
const switchType = (key) => {
  activeType.value = key;
  keyword.value = "";
  currentRow.value = null;
  refreshTable(true);
};
// 更新右侧表格当前行
const handleCurrentChange = (row) => (currentRow.value = row || null);
// 获取当前字典类型的下一编码后打开新增弹窗，编码可手动修改
const openAdd = async () => {
  if (validateReadonly()) return;
  const res = await getDictNextCode({ type: activeType.value });
  if (res.code != "200") return;
  dialog.title = "新增";
  Object.assign(form, emptyForm, { code: res.data });
  dialog.visible = true;
};
// 打开编辑弹窗
const openEdit = (row) => {
  if (validateReadonly()) return;
  currentRow.value = row;
  dialog.title = "编辑";
  Object.assign(form, row);
  dialog.visible = true;
};
// 校验并保存字典项
const saveDialog = async () => {
  if (validateReadonly()) return;
  try {
    await formRef.value?.validate?.();
    const payload = { ...form, type: activeType.value, typeName: activeConfig.value.name };
    const res = form.id ? await updateUser(payload) : await addDict(payload);
    if (res.code == "200") {
      dialog.visible = false;
      ElMessage.success(form.id ? "编辑成功" : "新增成功");
      refreshTable();
    }
  } catch (e) {}
};
// 使用字典编辑接口更新当前行状态
const changeStatus = async (enabled) => {
  if (!currentRow.value || validateReadonly()) return;
  const res = await updateUser({ ...currentRow.value, status: enabled ? 1 : 0 });
  if (res.code == "200") {
    currentRow.value = null;
    ElMessage.success(`${enabled ? "启用" : "停用"}成功`);
    refreshTable();
  }
};
// 删除当前字典项
const removeRow = async (row) => {
  if (validateReadonly()) return;
  try {
    await ElMessageBox.confirm(`确认删除“${row.name}”吗？`, "提示", { type: "warning", confirmButtonText: "确认", cancelButtonText: "取消" });
    const res = await deleteUser({ id: row.id });
    if (res.code == "200") {
      currentRow.value = null;
      ElMessage.success("删除成功");
      refreshTable(true);
    }
  } catch (e) {}
};

onMounted(getDictionaryTypes);
</script>

<style scoped lang="scss">
.button-actions :deep(.el-button),
.operation-actions :deep(.el-button),
.dialog-actions :deep(.el-button) {
  margin-left: 0;
}

.dictionary-menu {
  width: 176px;
  flex-shrink: 0;
  padding: 12px 10px;
  background: #f9fafb;
}
.dictionary-menu__item {
  display: block;
  width: 100%;
  height: 30px;
  margin-bottom: 3px;
  padding: 0 8px;
  overflow: hidden;
  border: 0;
  border-radius: 8px;
  color: #303133;
  text-align: left;
  font-size: 14px;
  line-height: 30px;
  white-space: nowrap;
  background: transparent;
  cursor: pointer;
  transition:
    background-color 0.18s ease,
    color 0.18s ease;
}
.dictionary-menu__item:hover {
  background: #eef3ff;
  color: #1f4c82;
}
.dictionary-menu__item.is-active {
  background: #b5c7ff;
  color: #1f4c82;
}
.dictionary-form {
  padding: 10px 46px 0 28px;
}

.dictionary-form :deep(.el-form-item) {
  margin-bottom: 18px;
}

.dictionary-form :deep(.el-form-item__label) {
  white-space: nowrap;
}

.dictionary-form :deep(.el-input),
.dictionary-form :deep(.el-input__wrapper) {
  width: 100%;
}
</style>
