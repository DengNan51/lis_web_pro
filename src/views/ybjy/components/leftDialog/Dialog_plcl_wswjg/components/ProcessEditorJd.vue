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
            <searchSelectVal
              v-if="col.prop == 'sensitivityId'"
              v-model="row.sensitivityId"
              placeholder="请选择"
              :httpFn="getDrugSensitiveSelectApi"
              :sendData="{ groupId: props.groupId || null, sampleId: currentSampleId || null }"
              label="drugSensitivityGroup"
              value="sensitivityId"
              :includeKeyword="false"
              :defaults="drugSensitiveOptions"
              @change="(value, item) => handleDrugSensitiveChange(value, row, item)"
            />
            <searchSelectVal
              v-else-if="col.prop == 'microbeId'"
              v-model="row.microbeId"
              placeholder="请选择"
              :httpFn="getMicrobeSelectApi"
              :sendData="{ sensitivityId: row.sensitivityId || null }"
              label="microbeName"
              value="microbeId"
              :includeKeyword="false"
              :defaults="row.__microbeOptions || []"
              @change="(value, item) => handleMicrobeChange(value, row, item)"
            />
            <el-input v-else-if="getEditorType(row, col) == 'input'" v-model="row[col.prop]" />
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
              @change="() => handleDynamicSelectChange(row)"
            />
          </template>
          <template v-else>
            <span v-if="col.prop == 'sensitivityId'">{{ row.drugSensitivityGroup }}</span>
            <span v-else-if="col.prop == 'microbeId'">{{ row.microbeName }}</span>
            <span v-else>{{ formatCell(row[col.prop]) }}</span>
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
import { tab_column_property, jd_drugSensitive_list, jd_microListt, jd_batchSave } from "@/api/server/ybjy/ybjy_right_wsw.js";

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

const tableType = "JD";
const loading = ref(false);
const tableData = ref([]);
const dynamicCols = ref([]);
const drugSensitiveOptions = ref([]);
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

// 统一给 searchSelectVal 的静态下拉数据适配 httpFn
// 生成静态下拉接口（用于 searchSelectVal）
const getStaticSelectApi = async (options = []) => {
  return { code: 0, data: Array.isArray(options) ? options : [] };
};

// 生成药敏结果下拉接口
const getDrugSensitiveSelectApi = async (params = {}) => {
  // 药敏组下拉由当前分组和当前样本共同限定
  const payload = {
    groupId: params?.groupId || null,
    sampleId: params?.sampleId || null
  };
  const res = await jd_drugSensitive_list(payload);
  return res?.code == 0 || res?.code == 200 ? { ...res, data: Array.isArray(res?.data) ? res.data : [] } : { ...res, data: [] };
};

// 生成菌种下拉接口
const getMicrobeSelectApi = async (params = {}) => {
  // 微生物下拉依赖药敏组，未选药敏组时按接口默认规则拉取
  const payload = params?.sensitivityId || params?.sensitivityId == 0 ? { sensitivityId: params.sensitivityId } : {};
  const res = await jd_microListt(payload);
  return res?.code == 0 || res?.code == 200 ? { ...res, data: Array.isArray(res?.data) ? res.data : [] } : { ...res, data: [] };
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
        isDynamic: true,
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
    { prop: "sensitivityId", label: "药敏组", minWidth: 120, editorType: "select" },
    { prop: "microbeId", label: "微生物", minWidth: 120, editorType: "select" },
    { prop: "gramStain", label: "革兰氏染色", minWidth: 120 }
  ];
  // 动态列按接口返回顺序展示
  (dynamicCols.value || []).forEach((dynamicCol) => {
    cols.push({
      prop: dynamicCol.prop,
      label: dynamicCol.label,
      minWidth: 140,
      editorType: dynamicCol.editorType,
      multiple: dynamicCol.multiple,
      isDynamic: true,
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
  (editableCols.value || []).forEach((col) => {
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
const handleDynamicSelectChange = (row) => {
  if (!row) return;
  let maxWarnLevel = 0;
  const alertContent = [];
  (editableCols.value || []).forEach((col) => {
    if (!col?.prop || !col?.isDynamic) return;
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
const ensureRowFields = (row, useDefault) => {
  (dynamicCols.value || []).forEach((col) => {
    if (!col?.prop) return;
    if (row[col.prop] || row[col.prop] == 0) return;
    if (useDefault) {
      const isSelect = getEditorType(row, col) == "select";
      const isMultiple = getSelectMultiple(row, col);
      row[col.prop] = isSelect && isMultiple ? splitCommaString(col.defaultValue) : col.defaultValue;
      return;
    }
    const isSelect = getEditorType(row, col) == "select";
    const isMultiple = getSelectMultiple(row, col);
    row[col.prop] = isSelect && isMultiple ? [] : "";
  });
};

// 组装保存接口 payload 的单行数据
const buildPayload = (row) => {
  const { __editing, __origin, __microbeOptions, status, ...payload } = row;
  (editableCols.value || []).forEach((col) => {
    if (!col?.prop) return;
    if (!getSelectMultiple(row, col)) return;
    payload[col.prop] = joinToCommaString(payload[col.prop]);
  });
  delete payload.applyReportId;
  delete payload.sampleId;
  if (!payload.alertLevel && payload.alertLevel != 0) payload.alertLevel = "0";
  delete payload.alertContent;
  return payload;
};

// 刷新药敏结果下拉选项
const refreshDrugSensitiveOptions = async () => {
  if (!hasSampleRows.value) {
    drugSensitiveOptions.value = [];
    return;
  }
  try {
    const res = await jd_drugSensitive_list({
      groupId: props.groupId || null,
      sampleId: currentSampleId.value
    });
    const ok = res?.code == 0 || res?.code == 200;
    drugSensitiveOptions.value = ok && Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    drugSensitiveOptions.value = [];
  }
};

// 按当前药敏值刷新菌种下拉选项
const refreshMicrobeOptionsForRow = async (row) => {
  if (!row) return;
  try {
    const payload = row?.sensitivityId ? { sensitivityId: row.sensitivityId } : {};
    const res = await jd_microListt(payload);
    const ok = res?.code == 0 || res?.code == 200;
    row.__microbeOptions = ok && Array.isArray(res?.data) ? res.data : [];
  } catch (error) {
    row.__microbeOptions = [];
  }
};

// 打开菌种下拉时实时刷新候选项
const handleMicrobeDropdownOpen = async (row) => {
  if (!row) return;
  if (!Array.isArray(row.__microbeOptions) || !row.__microbeOptions.length) {
    await refreshMicrobeOptionsForRow(row);
    return;
  }
  const listSensitivityIds = new Set((row.__microbeOptions || []).map((item) => item?.sensitivityId).filter((item) => item || item == 0));
  if (row?.sensitivityId && listSensitivityIds.size > 0 && !listSensitivityIds.has(row.sensitivityId)) {
    await refreshMicrobeOptionsForRow(row);
  }
};

// 药敏结果变更时联动刷新菌种选项
const handleDrugSensitiveChange = async (sensitivityId, row, selectedItem) => {
  if (!row) return;
  // 药敏组变化后清空微生物相关字段，避免旧数据残留
  const option = selectedItem || (drugSensitiveOptions.value || []).find((item) => String(item?.sensitivityId) == String(sensitivityId));
  row.sensitivityId = sensitivityId || null;
  row.drugSensitivityGroup = option?.drugSensitivityGroup || "";
  row.microbeId = null;
  row.microbeCode = "";
  row.microbeName = "";
  row.gramStain = "";
  await refreshMicrobeOptionsForRow(row);
};

// 菌种变更时回填名称与编码
const handleMicrobeChange = (microbeId, row, selectedItem) => {
  if (!row) return;
  // 微生物变更时反向回填药敏组与革兰氏染色
  const option = selectedItem || (row.__microbeOptions || []).find((item) => String(item?.microbeId) == String(microbeId));
  row.microbeId = microbeId || null;
  row.microbeCode = option?.microbeCode || "";
  row.microbeName = option?.microbeName || "";
  row.gramStain = option?.gramStain || "";
  if (!microbeId) {
    row.sensitivityId = null;
    row.drugSensitivityGroup = "";
    return;
  }
  if (!option?.sensitivityId && option?.sensitivityId != 0) {
    row.sensitivityId = null;
    row.drugSensitivityGroup = "";
    return;
  }
  row.sensitivityId = option.sensitivityId;
  row.drugSensitivityGroup = option?.drugSensitivityGroup || row.drugSensitivityGroup || "";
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
  await refreshDrugSensitiveOptions();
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
};

// 新增一条鉴定记录
const handleAdd = () => {
  if (!hasSampleRows.value) {
    ElMessage.warning("请先勾选已选检验单");
    return;
  }
  const row = {
    applyReportId: currentSampleId.value,
    __editing: true,
    __microbeOptions: [],
    alertLevel: "0",
    alertContent: []
  };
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
    const microbeItems = (tableData.value || []).map((row) => buildPayload(row));
    // 鉴定批量新增：sampleIds + groupId + microbeItems
    const payload = {
      sampleIds,
      groupId: props.groupId,
      microbeItems
    };
    const res = await jd_batchSave(payload);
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
