<template>
  <div class="h-full flex flex-col min-h-0">
    <div class="mb-2 flex items-center gap-2">
      <el-button type="primary" :disabled="!props.sampleRow" @click="handleAdd">新增</el-button>
      <el-button v-if="!currentRow?.__editing" type="primary" :disabled="!currentRow" @click="handleEdit">编辑</el-button>
      <el-button v-else :disabled="!currentRow" @click="handleCancelEdit">取消</el-button>
      <el-button type="success" :disabled="!props.sampleRow" @click="handleSave">保存</el-button>
      <el-button type="danger" plain :disabled="!currentRow" @click="handleDelete">删除</el-button>
    </div>
    <ShowTable ref="tableRef" class="h-full" v-loading="loading" :columns="tableColumns" :data="tableData" :pagination-is-show="false" :index-type="false" :highlight-current-row="true" @handleRowClick="handleCurrentChange">
      <template #status="{ row }">
        <ProcessStatusIcons :row="row" />
      </template>
      <template v-for="col in editableCols" :key="col.prop" #[col.prop]="{ row }">
        <template v-if="row.__editing">
          <el-input v-if="col.editorType == 'input'" v-model="row[col.prop]" />
          <el-select v-else-if="col.editorType == 'select'" v-model="row[col.prop]" clearable filterable allow-create default-first-option class="w-full" @change="() => handleDynamicSelectChange(row)">
            <el-option v-for="opt in col.options" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
          <el-select v-else v-model="row[col.prop]" multiple clearable filterable allow-create default-first-option class="w-full" @change="() => handleDynamicSelectChange(row)">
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
import { computed, nextTick, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import ProcessStatusIcons from "./ProcessStatusIcons.vue";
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
const tableRef = ref(null);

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
          return { label: String(value), value: String(value), warnLevel: o?.warnLevel };
        })
        .filter(Boolean);
      const multiple = c?.multipliedResultFlag == 1 || c?.multipliedResultFlag == "1" || c?.multipliedResultFlag == true;
      const hasDefault = c?.defaultValue || c?.defaultValue == 0;
      const hasCommon = options.length > 0;
      // 编辑器类型规则：有候选项就用 select；多值字段用 multi-select；否则 input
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
  // 基础列 + 动态检验结果列 + 末尾固定列
  const cols = [
    {
      prop: "status",
      label: "状态",
      width: 90,
      align: "center"
    },
    { prop: "stainingProcess", label: "染色过程", minWidth: 120 }
  ];
  // 动态列按接口返回顺序展示
  (dynamicCols.value || []).forEach((dynamicCol) => {
    cols.push({
      prop: dynamicCol.prop,
      label: dynamicCol.label,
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
  // 切换为编辑态时统一字段结构：单选/输入为字符串，多选为数组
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

const toNumberOrZero = (val) => {
  const num = Number(val);
  return Number.isFinite(num) ? num : 0;
};

const getSelectedOptionsForCol = (row, col) => {
  const value = row?.[col?.prop];
  if (!value && value != 0) return [];
  const values = Array.isArray(value) ? value : [value];
  const options = Array.isArray(col?.options) ? col.options : [];
  return values
    .map((item) => {
      const current = String(item);
      return options.find((opt) => String(opt?.value) == current || String(opt?.label) == current) || null;
    })
    .filter(Boolean);
};

const handleDynamicSelectChange = (row) => {
  if (!row) return;
  let maxWarnLevel = 0;
  const alertContent = [];
  (editableCols.value || []).forEach((col) => {
    if (!col?.prop || col.editorType == "input") return;
    const selectedOptions = getSelectedOptionsForCol(row, col);
    selectedOptions.forEach((opt) => {
      const warnLevel = toNumberOrZero(opt?.warnLevel);
      maxWarnLevel = Math.max(maxWarnLevel, warnLevel);
      if (warnLevel == 3) {
        alertContent.push({
          columnName: col.label || col.prop,
          result: opt?.value || opt?.label
        });
      }
    });
  });
  row.alertLevel = String(maxWarnLevel);
  row.alertContent = alertContent;
};

const ensureRowFields = (row, useDefault) => {
  // 保证每行都具备动态字段，避免表格渲染和保存时缺字段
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
  // 提交前去掉前端编辑标记，并把多选数组还原为逗号字符串
  const { __editing, __origin, ...payload } = row;
  (editableCols.value || []).forEach((col) => {
    if (!col?.prop || col.editorType != "multi-select") return;
    payload[col.prop] = Array.isArray(row[col.prop]) ? row[col.prop].join(",") : row[col.prop];
  });
  // 保存接口按 applyId 提交，sampleRow.id 就是当前检验单主键
  payload.applyId = payload.applyId || props.sampleRow?.id;
  delete payload.sampleId;
  if (!payload.alertLevel && payload.alertLevel != 0) payload.alertLevel = "0";
  if (!Array.isArray(payload.alertContent)) payload.alertContent = [];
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
        // 历史数据兜底：接口未返回染色过程时，统一补成当前工艺名
        if (!row.stainingProcess) row.stainingProcess = processName;
        if (!row.applyId) row.applyId = props.sampleRow?.id;
        ensureRowFields(row, false);
        return row;
      });
      // 列表加载后不默认选中首行，交给用户手动选择
      currentRow.value = null;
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
    // 检验单变化时，列配置和数据都重载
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
    applyId: props.sampleRow.id,
    __editing: true,
    stainingProcess: processName,
    alertLevel: "0",
    alertContent: []
  };
  // 新增默认进入编辑态，并按列规则初始化字段
  ensureRowFields(row, true);
  normalizeRowForEdit(row);
  handleDynamicSelectChange(row);
  tableData.value.push(row);
  currentRow.value = row;
  nextTick(() => {
    // 新增后同步表格当前行高亮，只选中新增行
    tableRef.value?.elTableRef?.setCurrentRow(row);
  });
};

const handleEdit = () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一行");
    return;
  }
  // 进入编辑态前先记录快照，取消时直接回退当前行
  currentRow.value.__origin = JSON.parse(JSON.stringify(currentRow.value));
  currentRow.value.__editing = true;
  normalizeRowForEdit(currentRow.value);
};

const handleCancelEdit = () => {
  if (!currentRow.value) return;
  if (!currentRow.value.id) {
    tableData.value = tableData.value.filter((item) => item != currentRow.value);
    // 取消新增行后不默认选中首行
    currentRow.value = null;
    return;
  }
  if (currentRow.value.__origin) {
    Object.assign(currentRow.value, currentRow.value.__origin);
  }
  delete currentRow.value.__origin;
  currentRow.value.__editing = false;
};

const handleSave = async () => {
  if (!props.sampleRow?.id) {
    ElMessage.warning("请先选择检验单");
    return;
  }
  try {
    // 当前表格整表提交，后端统一处理新增/编辑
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
      // 已入库数据走接口删除；未保存行只删前端列表
      const res = await tp_delete({ ids: [currentRow.value.id] });
      if (!(res?.code == 0 || res?.code == 200)) {
        ElMessage.error(res?.message || "删除失败");
        return;
      }
    }
    tableData.value = tableData.value.filter((item) => item != currentRow.value);
    // 删除后不默认选中首行
    currentRow.value = null;
    ElMessage.success("删除成功");
  } catch (error) {}
};
</script>

<style scoped lang="scss"></style>
