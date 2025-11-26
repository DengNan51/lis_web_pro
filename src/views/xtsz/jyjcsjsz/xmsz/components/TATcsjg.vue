<template>
  <div class="h-full flex flex-col">
    <div class="mb-2 flex justify-start items-center gap-2">
      <el-button type="primary" @click="addRow" :icon="Plus">新增</el-button>
      <el-button plain @click="openConfig">超时类型配置</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tblRef" :columns="columns" :is-show-selection="false" :pagination-is-show="true" :page-size="10" :get-list-api="getListApi">
        <template #configId="{ row }">
          <template v-if="row.__editing">
            <el-select v-model="row.configId" class="w-[160px]" placeholder="请选择">
              <el-option v-for="opt in timeoutTypeOptions" :key="opt.id" :label="opt.tname" :value="opt.id" />
            </el-select>
          </template>
          <template v-else>
            {{ timeoutTypeOptions.find((o) => o.id === row.configId)?.tname || "-" }}
          </template>
        </template>

        <template #timeoutPeriod="{ row }">
          <template v-if="row.__editing">
            <el-input v-model="row.timeoutPeriod" />
          </template>
          <template v-else>
            {{ row.timeoutPeriod ?? "" }}
          </template>
        </template>

        <template #timeoutUnit="{ row }">
          <template v-if="row.__editing">
            <el-select v-model="row.timeoutUnit" class="w-[120px]">
              <el-option v-for="opt in unitOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </template>
          <template v-else>
            {{ unitOptions.find((o) => o.value === row.timeoutUnit)?.label || "" }}
          </template>
        </template>

        <template #sampleType="{ row }">
          <template v-if="row.__editing">
            <el-select v-model="row.sampleType" class="w-[140px]">
              <el-option v-for="opt in sampleTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </template>
          <template v-else>
            {{ sampleTypeOptions.find((o) => o.value === row.sampleType)?.label || "" }}
          </template>
        </template>

        <template #status="{ row }">
          <template v-if="row.__editing">
            <el-switch v-model="row.status" />
          </template>
          <template v-else>
            {{ row.status == 1 ? "启用" : "停用" }}
          </template>
        </template>

        <template #action="{ row }">
          <template v-if="row.__editing">
            <el-button link type="primary" @click="saveRow(row)">保存</el-button>
            <el-button link type="danger" @click="cancelEdit(row)">取消</el-button>
          </template>
          <template v-else>
            <el-button link type="primary" @click="startEdit(row)">编辑</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
          </template>
        </template>
      </ShowTable>
    </div>

    <DialogConfigTAT ref="dlgRef" @save="onConfigSaved" :selectedId="props.selectedId" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import DialogConfigTAT from "./Dialog_config_TAT.vue";
import { Plus } from "@element-plus/icons-vue";
import { xmsz_tatcsjg_getTableList, xmsz_tatcsjg_save, xmsz_tatcsjg_del, xmsz_tatcsjg_config_getTableList } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz";
const props = defineProps({ selectedId: { type: [String, Number], default: null } });
const tblRef = ref(null);
const dlgRef = ref(null);
let editingFlag = ref(false);

const timeoutTypeOptions = ref([]);

const unitOptions = [
  { label: "小时", value: "h" },
  { label: "分钟", value: "m" }
];

const sampleTypeOptions = [
  { label: "全部", value: "all" },
  { label: "血清", value: "serum" },
  { label: "血浆", value: "plasma" },
  { label: "尿液", value: "urine" }
];

let autoId = 0;

const columns = [
  { prop: "configId", label: "超时类型", minWidth: 160, slot: true },
  { prop: "timeoutPeriod", label: "超时时间", minWidth: 140, slot: true },
  { prop: "timeoutUnit", label: "单位", width: 120, slot: true },
  { prop: "sampleType", label: "样本类型", minWidth: 140, slot: true },
  { prop: "status", label: "是否启用", width: 100, slot: true },
  { prop: "action", label: "操作", width: 120, fixed: "right", slot: true }
];

const getListApi = async (params) => {
  const pageNum = params?.currentPage || 1;
  const pageSize = params?.pageSize || 10;
  const itemId = props.selectedId;
  const keyword = "";
  const res = await xmsz_tatcsjg_getTableList({ pageNum, pageSize, keyword, itemId });
  return res;
};

const refresh = (reset = false) => tblRef.value?.getList({}, reset);

const addRow = () => {
  // 仅允许一行处于编辑
  const hasEditing = (tblRef.value?.tableData || []).some((r) => r.__editing);
  if (hasEditing) return ElMessage.warning("存在未保存行数据，请先保存");
  const newRow = { id: `tmp_${++autoId}`, type: "", timeout: null, unit: "h", sampleType: "all", enabled: true, __editing: true, __isNew: true };
  // 插到当前页首行
  tblRef.value.tableData = [newRow, ...(tblRef.value.tableData || [])];
};

const cancelEdit = (row) => {
  if (row.__isNew) {
    const list = tblRef.value.tableData || [];
    const idx = list.findIndex((r) => r.id === row.id);
    if (idx > -1) list.splice(idx, 1);
    tblRef.value.tableData = [...list];
    return;
  }
  row.__editing = false;
};

const saveRow = async (row) => {
  if (!row.configId) return ElMessage.warning("请选择超时类型");
  const res = await xmsz_tatcsjg_save({
    ...row,
    itemId: props.selectedId
  });
  if (res?.code === 0 || res?.code === 200) {
    ElMessage.success("保存成功");
    refresh(true);
  }
};

const onDelete = async (row) => {
  try {
    await ElMessageBox.confirm("确认删除该行记录吗？", "提示", { type: "warning" });
    const ids = [row.id];
    const res = await xmsz_tatcsjg_del({ ids });
    if (res?.code === 0 || res?.code === 200) {
      ElMessage.success("删除成功");
      refresh();
    }
  } catch (e) {}
};

const startEdit = (row) => {
  const hasEditing = (tblRef.value?.tableData || []).some((r) => r.__editing);
  if (hasEditing) return ElMessage.warning("存在未保存行数据，请先保存");
  row.__editing = true;
};

const openConfig = () => dlgRef.value?.open({ list: timeoutTypeOptions.value });
const onConfigSaved = () => {
  getConfigList();
  refresh();
};
const getConfigList = async () => {
  const res = await xmsz_tatcsjg_config_getTableList({ pageNum: 1, pageSize: 999, itemId: props.selectedId });
  timeoutTypeOptions.value = res?.data?.records || [];
};
onMounted(async () => {
  getConfigList();
});
watch(
  () => props.selectedId,
  () => {
    getConfigList();
    refresh();
  }
);
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
