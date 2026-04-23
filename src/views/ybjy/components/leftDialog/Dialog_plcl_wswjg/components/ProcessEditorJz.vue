<template>
  <div class="h-full flex flex-col min-h-0">
    <div class="mb-2 flex items-center">
      <el-button type="primary" :disabled="!hasSampleRows || !colsLoaded" @click="handleAdd">新增</el-button>
      <el-button type="success" :disabled="!hasSampleRows" @click="handleSave">保存</el-button>
      <el-button type="danger" plain :disabled="!currentRow" @click="handleDelete">删除</el-button>
    </div>
    <div class="flex-1 min-h-0 flex flex-col gap-3">
      <el-table class="flex-1" v-loading="loading" :data="tableData" border highlight-current-row @row-click="handleCurrentChange">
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
        <el-table class="flex-1" :data="currentCultureRows" border highlight-current-row @row-click="handleCultureCurrentChange">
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
import { ElMessage } from "element-plus";
import ProcessStatusIcons from "./ProcessStatusIcons.vue";
import searchSelectVal from "@/components/searchSelectVal/index.vue";
import { tab_column_property, jz_pubCulture_list } from "@/api/server/ybjy/ybjy_right_wsw.js";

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
const colsLoaded = ref(false);
const hasSampleRows = computed(() => Array.isArray(props.sampleRows) && props.sampleRows.length > 0);
const currentSampleId = computed(() => props.sampleRows?.[0]?.id);
const currentCultureRows = computed(() => {
  if (!currentRow.value || !Array.isArray(currentRow.value.cultureRows)) return [];
  return currentRow.value.cultureRows;
});

const formatCell = (val) => {
  if (Array.isArray(val)) return val.join(",");
  return val || "";
};

const splitCommaString = (val) => {
  if (!val) return [];
  return String(val)
    .split(",")
    .map((x) => x.trim())
    .filter((x) => x);
};

const joinToCommaString = (val) => {
  if (Array.isArray(val)) return val.filter((x) => x).join(",");
  return val || "";
};

const getEditorType = (row, col) => {
  if (typeof col?.editorType == "function") return col.editorType(row);
  return col?.editorType || "input";
};

const getSelectMultiple = (row, col) => {
  if (typeof col?.multiple == "function") return !!col.multiple(row);
  return !!col?.multiple;
};

// 统一给 searchSelectVal 的静态下拉数据适配 httpFn
const getStaticSelectApi = async (options = []) => {
  return { code: 0, data: Array.isArray(options) ? options : [] };
};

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

const buildPayload = (row, cols) => {
  const { __editing, __origin, ...payload } = row;
  (cols || []).forEach((col) => {
    if (!col?.prop) return;
    if (!getSelectMultiple(row, col)) return;
    payload[col.prop] = joinToCommaString(payload[col.prop]);
  });
  if (!payload.alertLevel && payload.alertLevel != 0) payload.alertLevel = "0";
  if (!Array.isArray(payload.alertContent)) payload.alertContent = [];
  return payload;
};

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

const buildCulturePayload = (row, parentRow) => {
  // 培养观察数据挂在接种记录下提交，父记录 id 对应 inoculationId
  const payload = buildPayload(row, cultureEditableCols.value);
  if (parentRow?.id || parentRow?.id == 0) payload.inoculationId = parentRow.id;
  delete payload.sampleId;
  return payload;
};

// 每个类型独立加载列配置，后续接口差异直接在本文件改动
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

const loadRows = async () => {
  // 当前需求只做新增，不请求列表回显
  tableData.value = [];
  currentRow.value = null;
  cultureCurrentRow.value = null;
};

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

const handleCurrentChange = (row) => {
  currentRow.value = row;
  if (!row || !Array.isArray(row.cultureRows)) {
    cultureCurrentRow.value = null;
    return;
  }
  cultureCurrentRow.value = row.cultureRows[0] || null;
};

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
  currentRow.value = row;
  cultureCurrentRow.value = null;
};

const handleCultureCurrentChange = (row) => {
  cultureCurrentRow.value = row;
};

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
};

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
  cultureCurrentRow.value = currentRow.value.cultureRows[0] || null;
  ElMessage.success("删除成功");
};

// 预留新增保存接口：后端完成后在这里替换真实请求
const jz_add_save_reserve = async (payload) => {
  console.log("jz_add_save_reserve payload", payload);
  return { code: -1, message: "新增保存接口未接入" };
};

const handleSave = async () => {
  if (!hasSampleRows.value) {
    ElMessage.warning("请先勾选已选检验单");
    return;
  }
  try {
    // 接种保存按父子结构提交：rows 是接种，cultureList 是每行下的培养观察
    const rowPayload = (tableData.value || []).map((row) => {
      const payload = buildPayload(row, editableCols.value);
      payload.applyId = payload.applyId || currentSampleId.value;
      payload.cultureList = (row.cultureRows || []).map((cultureRow) => buildCulturePayload(cultureRow, row));
      delete payload.sampleId;
      return payload;
    });
    const selectedSampleIds = props.sampleRows.map((item) => item?.id).filter((id) => id || id == 0);
    // 接种与培养观察按父子结构一并提交，培养观察不单独保存
    const payload = {
      rows: rowPayload,
      selectedSampleIds,
      selectedSamples: props.sampleRows
    };
    const res = await jz_add_save_reserve(payload);
    if (res?.code == 0 || res?.code == 200) {
      ElMessage.success("保存成功");
      emits("refresh");
      return;
    }
    ElMessage.warning(res?.message || "新增保存接口未接入");
  } catch (error) {
    ElMessage.warning("新增保存接口未接入");
  }
};

const handleDelete = () => {
  if (!currentRow.value) {
    ElMessage.warning("请先选择一行");
    return;
  }
  // 当前需求只维护前端新增行，删除无需请求接口
  tableData.value = tableData.value.filter((item) => item != currentRow.value);
  currentRow.value = tableData.value[0] || null;
  cultureCurrentRow.value = currentRow.value?.cultureRows?.[0] || null;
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
