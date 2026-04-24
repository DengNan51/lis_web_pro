<template>
  <div class="h-full flex flex-col min-h-0">
    <div class="mb-2 flex items-center">
      <el-button type="primary" :disabled="!hasSampleRows || !colsLoaded" @click="handleAdd">新增</el-button>
      <el-button type="success" :disabled="!hasSampleRows || !tableData.length" @click="handleSave">保存</el-button>
      <el-button type="danger" plain :disabled="!currentRow" @click="handleDelete">删除</el-button>
    </div>
    <el-table ref="tableRef" class="h-full" v-loading="loading" :data="tableData" border highlight-current-row @row-click="handleCurrentChange">
      <el-table-column v-for="col in tableColumns" :key="col.prop" :prop="col.prop" :label="col.label" :width="col.width" :min-width="col.minWidth" :align="col.align || 'left'">
        <template #default="{ row }">
          <template v-if="col.prop == 'status'">
            <ProcessStatusIcons :row="row" />
          </template>
          <template v-else-if="col.editorType && row.__editing">
            <el-input v-if="col.editorType == 'input'" v-model="row[col.prop]" />
            <searchSelectVal
              v-else-if="col.editorType == 'select' || col.editorType == 'multi-select'"
              v-model="row[col.prop]"
              :multiple="col.editorType == 'multi-select'"
              placeholder="请选择"
              :httpFn="() => getStaticSelectApi(col.options)"
              :includeKeyword="false"
              :defaults="col.options || []"
              label="label"
              value="value"
              @change="() => handleDynamicSelectChange(row)"
            />
          </template>
          <template v-else>
            <span>{{ formatCell(row[col.prop]) }}</span>
          </template>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { debounce } from "lodash-es";
import { ElMessage } from "element-plus";
import ProcessStatusIcons from "./ProcessStatusIcons.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { tab_column_property, tp_batchSave } from "@/api/server/ybjy/ybjy_right_wsw.js";

const emits = defineEmits(["refresh"]);
const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  sampleRows: {
    type: Array,
    default: () => []
  }
});

const processName = "涂片";
const tableType = "TP";
const loading = ref(false);
const tableData = ref([]);
const dynamicCols = ref([]);
const currentRow = ref(null);
const tableRef = ref(null);
const colsLoaded = ref(false);
const hasSampleRows = computed(() => Array.isArray(props.sampleRows) && props.sampleRows.length > 0);
const currentSampleId = computed(() => props.sampleRows?.[0]?.id);

// 新增后延迟设置当前高亮行，避免渲染时机导致高亮丢失
const setCurrentRowDebounced = debounce((row) => {
  tableRef.value?.setCurrentRow(row);
}, 300);

// 格式化表格单元格显示值
const formatCell = (val) => {
  if (Array.isArray(val)) return val.join(",");
  return val || "";
};

// 统一给 searchSelectVal 的静态下拉数据适配 httpFn
// 生成静态下拉接口（用于 searchSelectVal）
const getStaticSelectApi = async (options = []) => {
  return { code: 0, data: Array.isArray(options) ? options : [] };
};

// 后端列配置转前端列配置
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

// 把当前行按列规则标准化为可编辑结构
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

// 将输入值转成数字，空值按 0 处理
const toNumberOrZero = (val) => {
  const num = Number(val);
  return Number.isFinite(num) ? num : 0;
};

// 回填当前单元格已选中项（下拉组件需要）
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

// 联动处理动态下拉显示文本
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

// 确保当前行包含所有动态字段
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

// 组装保存接口 payload 的单行数据
const buildPayload = (row) => {
  // 提交前去掉前端编辑标记，并把多选数组还原为逗号字符串
  const { __editing, __origin, ...payload } = row;
  (editableCols.value || []).forEach((col) => {
    if (!col?.prop || col.editorType != "multi-select") return;
    payload[col.prop] = Array.isArray(row[col.prop]) ? row[col.prop].join(",") : row[col.prop];
  });
  // 保存接口按 applyId 提交，主键取“已选检验单”首条
  payload.applyId = payload.applyId || currentSampleId.value;
  delete payload.sampleId;
  if (!payload.alertLevel && payload.alertLevel != 0) payload.alertLevel = "0";
  delete payload.alertContent;
  payload.stainingProcess = processName;
  return payload;
};

// 每个类型独立加载列配置，后续接口差异直接在本文件改动
// 加载表头列配置
const loadCols = async () => {
  colsLoaded.value = false;
  if (!currentSampleId.value && currentSampleId.value != 0) {
    dynamicCols.value = [];
    colsLoaded.value = true;
    return;
  }
  try {
    const res = await tab_column_property({ tableType, sampleId: currentSampleId.value });
    const list = res?.code == 0 || res?.code == 200 ? res?.data || [] : [];
    dynamicCols.value = mapApiColsToUiCols(list);
  } catch (error) {
    dynamicCols.value = [];
  } finally {
    colsLoaded.value = true;
  }
};

// 加载表格数据（当前场景仅清空）
const loadRows = async () => {
  // 当前需求只做新增，不请求列表回显
  tableData.value = [];
  currentRow.value = null;
};

// 重新加载当前页数据
const reloadData = async () => {
  await loadCols();
  await loadRows();
};

watch(
  () => currentSampleId.value,
  async () => {
    // 检验单变化时，列配置和数据都重载
    await reloadData();
  },
  { immediate: true }
);

// 主表行点击选中
const handleCurrentChange = (row) => {
  currentRow.value = row;
};

// 新增一条可编辑记录
const handleAdd = () => {
  if (!hasSampleRows.value) {
    ElMessage.warning("请先勾选已选检验单");
    return;
  }
  const row = {
    applyId: currentSampleId.value,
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
  // 新增后默认选中当前行
  currentRow.value = row;
  // 新增后延迟高亮当前新增行
  setCurrentRowDebounced(row);
};

// 批量保存当前新增数据
const handleSave = async () => {
  if (!hasSampleRows.value) {
    ElMessage.warning("请先勾选已选检验单");
    return;
  }
  try {
    const sampleIds = props.sampleRows.map((item) => item?.id).filter((id) => id || id == 0);
    const smears = (tableData.value || []).map((row) => buildPayload(row));
    // 涂片批量新增：sampleIds + smears
    const payload = {
      sampleIds,
      smears
    };
    const res = await tp_batchSave(payload);
    if (res?.code == 0 || res?.code == 200) {
      // 保存成功后清空右侧内容
      tableData.value = [];
      currentRow.value = null;
      ElMessage.success("保存成功");
      emits("refresh");
      return;
    }
    ElMessage.warning(res?.message || "保存失败");
  } catch (error) {
    ElMessage.warning("保存失败");
  }
};

// 删除当前选中记录
const handleDelete = () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一行");
    return;
  }
  // 当前需求只维护前端新增行，删除无需请求接口
  tableData.value = tableData.value.filter((item) => item != currentRow.value);
  // 删除后默认选中最后一行
  const lastRow = tableData.value[tableData.value.length - 1] || null;
  currentRow.value = lastRow;
  setCurrentRowDebounced(lastRow);
  ElMessage.success("删除成功");
};
</script>

<style scoped lang="scss">
:deep(.searchSelect_temp_out) {
  width: 100%;
  min-width: 0;
}

:deep(.searchSelect_temp_out .el-select) {
  width: 100% !important;
  min-width: 0 !important;
}
</style>
