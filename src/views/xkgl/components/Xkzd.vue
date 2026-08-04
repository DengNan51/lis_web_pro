<template>
  <div class="h-full w-full flex overflow-hidden bg-white">
    <aside class="dictionary-menu">
      <button v-for="item in dictionaryTypes" :key="item.key" class="dictionary-menu__item" :class="{ 'is-active': activeType === item.key }" @click="switchType(item.key)">
        {{ item.name }}
      </button>
    </aside>

    <main class="min-w-0 flex-1 flex flex-col gap-[8px]">
      <div class="flex items-center justify-between px-[16px] pt-[8px]">
        <div class="button-actions flex gap-2">
          <el-button type="primary" @click="openAdd">新增</el-button>
          <el-button type="success" plain :disabled="!currentRow" @click="changeStatus(true)">启用</el-button>
          <el-button type="danger" plain :disabled="!currentRow" @click="changeStatus(false)">停用</el-button>
        </div>
        <el-input v-model="keyword" placeholder="请输入血液名称/简称/编码" clearable class="!w-[220px]" />
      </div>

      <div class="min-h-0 flex-1 px-[16px]">
        <el-table :data="filteredTableList" height="100%" border highlight-current-row @current-change="handleCurrentChange" @row-click="handleRowClick">
          <el-table-column type="index" label="序号" width="100" align="center" />
          <el-table-column prop="code" :label="`${activeConfig.name}编码`" min-width="170" show-overflow-tooltip />
          <el-table-column prop="name" :label="`${activeConfig.name}名称`" min-width="420" show-overflow-tooltip />
          <el-table-column label="状态" width="164" align="center">
            <template #default="{ row }">
              <el-tag :type="row.enabled ? 'success' : 'danger'" effect="light" size="small">{{ row.enabled ? "启用" : "停用" }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="218" align="left" fixed="right">
            <template #default="{ row }">
              <div class="operation-actions flex gap-2">
                <el-button link type="primary" size="small" @click.stop="openEdit(row)">编辑</el-button>
                <el-button link type="danger" size="small" @click.stop="removeRow(row)">删除</el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="flex items-center justify-between px-[16px] pb-[8px] text-[13px] text-[#606266]">
        <span>共 {{ filteredTableList.length }} 条记录</span>
        <el-pagination background layout="prev, pager, next" :total="filteredTableList.length" :page-size="20" />
      </div>
    </main>

    <el-dialog v-model="dialog.visible" :title="dialog.title" width="520px" append-to-body destroy-on-close>
      <el-form label-width="102px" class="dictionary-form">
        <el-form-item :label="`${activeConfig.name}编码`" required><el-input v-model="dialog.form.code" placeholder="请输入" /></el-form-item>
        <el-form-item :label="`${activeConfig.name}名称`" required><el-input v-model="dialog.form.name" placeholder="请输入" /></el-form-item>
        <el-form-item label="简称"><el-input v-model="dialog.form.shortName" placeholder="自动生成" disabled /></el-form-item>
        <el-form-item label="是否启用" class="mb-0"><el-switch v-model="dialog.form.enabled" /></el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-actions flex justify-end gap-2">
          <el-button @click="dialog.visible = false">取消</el-button>
          <el-button type="primary" @click="saveDialog">确认</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";

const dictionaryTypes = [
  { key: "bloodCategory", name: "血液大类" },
  { key: "bloodProduct", name: "血液品种" },
  { key: "abo", name: "ABO血型" },
  { key: "rhd", name: "RhD血型" },
  { key: "crossmatchMethod", name: "配血方法" },
  { key: "crossmatchResult", name: "配血结果" },
  { key: "discardType", name: "报废类型" },
  { key: "rejectReason", name: "申请驳回原因" },
  { key: "bloodSource", name: "血液来源" },
  { key: "antibodyResult", name: "抗红细胞抗体结果" },
  { key: "bloodUnit", name: "血液品种单位" },
  { key: "rhPhenotype", name: "Rh表型" }
];
const sourceData = {
  bloodCategory: [
    ["1", "红细胞"],
    ["2", "血浆"],
    ["3", "血小板"],
    ["4", "冷沉淀"],
    ["5", "自体血"]
  ],
  bloodProduct: [
    ["1", "悬浮红细胞"],
    ["2", "洗涤红细胞"],
    ["3", "新鲜冰冻血浆"]
  ],
  abo: [
    ["1", "A型"],
    ["2", "B型"],
    ["3", "AB型"],
    ["4", "O型"],
    ["5", "B亚型"],
    ["6", "待查"]
  ],
  rhd: [
    ["1", "阳性"],
    ["2", "阴性"]
  ],
  crossmatchMethod: [
    ["1", "盐水法"],
    ["2", "凝聚胺法"]
  ],
  crossmatchResult: [
    ["1", "相合"],
    ["2", "不相合"]
  ],
  discardType: [
    ["1", "过期报废"],
    ["2", "破损报废"]
  ],
  rejectReason: [
    ["1", "血液信息不完整"],
    ["2", "库存不足"]
  ],
  bloodSource: [
    ["1", "巴州中心血站"],
    ["2", "本院采血"],
    ["3", "其他血站"],
    ["4", "患者自体血"],
    ["5", "应急调拨"]
  ],
  antibodyResult: [
    ["1", "阴性"],
    ["2", "阳性"]
  ],
  bloodUnit: [
    ["1", "U"],
    ["2", "ML"],
    ["3", "治疗量"]
  ],
  rhPhenotype: [
    ["1", "CCDee"],
    ["2", "ccDEE"]
  ]
};
const dictionaryData = reactive(Object.fromEntries(Object.entries(sourceData).map(([key, list]) => [key, list.map(([code, name], index) => ({ id: `${key}-${index + 1}`, code, name, shortName: "", enabled: index !== 1 }))])));
const activeType = ref("bloodCategory");
const keyword = ref("");
const currentRow = ref(null);
const dialog = reactive({ visible: false, title: "新增", editId: "", form: { code: "", name: "", shortName: "", enabled: false } });
const activeConfig = computed(() => dictionaryTypes.find((item) => item.key === activeType.value));
const activeList = computed(() => dictionaryData[activeType.value]);
const filteredTableList = computed(() => {
  const value = keyword.value.trim().toLowerCase();
  return !value ? activeList.value : activeList.value.filter((item) => [item.code, item.name, item.shortName].some((field) => field.toLowerCase().includes(value)));
});
const resetDialog = () => Object.assign(dialog.form, { code: "", name: "", shortName: "", enabled: false });
const switchType = (key) => {
  activeType.value = key;
  keyword.value = "";
  currentRow.value = null;
};
const handleCurrentChange = (row) => (currentRow.value = row || null);
const handleRowClick = (row) => (currentRow.value = row);
const openAdd = () => {
  dialog.title = "新增";
  dialog.editId = "";
  resetDialog();
  dialog.visible = true;
};
const openEdit = (row) => {
  dialog.title = "编辑";
  dialog.editId = row.id;
  Object.assign(dialog.form, row);
  dialog.visible = true;
};
const saveDialog = () => {
  if (!dialog.form.code || !dialog.form.name) return ElMessage.warning("请填写编码和名称");
  const isEdit = Boolean(dialog.editId);
  if (isEdit)
    Object.assign(
      activeList.value.find((item) => item.id === dialog.editId),
      dialog.form
    );
  else activeList.value.push({ id: `${activeType.value}-${Date.now()}`, ...dialog.form });
  dialog.visible = false;
  ElMessage.success(isEdit ? "修改成功" : "新增成功");
};
const changeStatus = (enabled) => {
  if (!currentRow.value) return;
  currentRow.value.enabled = enabled;
  ElMessage.success(`${enabled ? "启用" : "停用"}成功`);
};
const removeRow = (row) =>
  ElMessageBox.confirm(`确认删除“${row.name}”吗？`, "提示", { type: "warning", confirmButtonText: "确认", cancelButtonText: "取消" })
    .then(() => {
      dictionaryData[activeType.value] = activeList.value.filter((item) => item.id !== row.id);
      if (currentRow.value?.id === row.id) currentRow.value = null;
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
  padding: 22px 48px 16px;
}
</style>
