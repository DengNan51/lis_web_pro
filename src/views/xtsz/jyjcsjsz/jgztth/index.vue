<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧：表格 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button> -->
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
            <!-- <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button> -->
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="名称/缩写/简码" clearable @change="refreshTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
            <template #color="{ row }">
              <div :style="{ width: '100%', height: '22px', background: row.color, borderRadius: '3px', border: '1px solid #e5e6eb' }"></div>
            </template>
            <template #status="{ row }">
              <el-tag :type="Number(row.status) === 1 ? 'success' : 'danger'" size="small">{{ Number(row.status) === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧：详情表单 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] rounded-md p-3 pb-[30px] border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">药敏结果状态详情</div>
          <div class="flex gap-2">
            <zy-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</zy-button>
          </div>
        </div>
        <template v-if="isAdding || (selectedRow && selectedRow.id)">
          <el-scrollbar>
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" label-width="120px">
              <template #color>
                <el-color-picker v-model="form.color" show-alpha />
              </template>
            </CustomForm>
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
import { jgztth_getTableList, jgztth_save, jgztth_changeStatus, jgztth_del } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { dicts } = useDicts([
  "result_status" //字典类型
]);
// 父级可传入树 id
const props = defineProps({ typeId: { type: [String, Number], default: "" } });
const currentTypeId = ref(props.typeId);

const query = reactive({ keyword: "" });
const tableRef = ref();
const pager = reactive({ page: 1, pageSize: 20, total: 0 });
const selectedRow = ref(null);
const isAdding = ref(false);

const isOk = (code) => code === 0 || code === 200;

const dictTypeOptions = [{ label: "药敏结果状态", value: "药敏结果状态" }];

// 去除 mock，使用真实接口

const formRef = ref();
const emptyForm = {
  id: "",
  tname: "",
  code: "",
  nameShort: "",
  showName: "",
  userCode: "",
  dictType: "",
  color: "#E6A23C",
  remark: "",
  status: 1,
  isDelete: 0,
  createByName: "",
  createById: "",
  updateByName: "",
  updateById: ""
};
const form = reactive({ ...emptyForm });

// 表单配置（颜色用 slot 渲染）
const formConfig = computed(() => [
  { type: "input", label: "状态名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }] },
  { type: "input", label: "状态编码", span: 12, prop: "code", attrs: { disabled: Boolean(form.id) } },
  // { type: "input", label: "简称", span: 12, prop: "nameShort" },
  { type: "input", label: "显示状态名称", span: 12, prop: "showName" },
  { type: "select", label: "字典类型", span: 12, prop: "dictType", options: dicts.value.result_status, attrs: { placeholder: "请选择", valueKey: "value", labelKey: "name" }, rules: [{ required: true, message: "请选择字典类型", trigger: "blur" }] },
  { type: "slot", label: "颜色", span: 12, prop: "color" },
  // { type: "input", label: "用户编码", span: 12, prop: "userCode" },
  { type: "input", label: "备注", span: 24, prop: "remark" },
  { type: "switch", label: "启用", span: 12, prop: "status", attrs: { "active-value": 1, "inactive-value": 0 } }
]);

// 表格列
const columns = [
  { prop: "dictTypeName", label: "字典类型", width: 120 },
  { prop: "tname", label: "状态名称", minWidth: 140, showOverflowTooltip: true },
  { prop: "code", label: "状态编码", width: 100 },
  // { prop: "nameShort", label: "简称", width: 100 },
  { prop: "showName", label: "显示状态名称", width: 100 },
  { prop: "color", label: "颜色", width: 90 },
  { prop: "remark", label: "备注", width: 90 },
  { prop: "status", label: "是否启用", width: 100 }
];

// 数据源（ShowTable）
const getListApi = async (params) => {
  const pageNum = params?.pageNum || params?.currentPage || pager.page || 1;
  const pageSize = params?.pageSize || pager.pageSize || 20;
  const payload = { pageNum, pageSize, offset: 0, keyword: query.keyword || "" };
  const res = await jgztth_getTableList(payload);
  const list = res?.data?.records || [];
  pager.total = res?.data?.total || 0;
  pager.page = pageNum;
  pager.pageSize = pageSize;
  return { code: res?.code ?? 200, data: { records: list, total: pager.total } };
};

// 刷新左侧列表，保存场景可保留当前选中行
const refreshTable = async (reset = false, keepCurrentRow = false, targetId = "") => {
  await tableRef.value?.getList({ keyword: query.keyword }, reset);
  if (!keepCurrentRow || !targetId) {
    selectedRow.value = null;
    return;
  }
  const row = tableRef.value?.tableData?.find((item) => item.id == targetId);
  selectedRow.value = row || selectedRow.value;
  tableRef.value?.elTableRef?.setCurrentRow(row);
};

const onRowClick = async (row) => {
  if (!row) return;
  formRef.value?.clearValidate?.();
  selectedRow.value = row;
  isAdding.value = false;
  Object.assign(form, { ...emptyForm, ...row });
};

const handleAdd = () => {
  formRef.value?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

const handleSave = async () => {
  try {
    await formRef.value?.validate?.();
    const res = await jgztth_save({ ...form });
    if (isOk(res?.code)) {
      ElMessage.success("保存成功");
      isAdding.value = false;
      await refreshTable(true, true, selectedRow.value?.id || form.id || res?.data?.id);
    }
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await jgztth_del({ ids: [selectedRow.value.id] });
    if (isOk(res?.code)) {
      ElMessage.success("删除成功");
      selectedRow.value = null;
      isAdding.value = false;
      refreshTable(true);
    }
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    const res = await jgztth_changeStatus({ ids: [selectedRow.value.id], status: enabled ? 1 : 0 });
    if (isOk(res?.code)) {
      selectedRow.value.status = enabled ? 1 : 0;
      form.status = enabled ? 1 : 0;
      ElMessage.success("状态已更新");
      refreshTable();
    }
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

<style scoped lang="scss">
/* 页面主要使用原子类控制布局，保留样式占位以便按需扩展 */
</style>
