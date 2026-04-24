<template>
  <div class="h-full flex flex-col min-h-0">
    <div class="mb-2 flex items-center">
      <el-button type="primary" :disabled="!hasSampleRows || !colsLoaded" @click="handleAdd">新增</el-button>
      <el-button type="success" :disabled="!hasSampleRows || !tableData.length" @click="handleSave">保存</el-button>
      <el-button type="danger" plain :disabled="!currentRow" @click="handleDelete">删除</el-button>
    </div>
    <div class="flex-1 min-h-0 flex flex-col gap-3">
      <el-table ref="tableRef" class="flex-1" v-loading="loading" :data="tableData" border highlight-current-row @row-click="handleCurrentChange">
        <el-table-column v-for="col in tableColumns" :key="col.prop" :prop="col.prop" :label="col.label" :width="col.width" :min-width="col.minWidth" :align="col.align || 'left'">
          <template #default="{ row }">
            <template v-if="col.prop == 'status'">
              <ProcessStatusIcons :row="row" />
            </template>
            <template v-else-if="col.prop == 'mediumCode' && row.__editing">
              <searchSelectVal
                v-model="row.mediumId"
                placeholder="请选择"
                :httpFn="getPyjSelectApi"
                :sendData="{ status: 1 }"
                label="mediumName"
                value="mediumId"
                :includeKeyword="false"
                :defaults="pyjList"
                @change="(value, item) => handleMediumChange(value, row, item)"
              />
            </template>
            <template v-else-if="col.editorType && row.__editing">
              <el-input v-if="getEditorType(row, col) == 'input'" v-model="row[col.prop]" />
              <searchSelectVal
                v-else-if="getEditorType(row, col) == 'select'"
                v-model="row[col.prop]"
                :multiple="getSelectMultiple(row, col)"
                placeholder="请选择"
                :httpFn="() => getStaticSelectApi(col.options)"
                :includeKeyword="false"
                :defaults="col.options || []"
                label="label"
                value="value"
                @change="() => handleDynamicSelectChange(row, editableCols)"
              />
            </template>
            <template v-else>
              <span v-if="col.prop == 'mediumCode'">{{ row.mediumName || "-" }}</span>
              <span v-else>{{ formatCell(row[col.prop]) }}</span>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <div class="flex items-center justify-between">
        <div class="text-[15px] font-semibold">培养观察</div>
        <div class="flex items-center gap-2">
          <el-button type="primary" :disabled="!currentRow" @click="handleCultureAdd">新增</el-button>
          <el-button type="danger" plain :disabled="!cultureCurrentRow" @click="handleCultureDelete">删除</el-button>
        </div>
      </div>
      <div class="flex-1 flex flex-col gap-2">
        <el-table ref="cultureTableRef" class="flex-1" :data="currentCultureRows" border highlight-current-row @row-click="handleCultureCurrentChange">
          <el-table-column v-for="col in cultureTableColumns" :key="col.prop" :prop="col.prop" :label="col.label" :width="col.width" :min-width="col.minWidth" :align="col.align || 'left'">
            <template #default="{ row }">
              <template v-if="col.prop == 'status'">
                <ProcessStatusIcons :row="row" />
              </template>
              <template v-else-if="col.editorType && row.__editing">
                <el-input v-if="getEditorType(row, col) == 'input'" v-model="row[col.prop]" />
                <searchSelectVal
                  v-else-if="getEditorType(row, col) == 'select'"
                  v-model="row[col.prop]"
                  :multiple="getSelectMultiple(row, col)"
                  placeholder="请选择"
                  :httpFn="() => getStaticSelectApi(col.options)"
                  :includeKeyword="false"
                  :defaults="col.options || []"
                  label="label"
                  value="value"
                  @change="() => handleDynamicSelectChange(row, cultureEditableCols)"
                />
              </template>
              <template v-else>
                <span>{{ formatCell(row[col.prop]) }}</span>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { debounce } from "lodash-es";
import { ElMessage } from "element-plus";
import ProcessStatusIcons from "./ProcessStatusIcons.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { tab_column_property, jz_pubCulture_list, jz_batchSave } from "@/api/server/ybjy/ybjy_right_wsw.js";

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

const tableType = "JZ";
const cultureTableType = "PY";
const loading = ref(false);
const tableData = ref([]);
const dynamicCols = ref([]);
const cultureDynamicCols = ref([]);
const pyjList = ref([]);
const currentRow = ref(null);
const cultureCurrentRow = ref(null);
const tableRef = ref(null);
const cultureTableRef = ref(null);
const colsLoaded = ref(false);
// 新增后延迟设置主表高亮行，避免渲染时机导致高亮丢失
const setMainCurrentRowDebounced = debounce((row) => {
  tableRef.value?.setCurrentRow(row);
}, 300);

// 新增后延迟设置子表高亮行，避免渲染时机导致高亮丢失
const setCultureCurrentRowDebounced = debounce((row) => {
  cultureTableRef.value?.setCurrentRow(row);
}, 300);

const hasSampleRows = computed(() => Array.isArray(props.sampleRows) && props.sampleRows.length > 0);
const currentSampleId = computed(() => props.sampleRows?.[0]?.id);
const currentCultureRows = computed(() => {
  if (!currentRow.value || !Array.isArray(currentRow.value.cultureRows)) return [];
  return currentRow.value.cultureRows;
});

// 格式化表格单元格显示值
const formatCell = (val) => {
  if (Array.isArray(val)) return val.join(",");
  return val || "";
};

// 逗号字符串转数组
const splitCommaString = (val) => {
  if (!val) return [];
  return String(val)
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x);
};

// 数组转逗号字符串
const joinToCommaString = (val) => {
  if (Array.isArray(val)) return val.filter((x) => x).join(",");
  return val || "";
};

// 获取列对应编辑器类型
const getEditorType = (row, col) => {
  if (typeof col?.editorType == "function") return col.editorType(row);
  return col?.editorType || "input";
};

// 判断下拉列是否多选
const getSelectMultiple = (row, col) => {
  if (typeof col?.multiple == "function") return !!col.multiple(row);
  return !!col?.multiple;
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
      const type = Number(c?.type);
      const isSelect = type == 1;
      const rawOptions = Array.isArray(c?.commonList) ? c.commonList : [];
      const options = rawOptions
        .map((o) => {
          const value = o?.result;
          if (!value && value != 0) return null;
          return { label: String(value), value: String(value), warnLevel: o?.warnLevel };
        })
        .filter(Boolean);
      const multiple = c?.multipliedResultFlag == 1 || c?.multipliedResultFlag == "1" || c?.multipliedResultFlag == true;
      return {
        prop,
        label: c?.columnName || prop,
        options,
        editorType: () => (isSelect ? "select" : "input"),
        multiple,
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
      width: 90,
      align: "center"
    },
    { prop: "mediumCode", label: "培养基", minWidth: 120 }
  ];
  // 动态列按接口返回顺序展示
  (dynamicCols.value || []).forEach((dynamicCol) => {
    cols.push({
      prop: dynamicCol.prop,
      label: dynamicCol.label,
      minWidth: 140,
      editorType: dynamicCol.editorType,
      multiple: dynamicCol.multiple,
      options: dynamicCol.options,
      defaultValue: dynamicCol.defaultValue
    });
  });
  // 与参考页接种表一致：末尾固定展示检验者和检验时间
  cols.push({ prop: "updateByName", label: "检验者", width: 120 });
  cols.push({ prop: "examineTime", label: "检验时间", width: 170 });
  return cols;
});

const editableCols = computed(() => {
  return (tableColumns.value || []).filter((col) => col.editorType);
});

const cultureTableColumns = computed(() => {
  const cols = [
    {
      prop: "status",
      label: "状态",
      width: 90,
      align: "center"
    }
  ];
  (cultureDynamicCols.value || []).forEach((dynamicCol) => {
    cols.push({
      prop: dynamicCol.prop,
      label: dynamicCol.label,
      minWidth: 160,
      editorType: dynamicCol.editorType,
      multiple: dynamicCol.multiple,
      options: dynamicCol.options,
      defaultValue: dynamicCol.defaultValue
    });
  });
  return cols;
});

const cultureEditableCols = computed(() => {
  return (cultureTableColumns.value || []).filter((col) => col.editorType);
});

// 按列规则标准化当前行可编辑值
const normalizeRowForEdit = (row, cols) => {
  (cols || []).forEach((col) => {
    if (!col?.prop) return;
    const isSelect = getEditorType(row, col) == "select";
    const isMultiple = getSelectMultiple(row, col);
    if (!isSelect || !isMultiple) return;
    if (Array.isArray(row[col.prop])) return;
    row[col.prop] = splitCommaString(row[col.prop]);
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
const handleDynamicSelectChange = (row, cols) => {
  if (!row) return;
  let maxWarnLevel = 0;
  const alertContent = [];
  (cols || []).forEach((col) => {
    if (!col?.prop) return;
    if (getEditorType(row, col) != "select") return;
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
const ensureRowFields = (row, cols, useDefault) => {
  (cols || []).forEach((col) => {
    if (!col?.prop) return;
    if (row[col.prop] || row[col.prop] == 0) return;
    const isSelect = getEditorType(row, col) == "select";
    const isMultiple = getSelectMultiple(row, col);
    if (useDefault) {
      row[col.prop] = isSelect && isMultiple ? splitCommaString(col.defaultValue) : col.defaultValue;
      return;
    }
    row[col.prop] = isSelect && isMultiple ? [] : "";
  });
};

// 组装接种主表保存 payload 的单行数据
const buildPayload = (row, cols) => {
  const { __editing, __origin, ...payload } = row;
  (cols || []).forEach((col) => {
    if (!col?.prop) return;
    if (!getSelectMultiple(row, col)) return;
    payload[col.prop] = joinToCommaString(payload[col.prop]);
  });
  if (!payload.alertLevel && payload.alertLevel != 0) payload.alertLevel = "0";
  delete payload.alertContent;
  return payload;
};

// 获取培养基下拉原始数据
const getPyjList = async () => {
  try {
    const res = await jz_pubCulture_list({
      pageNum: 1,
      pageSize: 999,
      status: 1
    });
    const ok = res?.code == 0 || res?.code == 200;
    pyjList.value = ok && Array.isArray(res?.data)
      ? res.data.map((item) => ({
          ...item,
          mediumId: item.id,
          mediumName: item.tname,
          mediumCode: item.userCode
        }))
      : [];
  } catch (error) {
    pyjList.value = [];
  }
};

// 生成培养基下拉接口（支持关键字过滤）
const getPyjSelectApi = async (params = {}) => {
  const payload = {
    pageNum: Number(params?.page) || 1,
    pageSize: Number(params?.page_size) || 20,
    status: params?.status || 1
  };
  const res = await jz_pubCulture_list(payload);
  const ok = res?.code == 0 || res?.code == 200;
  const list = ok && Array.isArray(res?.data)
    ? res.data.map((item) => ({
        ...item,
        mediumId: item.id,
        mediumName: item.tname,
        mediumCode: item.userCode
      }))
    : [];
  return { ...res, data: list };
};

// 参考右侧接种逻辑：培养基选择后同步 mediumId/mediumName/mediumCode
// 培养基变化时回填关联字段
const handleMediumChange = (mediumId, row, selectedItem) => {
  if (!row) return;
  if (!mediumId) {
    row.mediumId = "";
    row.mediumName = "";
    row.mediumCode = "";
    return;
  }
  const selectedMedium = selectedItem || (pyjList.value || []).find((item) => item.mediumId == mediumId);
  if (!selectedMedium) return;
  row.mediumId = selectedMedium.mediumId;
  row.mediumName = selectedMedium.mediumName;
  row.mediumCode = selectedMedium.mediumCode;
};

// 组装培养观察子表保存 payload
const buildCulturePayload = (row) => {
  // 培养观察作为接种子项一起提交
  const payload = buildPayload(row, cultureEditableCols.value);
  delete payload.inoculationId;
  delete payload.sampleId;
  return payload;
};

// 每个类型独立加载列配置，后续接口差异直接在本文件改动
// 加载主表和子表列配置
const loadCols = async () => {
  colsLoaded.value = false;
  if (!currentSampleId.value && currentSampleId.value != 0) {
    dynamicCols.value = [];
    cultureDynamicCols.value = [];
    colsLoaded.value = true;
    return;
  }
  try {
    const [jzRes, pyRes] = await Promise.all([tab_column_property({ tableType, sampleId: currentSampleId.value }), tab_column_property({ tableType: cultureTableType, sampleId: currentSampleId.value })]);
    const jzList = jzRes?.code == 0 || jzRes?.code == 200 ? jzRes?.data || [] : [];
    const pyList = pyRes?.code == 0 || pyRes?.code == 200 ? pyRes?.data || [] : [];
    dynamicCols.value = mapApiColsToUiCols(jzList);
    cultureDynamicCols.value = mapApiColsToUiCols(pyList);
  } catch (error) {
    dynamicCols.value = [];
    cultureDynamicCols.value = [];
  } finally {
    colsLoaded.value = true;
  }
};

// 加载主表数据（当前场景仅清空）
const loadRows = async () => {
  // 当前需求只做新增，不请求列表回显
  tableData.value = [];
  currentRow.value = null;
  cultureCurrentRow.value = null;
};

// 重新加载当前页数据
const reloadData = async () => {
  await getPyjList();
  await loadCols();
  await loadRows();
};

watch(
  () => currentSampleId.value,
  async () => {
    await reloadData();
  },
  { immediate: true }
);

// 主表行点击选中
const handleCurrentChange = (row) => {
  currentRow.value = row;
  if (!row || !Array.isArray(row.cultureRows)) {
    cultureCurrentRow.value = null;
    return;
  }
  cultureCurrentRow.value = row.cultureRows[0] || null;
};

// 新增一条接种记录
const handleAdd = () => {
  if (!hasSampleRows.value) {
    ElMessage.warning("请先勾选已选检验单");
    return;
  }
  const row = {
    applyId: currentSampleId.value,
    __editing: true,
    mediumId: "",
    mediumName: "",
    mediumCode: "",
    alertLevel: "0",
    alertContent: [],
    cultureRows: []
  };
  // 接种新增行初始化，培养观察作为子表维护在 cultureRows
  ensureRowFields(row, editableCols.value, true);
  normalizeRowForEdit(row, editableCols.value);
  handleDynamicSelectChange(row, editableCols.value);
  tableData.value.push(row);
  // 新增后默认选中当前行
  currentRow.value = row;
  cultureCurrentRow.value = null;
  // 新增后延迟高亮当前新增行
  setMainCurrentRowDebounced(row);
};

// 子表行点击选中
const handleCultureCurrentChange = (row) => {
  cultureCurrentRow.value = row;
};

// 在当前接种行下新增培养观察
const handleCultureAdd = () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条接种记录");
    return;
  }
  // 培养观察作为当前接种行的子数据，只能在已选接种行下新增
  if (!Array.isArray(currentRow.value.cultureRows)) currentRow.value.cultureRows = [];
  const row = {
    __editing: true,
    alertLevel: "0",
    alertContent: []
  };
  ensureRowFields(row, cultureEditableCols.value, true);
  normalizeRowForEdit(row, cultureEditableCols.value);
  handleDynamicSelectChange(row, cultureEditableCols.value);
  currentRow.value.cultureRows.push(row);
  cultureCurrentRow.value = row;
  // 新增后延迟高亮当前新增行
  setCultureCurrentRowDebounced(row);
};

// 删除当前选中的培养观察
const handleCultureDelete = () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一条接种记录");
    return;
  }
  if (!cultureCurrentRow.value) {
    ElMessage.warning("请先选择一条培养观察记录");
    return;
  }
  if (!Array.isArray(currentRow.value.cultureRows)) currentRow.value.cultureRows = [];
  currentRow.value.cultureRows = currentRow.value.cultureRows.filter((item) => item != cultureCurrentRow.value);
  // 删除后默认选中最后一条培养观察
  const lastCultureRow = currentRow.value.cultureRows[currentRow.value.cultureRows.length - 1] || null;
  cultureCurrentRow.value = lastCultureRow;
  setCultureCurrentRowDebounced(lastCultureRow);
  ElMessage.success("删除成功");
};

// 批量保存接种及培养观察数据
const handleSave = async () => {
  if (!hasSampleRows.value) {
    ElMessage.warning("请先勾选已选检验单");
    return;
  }
  try {
    const sampleIds = props.sampleRows.map((item) => item?.id).filter((id) => id || id == 0);
    const inoculations = (tableData.value || []).map((row) => {
      const payload = buildPayload(row, editableCols.value);
      delete payload.applyId;
      payload.cultureObservation = (row.cultureRows || []).map((cultureRow) => buildCulturePayload(cultureRow));
      delete payload.sampleId;
      return payload;
    });
    // 接种批量新增：sampleIds + inoculations(cultureObservation)
    const payload = {
      sampleIds,
      inoculations
    };
    const res = await jz_batchSave(payload);
    if (res?.code == 0 || res?.code == 200) {
      // 保存成功后清空右侧内容
      tableData.value = [];
      currentRow.value = null;
      cultureCurrentRow.value = null;
      ElMessage.success("保存成功");
      emits("refresh");
      return;
    }
    ElMessage.warning(res?.message || "保存失败");
  } catch (error) {
    ElMessage.warning("保存失败");
  }
};

// 删除当前选中的接种记录
const handleDelete = () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一行");
    return;
  }
  // 当前需求只维护前端新增行，删除无需请求接口
  tableData.value = tableData.value.filter((item) => item != currentRow.value);
  // 删除后默认选中最后一条接种及其最后一条培养观察
  const lastRow = tableData.value[tableData.value.length - 1] || null;
  currentRow.value = lastRow;
  const lastCultureRow = Array.isArray(lastRow?.cultureRows) ? lastRow.cultureRows[lastRow.cultureRows.length - 1] || null : null;
  cultureCurrentRow.value = lastCultureRow;
  setMainCurrentRowDebounced(lastRow);
  setCultureCurrentRowDebounced(lastCultureRow);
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
