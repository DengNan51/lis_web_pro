<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden mb-[12px]">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.status === 1">启用</el-button> -->
            <!-- <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.status === 0">停用</el-button> -->
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="专业类型名称/简码/英文名称" clearable @change="refreshTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="zylxwh_getTableList" @handleCurrentChange="onRowClick">
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：表单 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] p-3 pb-[24px] border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">专业类型详情</div>
          <div class="flex gap-2">
            <zy-button type="primary" @click="handleSave" :loading="saveLoading" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</zy-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <el-scrollbar>
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
          </el-scrollbar>
        </template>
        <template v-else>
          <el-empty description="请选择左侧记录" />
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { zylxwh_getTableList, zylxwh_save, zylxwh_changeStatus, zylxwh_del } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
// 允许父级传入筛选用的 typeId（如有需要），此处先保留
const props = defineProps({ typeId: { type: [String, Number], default: "" } });
const currentTypeId = ref(props.typeId);

// 查询与表格状态
const query = reactive({ keyword: "" });
const tableRef = ref();
const selectedRow = ref(null);
const isAdding = ref(false);
const saveLoading = ref(false);

// 表单
const formRef = ref();
const emptyForm = {
  id: "", 
  code: "", //编码
  nameShort: "", //简码
  shortCode: "", //快捷码
  tname: "",
  enName: "",
  remark: "",
  status: 1
};
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "input", label: "专业类型名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "input", label: "英文名称", span: 12, prop: "enName", attrs: { placeholder: "请输入" } },
  { type: "input", label: "编码", span: 12, prop: "code", rules: [{ required: true, message: "请输入", trigger: "blur" }],attrs: { placeholder: "请输入", disabled: !isAdding.value } },
  { type: "input", label: "简码", span: 12, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "快捷码", span: 12, prop: "shortCode", attrs: { placeholder: "请输入"} },
  { type: "input", label: "说明", span: 12, prop: "remark", attrs: { placeholder: "请输入" } },
  { type: "switch", label: "启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } }
]);

// 列配置
const columns = [
  { prop: "tname", label: "专业类型名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "nameShort", label: "简码", minWidth: 100, showOverflowTooltip: true },
  { prop: "enName", label: "英文名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "status", label: "是否启用", width: 110 }
];

// 数据源
// 刷新左侧列表，保存场景可保留当前选中行
const refreshTable = async (reset = false, keepCurrentRow = false, targetId = "") => {
  await tableRef.value?.getList({ keyword: query.keyword }, reset);
  if (!keepCurrentRow || !targetId) return;
  const row = tableRef.value?.tableData?.find((item) => item.id == targetId);
  selectedRow.value = row || selectedRow.value;
  tableRef.value?.elTableRef?.setCurrentRow(row);
};

const onRowClick = async (row) => {
  formRef.value?.clearValidate?.();
  try {
    selectedRow.value = row;
    isAdding.value = false;
    Object.assign(form, row);
  } catch (e) {
    Object.assign(form, row);
  }
};

const handleResetForm = () => {
  formRef.value?.resetFields?.();
  Object.assign(form, emptyForm);
};

const handleSave = async () => {
  if (saveLoading.value) return;
  try {
    saveLoading.value = true;
    await formRef.value?.validate?.();
    const res = await zylxwh_save({ ...form });
    ElMessage.success("保存成功");
    isAdding.value = false;
    await refreshTable(false, true, res?.data?.id || selectedRow.value?.id || form.id);
  } catch (e) {
    console.error(e);
  } finally {
    saveLoading.value = false;
  }
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前专业类型？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await zylxwh_del({ ids: [selectedRow.value.id] });

    ElMessage.success("删除成功");
    refreshTable(true);
    selectedRow.value = null;
    isAdding.value = false;
  } catch (e) {}
};
const handleAdd = () => {
  formRef.value?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  isAdding.value = true;
  selectedRow.value = null;
  Object.assign(form, emptyForm);

};
const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    const status = enabled ? 1 : 0;
    const res = await zylxwh_changeStatus({ ids: [selectedRow.value.id], status });
    selectedRow.value.status = status;
    form.status = status;
    ElMessage.success("状态已更新");
    refreshTable();
  } catch (e) {}
};

watch(
  () => props.typeId,
  (val) => {
    currentTypeId.value = val;
    refreshTable(true);
    selectedRow.value = null;
    isAdding.value = false;
    Object.assign(form, emptyForm);
  }
);

onMounted(() => {
  refreshTable(true);
});
</script>

<style scoped></style>
