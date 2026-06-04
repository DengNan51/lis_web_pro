<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white">
    <div class="flex-1 flex overflow-hidden">
      <!-- 左侧 -->
      <div class="flex-1 h-full overflow-hidden border border-[#e5e6eb] rounded-md flex flex-col min-h-0 p-[12px]">
        <div class="flex items-center gap-2 mb-[12px]">
          <div class="flex gap-2">
            <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
            <!-- <el-button type="success" plain @click="handleEnable(true)" :disabled="!selectedRow || selectedRow.status === 1">启用</el-button> -->
            <el-button type="danger" plain @click="handleDeleteCurrent" :disabled="!selectedRow || !selectedRow.id">删除</el-button>
            <!-- <el-button type="warning" plain @click="handleEnable(false)" :disabled="!selectedRow || selectedRow.status === 0">停用</el-button> -->
          </div>
          <div class="ml-auto flex gap-2 items-center">
            <el-input class="w-[260px]" v-model="query.keyword" placeholder="采样管名称/简码" clearable @change="refreshTable(true)" />
          </div>
        </div>
        <div class="flex-1 min-h-0">
          <ShowTable ref="tableRef" class="flex-1" :columns="columns" :highlight-current-row="true" :pagination-is-show="true" :get-list-api="cygwh_getTableList" @handleCurrentChange="onRowClick">
            <template #color="{ row }">
              <div class="flex items-center gap-2">
                <div :style="{ width: '100%', height: '28px', background: row.color, borderRadius: '3px', border: '1px solid #e5e6eb' }"></div>
              </div>
            </template>
            <template #status="{ row }">
              <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? "启用" : "停用" }}</el-tag>
            </template>
          </ShowTable>
        </div>
      </div>

      <!-- 右侧 -->
      <div class="h-full w-[40vw] border border-[#e5e6eb] border-solid p-[12px] pb-[24px] border-l-[1px] border-l-[#f2f3f5]">
        <div class="flex items-center px-1 pb-3">
          <div class="flex-1 text-[#333] text-[14px] font-semibold">采样管详情</div>
          <div class="flex gap-2">
            <zy-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</zy-button>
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
import { cygwh_getTableList, cygwh_save, cygwh_changeStatus, cygwh_del, getFixedDictData } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/components/CustomForm/index.vue";
import { useDicts, useFixedDicts } from "@/hooks/useDicts";
const { fixedDicts } = useFixedDicts([
  "TubeTypeEnum" //采样管-试管类型
]);
const { dicts } = useDicts([
  "sample_type" //样本类型字典类型
]);
// 从父级传入当前树id（若父级未传，会使用内部存储）
const props = defineProps({ typeId: { type: [String, Number], default: "" } });

const currentTypeId = ref(props.typeId);

const query = reactive({ keyword: "" });
const tableRef = ref();
const pager = reactive({ page: 1, pageSize: 20, total: 0 }); // 兼容旧逻辑（不再直接使用）
const selectedRow = ref(null);
const isAdding = ref(false);

const formRef = ref();
const emptyForm = {
  id: "",
  tname: "",
  code: "", //编码
  nameShort: "", //简码
  shortCode: "", //快捷码
  unit: "",
  remark: "",
  tubeType: "",
  sampeVolume: "",
  minSampeVolume: "",
  tsort: null,
  color: "#FF4D4F",
  status: 1
};
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "input", label: "采样管名称", span: 12, prop: "tname", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "input", label: "编码", span: 12, prop: "code", rules: [{ required: true, message: "请输入", trigger: "blur" }],attrs: { placeholder: "请输入", disabled: !isAdding.value } },
  { type: "input", label: "简码", span: 12, prop: "nameShort", attrs: { placeholder: "自动生成", disabled: true } },
  { type: "input", label: "快捷码", span: 12, prop: "shortCode", attrs: { placeholder: "请输入"} },
  { type: "input", label: "单位", span: 12, prop: "unit", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "input", label: "说明", span: 12, prop: "remark", attrs: { placeholder: "请输入" } },
  { type: "select", label: "试管类型", span: 12, prop: "tubeType", labelKey: "name", valueKey: "value", attrs: { placeholder: "请选择", labelKey: "name", valueKey: "value" }, rules: [{ required: true, message: "请选择", trigger: "blur" }], options: fixedDicts.value.TubeTypeEnum },
  { type: "input", label: "采样量", span: 12, prop: "sampeVolume", rules: [{ required: false, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "input", label: "最小采样量", span: 12, prop: "minSampeVolume", rules: [{ required: false, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入" } },
  { type: "input", label: "显示序号", span: 12, prop: "tsort", attrs: { placeholder: "请输入", type: "number", max: 9999 } },
  { type: "color", label: "颜色", span: 12, prop: "color" },
  { type: "switch", label: "启用", span: 12, prop: "status", attrs: { activeValue: 1, inactiveValue: 0 } }
]);

// ShowTable 列配置
const columns = [
  { prop: "tname", label: "采样管名称", minWidth: 120, showOverflowTooltip: true },
  { prop: "nameShort", label: "简码", minWidth: 100, showOverflowTooltip: true },
  { prop: "sampeVolume", label: "采样量", minWidth: 100 },
  { prop: "minSampeVolume", label: "最小采样量", minWidth: 110 },
  { prop: "unit", label: "单位", width: 100 },
  { prop: "color", label: "颜色", width: 85 },
  { prop: "status", label: "是否启用", width: 110 }
];

// 刷新左侧列表，保存场景可保留当前选中行
const refreshTable = (reset = false, keepCurrentRow = false) => {
  if (!keepCurrentRow) {
    selectedRow.value = null;
  }
  isAdding.value = false;
  const currentRowId = selectedRow.value?.id;
  tableRef.value?.getList({ keyword: query.keyword }, reset).then(() => {
    if (!keepCurrentRow || !currentRowId) return;
    const row = tableRef.value?.tableData?.find((item) => item.id == currentRowId);
    tableRef.value?.elTableRef?.setCurrentRow(row);
  });
};

const onRowClick = async (row) => {
  formRef.value?.clearValidate?.();
  selectedRow.value = row;
  isAdding.value = false;
  Object.assign(form, row || {});
};

const handleAdd = () => {
  formRef.value?.clearValidate?.();
  // 取消表格高亮
  tableRef.value?.elTableRef?.setCurrentRow();
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

const handleResetForm = () => {
  formRef.value?.resetFields?.();
  Object.assign(form, emptyForm);
};

const handleSave = async () => {
  try {
    await formRef.value.validate();
    const payload = { ...form };
    // 保存前校验显示序号必须为数字
    if (payload.tsort || payload.tsort == 0) {
      const tsortText = String(payload.tsort).trim();
      if (isNaN(tsortText)) {
        ElMessage.warning("显示序号必须为数字");
        return;
      }
      payload.tsort = Number(tsortText);
      // 业务限制：显示序号最大值为 100
      if (payload.tsort > 100) {
        ElMessage.warning("显示序号最大值为100");
        return;
      }
    }
    const res = await cygwh_save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      isAdding.value = false;
      refreshTable(false, true);
    }
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前数据？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await cygwh_del({ ids: [selectedRow.value.id] });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
      selectedRow.value = null;
      isAdding.value = false;
    }
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    const status = enabled ? 1 : 0;
    const res = await cygwh_changeStatus({ ids: [selectedRow.value.id], status });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("状态已更新");
      selectedRow.value.status = status;
      form.status = status;
      refreshTable();
    }
  } catch (e) {}
};

// 允许父级动态修改树id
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

onMounted(async () => {
  refreshTable(true);
});
</script>

<style scoped lang="scss">
/* 已改用原子类（如 flex-1 flex overflow-hidden 等），此处保留占位以便后续按需补充页面特定样式 */
</style>
