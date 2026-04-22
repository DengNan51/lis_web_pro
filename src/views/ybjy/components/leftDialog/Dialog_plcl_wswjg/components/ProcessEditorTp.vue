<template>
  <div class="h-full flex flex-col min-h-0">
    <div class="mb-2 flex items-center gap-2">
      <el-button type="primary" :disabled="!props.sampleRow" @click="handleAdd">新增</el-button>
      <el-button type="primary" :disabled="!currentRow" @click="handleEdit">编辑</el-button>
      <el-button type="success" :disabled="!props.sampleRow" @click="handleSave">保存</el-button>
      <el-button type="danger" plain :disabled="!currentRow" @click="handleDelete">删除</el-button>
    </div>
    <ShowTable class="h-full" v-loading="loading" :columns="tableColumns" :data="tableData" :pagination-is-show="false" :index-type="false" :highlight-current-row="true" @handleRowClick="handleCurrentChange">
      <template v-for="col in editableCols" :key="col.prop" #[col.prop]="{ row }">
        <template v-if="row.__editing">
          <el-input v-if="col.editorType == 'input'" v-model="row[col.prop]" />
          <el-select v-else-if="col.editorType == 'select'" v-model="row[col.prop]" clearable filterable allow-create default-first-option class="w-full">
            <el-option v-for="opt in col.options" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
          <el-select v-else v-model="row[col.prop]" multiple clearable filterable allow-create default-first-option class="w-full">
            <el-option v-for="opt in col.options" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </template>
        <template v-else>
          <span>{{ formatCell(row[col.prop]) }}</span>
        </template>
      </template>
    </ShowTable>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { tab_column_property, tp_delete, tp_list, tp_save } from "@/api/server/ybjy/ybjy_right_wsw.js";

const emits = defineEmits(["refresh"]);
const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  sampleRow: {
    type: Object,
    default: null
  }
});

const processName = "涂片";
const tableType = "TP";
const loading = ref(false);
const tableData = ref([]);
const dynamicCols = ref([]);
const currentRow = ref(null);
const columnLabels = ["染色方法", "染色判定", "涂片结果", "真菌涂片", "结核杆菌涂片"];
const statusMap = {
  1: "检验中",
  2: "检验确认",
  3: "初审",
  4: "审核"
};

const dynamicColMap = computed(() => {
  const map = {};
  (dynamicCols.value || []).forEach((col) => {
    map[col.label] = col;
  });
  return map;
});

const formatCell = (val) => {
  if (Array.isArray(val)) return val.join(",");
  return val || "";
};

const mapApiColsToUiCols = (apiCols = []) => {
  return (apiCols || [])
    .map((c) => {
      const prop = String(c?.property || "").trim();
      if (!prop) return null;
      const rawOptions = Array.isArray(c?.commonList) ? c.commonList : [];
      const options = rawOptions
        .map((o) => {
          const value = o?.result;
          if (!value && value != 0) return null;
          return { label: String(value), value: String(value) };
        })
        .filter(Boolean);
      const multiple = c?.multipliedResultFlag == 1 || c?.multipliedResultFlag == "1" || c?.multipliedResultFlag == true;
      const hasDefault = c?.defaultValue || c?.defaultValue == 0;
      const hasCommon = options.length > 0;
      let editorType = "input";
      if (hasDefault && hasCommon && !multiple) editorType = "select";
      if (hasDefault && hasCommon && multiple) editorType = "multi-select";
      if (!hasDefault && hasCommon && !multiple) editorType = "select";
      if (!hasDefault && hasCommon && multiple) editorType = "multi-select";
      return {
        prop,
        label: c?.columnName || prop,
        options,
        editorType,
        defaultValue: c?.defaultValue || c?.defaultValue == 0 ? String(c.defaultValue) : ""
      };
    })
    .filter(Boolean);
};

const tableColumns = computed(() => {
  const cols = [
    {
      prop: "status",
      label: "状态",
      minWidth: 90,
      format: (row) => statusMap[row.status] || row.status || ""
    },
    { prop: "stainingProcess", label: "染色过程", minWidth: 120 }
  ];
  columnLabels.forEach((label) => {
    const dynamicCol = dynamicColMap.value[label];
    if (!dynamicCol) return;
    cols.push({
      prop: dynamicCol.prop,
      label,
      minWidth: 140,
      editorType: dynamicCol.editorType,
      options: dynamicCol.options,
      defaultValue: dynamicCol.defaultValue
    });
  });
  cols.push({ prop: "examiner", label: "检验者", width: 120 });
  cols.push({ prop: "examineTime", label: "检验时间", width: 170 });
  return cols;
});

const editableCols = computed(() => {
  return (tableColumns.value || []).filter((col) => col.editorType);
});

const normalizeRowForEdit = (row) => {
  (editableCols.value || []).forEach((col) => {
    if (!col?.prop) return;
    if (col.editorType != "multi-select") {
      if (Array.isArray(row[col.prop])) row[col.prop] = row[col.prop].join(",");
      return;
    }
    if (Array.isArray(row[col.prop])) return;
    if (!row[col.prop]) {
      row[col.prop] = [];
      return;
    }
    row[col.prop] = String(row[col.prop])
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  });
};

const ensureRowFields = (row, useDefault) => {
  (editableCols.value || []).forEach((col) => {
    if (!col?.prop) return;
    if (row[col.prop] || row[col.prop] == 0) return;
    if (useDefault) {
      row[col.prop] = col.editorType == "multi-select" ? (col.defaultValue ? [col.defaultValue] : []) : col.defaultValue;
      return;
    }
    row[col.prop] = col.editorType == "multi-select" ? [] : "";
  });
};

const buildPayload = (row) => {
  const { __editing, ...payload } = row;
  (editableCols.value || []).forEach((col) => {
    if (!col?.prop || col.editorType != "multi-select") return;
    payload[col.prop] = Array.isArray(row[col.prop]) ? row[col.prop].join(",") : row[col.prop];
  });
  payload.sampleId = payload.sampleId || props.sampleRow?.id;
  payload.stainingProcess = processName;
  return payload;
};

// 每个类型独立加载列配置，后续接口差异直接在本文件改动
const loadCols = async () => {
  if (!props.sampleRow?.id) {
    dynamicCols.value = [];
    return;
  }
  try {
    const res = await tab_column_property({ tableType, sampleId: props.sampleRow.id });
    const list = res?.code == 0 || res?.code == 200 ? res?.data || [] : [];
    dynamicCols.value = mapApiColsToUiCols(list);
  } catch (error) {
    dynamicCols.value = [];
  }
};

const loadRows = async () => {
  if (!props.sampleRow?.id) {
    tableData.value = [];
    currentRow.value = null;
    return;
  }
  try {
    loading.value = true;
    const res = await tp_list({
      groupId: props.groupId || null,
      sampleId: props.sampleRow.id
    });
    if (res?.code == 0 || res?.code == 200) {
      const list = Array.isArray(res?.data) ? res.data : [];
      tableData.value = list.map((item) => {
        const row = { ...item, __editing: false };
        if (!row.stainingProcess) row.stainingProcess = processName;
        ensureRowFields(row, false);
        return row;
      });
      currentRow.value = tableData.value[0] || null;
      return;
    }
    tableData.value = [];
    currentRow.value = null;
  } catch (error) {
    tableData.value = [];
    currentRow.value = null;
  } finally {
    loading.value = false;
  }
};

const reloadData = async () => {
  await loadCols();
  await loadRows();
};

watch(
  () => props.sampleRow?.id,
  async () => {
    await reloadData();
  },
  { immediate: true }
);

const handleCurrentChange = (row) => {
  currentRow.value = row;
};

const handleAdd = () => {
  if (!props.sampleRow?.id) {
    ElMessage.warning("请先选择检验单");
    return;
  }
  const row = {
    sampleId: props.sampleRow.id,
    __editing: true,
    stainingProcess: processName
  };
  ensureRowFields(row, true);
  normalizeRowForEdit(row);
  tableData.value.push(row);
  currentRow.value = row;
};

const handleEdit = () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一行");
    return;
  }
  currentRow.value.__editing = true;
  normalizeRowForEdit(currentRow.value);
};

const handleSave = async () => {
  if (!props.sampleRow?.id) {
    ElMessage.warning("请先选择检验单");
    return;
  }
  try {
    const payload = (tableData.value || []).map((row) => buildPayload(row));
    const res = await tp_save(payload);
    if (res?.code == 0 || res?.code == 200) {
      ElMessage.success("保存成功");
      await reloadData();
      emits("refresh");
      return;
    }
    ElMessage.error(res?.message || "保存失败");
  } catch (error) {
    ElMessage.error("保存失败");
  }
};

const handleDelete = async () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一行");
    return;
  }
  try {
    await ElMessageBox.confirm(`确定删除当前${processName}结果吗？`, "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    if (currentRow.value.id) {
      const res = await tp_delete({ ids: [currentRow.value.id] });
      if (!(res?.code == 0 || res?.code == 200)) {
        ElMessage.error(res?.message || "删除失败");
        return;
      }
    }
    tableData.value = tableData.value.filter((item) => item != currentRow.value);
    currentRow.value = tableData.value[0] || null;
    ElMessage.success("删除成功");
  } catch (error) {}
};
</script>

<style scoped lang="scss"></style>
