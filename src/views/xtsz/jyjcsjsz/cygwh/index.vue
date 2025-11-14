<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="flex-1 h-full flex flex-col overflow-hidden page-wrap">
      <div class="flex-1 flex overflow-hidden content-wrap">
        <div class="flex-1 h-full overflow-hidden card column">
          <div class="toolbar">
            <div class="left">
              <el-button type="primary" @click="handleAdd" :icon="Plus">新增</el-button>
              <el-button type="success" plain @click="() => handleEnable(true)" :disabled="!selectedRow || selectedRow.enabled === true">启用</el-button>
              <el-button type="warning" plain @click="() => handleEnable(false)" :disabled="!selectedRow || selectedRow.enabled === false">停用</el-button>
            </div>
            <div class="right">
              <el-input v-model="query.keyword" placeholder="采样管名称/简称/简码" style="width: 260px" clearable @change="refreshTable(true)" />
            </div>
          </div>
          <div class="table-wrap" style="height: 100%; min-height: 0">
            <ShowTable
              ref="tableRef"
              class="flex-1"
              :columns="columns"
              :highlight-current-row="true"
              :pagination-is-show="true"
              :get-list-api="getListApi"
              @handleCurrentChange="onRowClick"
            >
              <template #color="{ row }">
                <div class="flex items-center gap-2">
                  <div :style="{ width: '16px', height: '16px', background: row.color, borderRadius: '3px', border: '1px solid #e5e6eb' }"></div>
                  <span>{{ row.color }}</span>
                </div>
              </template>
              <template #enabled="{ row }">
                <el-tag :type="row.enabled ? 'success' : 'danger'" size="small">{{ row.enabled ? '启用' : '停用' }}</el-tag>
              </template>
            </ShowTable>
          </div>
          <div class="card-footer"></div>
        </div>

        <div class="h-full right-pane">
          <div class="pane-header">
            <div class="title">采样管详情</div>
            <div class="actions">
              <el-button type="danger" @click="handleDeleteCurrent" :disabled="isAdding || !selectedRow || !selectedRow.id">删除</el-button>
              <el-button type="primary" @click="handleSave" :disabled="!(isAdding || (selectedRow && selectedRow.id))">保存</el-button>
            </div>
          </div>
          <template v-if="isAdding || (selectedRow && selectedRow.id)">
            <CustomForm ref="formRef" :form-data="form" :form-config="formConfig" />
          </template>
          <template v-else>
            <el-empty description="请选择左侧记录" />
          </template>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch, computed } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { Plus } from "@element-plus/icons-vue";
import { getTableList, detail, save, changeStatus, del } from "@/api/server/xtsz/jyjcsjsz/cygwh";
import ShowTable from "@/components/showTable/index.vue";
import CustomForm from "@/views/xtsz/zhgl/customForm.vue";
// 从父级传入当前树id（若父级未传，会使用内部存储）
const props = defineProps({ typeId: { type: [String, Number], default: "" } });

const currentTypeId = ref(props.typeId);

const query = reactive({ keyword: "" });
const tableRef = ref();
const tableData = ref([]); // 保留：供颜色/插槽等可能访问
const pager = reactive({ page: 1, pageSize: 20, total: 0 }); // 兼容旧逻辑（不再直接使用）
const selectedRow = ref(null);
const isAdding = ref(false);

const unitOptions = [
  { label: "ml", value: "ml" },
  { label: "L", value: "L" }
];

// mock 开关与数据
const USE_MOCK = true;
const MOCK_DATA = Array.from({ length: 37 }).map((_, i) => ({
  id: i + 1,
  name: `xx试管${i + 1}`,
  abbr: `X${i + 1}`,
  capacity: 3,
  minVolume: 1,
  unit: "ml",
  color: i % 3 === 0 ? "#F56C6C" : i % 3 === 1 ? "#67C23A" : "#409EFF",
  enabled: i % 2 === 0
}));

const formRef = ref();
const emptyForm = {
  id: "",
  name: "",
  abbr: "",
  nameShort: "",
  description: "",
  tubeType: "",
  sampleVolume: "",
  capacity: "",
  minVolume: "",
  unit: "",
  color: "#FF4D4F",
  orderNo: "",
  enabled: true
};
const form = reactive({ ...emptyForm });

const formConfig = computed(() => [
  { type: "input", label: "采样管名称", span: 12, prop: "name", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "简称", span: 12, prop: "abbr", attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "简码", span: 12, prop: "nameShort", attrs: { placeholder: "请输入内容" } },
  { type: "select", label: "单位", span: 12, prop: "unit", rules: [{ required: true, message: "请选择", trigger: "change" }], attrs: { placeholder: "请输入内容" }, options: unitOptions },
  { type: "input", label: "说明", span: 12, prop: "description", attrs: { placeholder: "请输入内容" } },
  {
    type: "select",
    label: "试管类型",
    span: 12,
    prop: "tubeType",
    rules: [{ required: true, message: "请选择", trigger: "change" }],
    options: [
      { label: "抗凝管", value: "抗凝管" },
      { label: "普通管", value: "普通管" }
    ]
  },
  { type: "input", label: "采样量", span: 12, prop: "sampleVolume", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "最小采样量", span: 12, prop: "minVolume", rules: [{ required: true, message: "请输入", trigger: "blur" }], attrs: { placeholder: "请输入内容" } },
  { type: "input", label: "序号", span: 12, prop: "orderNo", attrs: { placeholder: "请输入内容" } },
  { type: "color", label: "颜色", span: 12, prop: "color" },
  { type: "switch", label: "启用", span: 12, prop: "enabled" }
]);

// ShowTable 列配置
const columns = [
  { prop: "name", label: "采样容器名称", showOverflowTooltip: true },
  { prop: "abbr", label: "简称", width: 100, showOverflowTooltip: true },
  { prop: "capacity", label: "容积", width: 100 },
  { prop: "minVolume", label: "最小采样量", width: 110 },
  { prop: "unit", label: "单位", width: 100 },
  { prop: "color", label: "颜色", width: 120 },
  { prop: "enabled", label: "是否启用", width: 110 }
];

// ShowTable 数据源函数（兼容 mock 与接口）
const getListApi = async (params) => {
  const keyword = (params?.keyword || query.keyword || "").toLowerCase();
  if (USE_MOCK) {
    const filtered = MOCK_DATA.filter((r) => !keyword || r.name.toLowerCase().includes(keyword) || String(r.abbr).toLowerCase().includes(keyword));
    const start = ((params?.pageIndex || params?.pageNum || params?.currentPage || 1) - 1) * (params?.pageSize || 20);
    const end = start + (params?.pageSize || 20);
    const records = filtered.slice(start, end);
    // 也同步给旧 tableData/pager，方便其他逻辑使用
    tableData.value = records;
    pager.total = filtered.length;
    pager.page = params?.currentPage || params?.pageIndex || 1;
    pager.pageSize = params?.pageSize || 20;
    return { code: 200, data: { records, total: filtered.length } };
  }
  const res = await getTableList({
    keyword: query.keyword,
    typeId: currentTypeId.value,
    page: params?.currentPage || params?.pageIndex || 1,
    pageSize: params?.pageSize || 20
  });
  // 尝试同步给本地状态（非必须）
  const d = res?.data || {};
  const records = Array.isArray(d) ? d : d.records || d.list || d.rows || [];
  tableData.value = records;
  pager.total = typeof d.total === "number" ? d.total : res?.total || records.length;
  return res;
};

const refreshTable = (reset = false) => {
  tableRef.value?.getList({ keyword: query.keyword, typeId: currentTypeId.value }, reset);
};

// 旧 getTable 已被 ShowTable 取代

const onRowClick = async (row) => {
  try {
    selectedRow.value = row;
    isAdding.value = false;
    const res = await detail({ id: row.id });
    Object.assign(form, res?.data || {});
  } catch (e) {
    Object.assign(form, row);
  }
};

const handleAdd = () => {
  Object.assign(form, emptyForm);
  selectedRow.value = null;
  isAdding.value = true;
};

const handleResetForm = () => {
  Object.assign(form, emptyForm);
};

const handleSave = async () => {
  try {
    await formRef.value?.validate?.();
    const payload = { ...form, typeId: currentTypeId.value };
    const res = await save(payload);
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("保存成功");
      refreshTable();
    }
  } catch (e) {}
};

const handleDeleteCurrent = async () => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    await ElMessageBox.confirm("确认删除当前记录？", "提示", { type: "warning", confirmButtonText: "确定", cancelButtonText: "取消" });
    const res = await del({ id: selectedRow.value.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
      selectedRow.value = null;
      handleAdd();
    }
  } catch (e) {}
};

const handleEnable = async (enabled) => {
  if (!selectedRow.value || !selectedRow.value.id) return;
  try {
    const res = await changeStatus({ id: selectedRow.value.id, enabled });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("状态已更新");
      selectedRow.value.enabled = enabled;
      form.enabled = enabled;
      refreshTable();
    }
  } catch (e) {}
};

const handleDelete = async (row) => {
  try {
    const res = await del({ id: row.id });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refreshTable();
      if (form.id === row.id) handleAdd();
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

<style scoped>
/* 页面整体留白与背景 */
.page-wrap {
  background: #fff;
}
.toolbar {
  padding: 10px 12px;
  background: #f7f8fa;
  display: flex;
  align-items: center;
  gap: 8px;
}
.toolbar .left {
  display: flex;
  gap: 8px;
}
.toolbar .right {
  margin-left: auto;
  display: flex;
  gap: 8px;
  align-items: center;
}
.content-wrap {
  padding: 12px;
  gap: 12px;
}
.card {
  border: 1px solid #e5e6eb;
  border-radius: 6px;
}
.column {
  display: flex;
  flex-direction: column;
  min-height: 0;
}
.table-wrap {
  flex: 1;
  min-height: 0;
}
.card-footer {
  padding: 8px 12px;
  border-top: 1px solid #f0f0f0;
}
.right-pane {
  width: 35vw;
  border: 1px solid #e5e6eb;
  border-radius: 6px;
  padding: 12px;
  border-left: 2px solid #f2f3f5;
}
.pane-header {
  display: flex;
  align-items: center;
  padding: 6px 4px 12px;
}
.pane-header .title {
  flex: 1;
  color: #333;
  font-weight: 600;
}
.pane-header .actions {
  display: flex;
  gap: 8px;
}
</style>
