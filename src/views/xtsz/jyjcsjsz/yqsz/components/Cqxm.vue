<template>
  <div class="h-full flex flex-col">
    <div class="mb-2 flex justify-end items-center gap-2">
      <el-button type="danger" plain :disabled="!selection.length" @click="onDelete">删除</el-button>
      <el-button type="primary" @click="openDialog">关联项目</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tbl" :columns="columns" :get-list-api="getListApi" :is-show-selection="true" :pagination-is-show="true" :page-size="10" @handleSelectionChange="(rows) => (selection = rows || [])" />
    </div>
    <DialogGlxm ref="dlgRef" @success="tbl?.getList({}, true)" />
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { ElMessageBox, ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import DialogGlxm from "./Dialog_glxm.vue";
import {yqsz_yqxm_save,yqsz_yqxm_del,yqsz_yqxm_getTableList} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
const dlgRef = ref(null);
const props = defineProps({
  selectedId: { type: [String, Number], default: null },
  disabledDelete: { type: Boolean, default: false }
});

const tbl = ref(null);
const selection = ref([]);
const keyword = ref("");
const columns = [
  { type: "index", label: "序号", width: 70 },
  { prop: "itemCode", label: "项目编码", width: 120 },
  { prop: "itemName", label: "项目名称", minWidth: 160 },
  { prop: "channel", label: "通道号", width: 120 },
  { prop: "backupChannel", label: "备用通道号", width: 140 }
];

const getListApi = async (params) => {
  const USE_MOCK = true;
  const MOCK = Array.from({ length: 23 }).map((_, i) => ({ id: i + 1, itemName: `项目${i + 1}`, enName: `EN${i + 1}`, abbr: `AB${i + 1}`, unique: i % 2 ? "是" : "否" }));
  if (USE_MOCK) {
    const kw = (keyword.value || "").toLowerCase();
    const filtered = MOCK.filter((r) => !kw || r.itemName.toLowerCase().includes(kw) || r.enName.toLowerCase().includes(kw));
    const start = ((params?.currentPage || 1) - 1) * (params?.pageSize || 20);
    const records = filtered.slice(start, start + (params?.pageSize || 20));
    return { code: 200, data: { records, total: filtered.length } };
  }
  // TODO: 替换为真实接口，基于 props.selectedId 查询该组已关联项目
  return { code: 200, data: { records: [], total: 0 } };
};

const onDelete = async () => {
  if (!selection.value.length) return;
  await ElMessageBox.confirm(`确认删除选中的 ${selection.value.length} 条记录吗？`, "提示", { type: "warning" });
  const ids = new Set(selection.value.map((r) => r.id));
  tbl.value?.getList({}, true);
  selection.value = [];
  ElMessage.success("删除成功");
};

const openDialog = () => {
  dlgRef.value?.open();
};

defineExpose({});
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
