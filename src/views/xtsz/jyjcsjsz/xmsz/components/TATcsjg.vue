<template>
  <div class="h-full flex flex-col">
    <div class="mb-2 flex justify-end items-center gap-2">
      <el-button type="primary" @click="openConfig">超时类型配置</el-button>
      <el-button type="danger" plain :disabled="!selection.length" @click="onDelete">删除</el-button>
      <el-button type="primary" @click="addRow">新增</el-button>
    </div>
    <div class="flex-1 min-h-0">
      <ShowTable ref="tblRef" :columns="columns" :is-show-selection="true" :pagination-is-show="true" :page-size="10" @handleSelectionChange="onSelChange">
        <template #systemType="{ row }">
          <template v-if="row.__editing">
            <el-select v-model="row.type" class="w-[160px]" placeholder="请选择">
              <el-option v-for="opt in timeoutTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </template>
          <template v-else>
            {{ timeoutTypeOptions.find((o) => o.value === row.type)?.label || "-" }}
          </template>
        </template>

        <template #timeoutValue="{ row }">
          <template v-if="row.__editing">
            <el-input-number v-model="row.timeout" :min="0" :max="9999" controls-position="right" />
          </template>
          <template v-else>
            {{ row.timeout ?? "" }}
          </template>
        </template>

        <template #unit="{ row }">
          <template v-if="row.__editing">
            <el-select v-model="row.unit" class="w-[120px]">
              <el-option v-for="opt in unitOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
            </el-select>
          </template>
          <template v-else>
            {{ unitOptions.find((o) => o.value === row.unit)?.label || "" }}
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

        <template #enabled="{ row }">
          <template v-if="row.__editing">
            <el-switch v-model="row.enabled" />
          </template>
          <template v-else>
            {{ row.enabled ? "启用" : "停用" }}
          </template>
        </template>

        <template #action="{ row }">
          <template v-if="row.__editing">
            <el-button link type="primary" @click="saveRow(row)">保存</el-button>
            <el-button link type="danger" @click="cancelEdit(row)">取消</el-button>
          </template>
          <template v-else>
            <el-button link type="primary" @click="row.__editing = true">编辑</el-button>
          </template>
        </template>
      </ShowTable>
    </div>

    <DialogConfigTAT ref="dlgRef" @saved="onConfigSaved" />
  </div>
</template>

<script setup>
import { ref, reactive } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import DialogConfigTAT from "./Dialog_config_TAT.vue";

const tblRef = ref(null);
const dlgRef = ref(null);
const selection = ref([]);

const timeoutTypeOptions = ref([
  { label: "送检时间", value: "send" },
  { label: "分拣时间", value: "sort" },
  { label: "审核时间", value: "audit" }
]);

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
const dataSource = ref([
  { id: ++autoId, type: "send", timeout: 2, unit: "h", sampleType: "all", enabled: true },
  { id: ++autoId, type: "sort", timeout: null, unit: "h", sampleType: "all", enabled: false },
  { id: ++autoId, type: "audit", timeout: null, unit: "h", sampleType: "all", enabled: false }
]);

const columns = [
  { type: "index", label: "序号", width: 70 },
  { prop: "systemType", label: "超时类型", minWidth: 140, slot: true },
  { prop: "timeoutValue", label: "超时时间", minWidth: 120, slot: true },
  { prop: "unit", label: "单位", width: 120, slot: true },
  { prop: "sampleType", label: "样本类型", minWidth: 140, slot: true },
  { prop: "enabled", label: "是否启用", width: 120, slot: true },
  { prop: "action", label: "操作", width: 120, fixed: "right", slot: true }
];

const onSelChange = (rows) => (selection.value = rows || []);

const addRow = () => {
  tblRef.value.tableData.push({ id: ++autoId, type: "", timeout: null, unit: "h", sampleType: "all", enabled: true, __editing: true });
};

const cancelEdit = (row) => {
  if (!row.timeout && !row.type && row.id === autoId) {
    // 如果是刚新增且未填写直接移除
    const idx = dataSource.value.findIndex((r) => r.id === row.id);
    if (idx > -1) dataSource.value.splice(idx, 1);
    return;
  }
  row.__editing = false;
};

const saveRow = (row) => {
  if (!row.type) return ElMessage.warning("请选择超时类型");
  row.__editing = false;
  ElMessage.success("已保存");
};

const onDelete = async () => {
  if (!selection.value.length) return;
  try {
    await ElMessageBox.confirm(`确认删除选中的 ${selection.value.length} 条记录吗？`, "提示", { type: "warning" });
    const ids = new Set(selection.value.map((r) => r.id));
    dataSource.value = dataSource.value.filter((r) => !ids.has(r.id));
    selection.value = [];
    ElMessage.success("删除成功");
  } catch (e) {}
};

const openConfig = () => dlgRef.value?.open({ list: timeoutTypeOptions.value });
const onConfigSaved = (newTypes) => {
  // 更新类型下拉
  timeoutTypeOptions.value = newTypes;
};
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background: #fff;
}
</style>
