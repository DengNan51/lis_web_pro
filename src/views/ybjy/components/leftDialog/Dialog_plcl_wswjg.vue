<template>
  <el-dialog v-model="visible" title="批量编辑微生物结果" width="80%" :close-on-click-modal="false" @close="handleClose">
    <div class="flex gap-3" style="height: 780px">
      <div class="w-[840px] flex flex-col gap-3">
        <div class="border border-[#e5e6eb]">
          <div class="px-3 py-2 flex items-center justify-between bg-[#f5f7fa]">
            <span class="font-semibold">已选检验单</span>
            <el-button type="danger" plain :disabled="chosenSelection.length == 0" @click="handleRemoveChosen">移除</el-button>
          </div>
          <div class="h-[250px]">
            <el-table :data="chosenList" border height="100%" highlight-current-row @selection-change="handleChosenSelectionChange" @current-change="handleChosenCurrentChange">
              <el-table-column type="selection" width="42" />
              <el-table-column type="index" label="序号" width="56" />
              <el-table-column prop="checkDate" label="检验日期" min-width="90" />
              <el-table-column prop="sampleNo" label="样本号" min-width="80" />
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  {{ statusMap[row.status] || "" }}
                </template>
              </el-table-column>
              <el-table-column prop="patientName" label="姓名" min-width="100" />
              <el-table-column prop="applyItemName" label="申请项目" min-width="140" show-overflow-tooltip />
              <el-table-column prop="barCode" label="条码号" min-width="120" show-overflow-tooltip />
              <el-table-column prop="sampleTypeName" label="样本类型" min-width="120" show-overflow-tooltip />
            </el-table>
          </div>
        </div>

        <div class="border border-[#e5e6eb] flex-1 flex flex-col">
          <div class="px-3 py-2 bg-[#f5f7fa] font-semibold">检验中样本列表</div>
          <div class="px-3 py-2 border-b border-[#e5e6eb] flex items-center gap-2 flex-wrap">
            <span>检验日期:</span>
            <el-date-picker v-model="queryForm.dateRange" type="daterange" value-format="YYYY-MM-DD" format="YYYY/MM/DD" start-placeholder="开始日期" end-placeholder="结束日期" class="!w-[250px]" />
            <span>样本号</span>
            <el-input v-model="queryForm.sampleNoStart" class="!w-[80px]" />
            <span>—</span>
            <el-input v-model="queryForm.sampleNoEnd" class="!w-[80px]" />
            <el-button type="primary" @click="handleCandidateQuery">查询</el-button>
            <el-button type="primary" :disabled="candidateSelection.length == 0" @click="handleAddChosen">添加</el-button>
          </div>
          <div class="flex-1">
            <el-table v-loading="candidateLoading" :data="candidateList" border height="100%" highlight-current-row @selection-change="handleCandidateSelectionChange">
              <el-table-column type="selection" width="42" />
              <el-table-column type="index" label="序号" width="56" />
              <el-table-column prop="checkDate" label="检验日期" min-width="90" />
              <el-table-column prop="sampleNo" label="样本号" min-width="80" />
              <el-table-column prop="status" label="状态" min-width="90">
                <template #default="{ row }">
                  {{ statusMap[row.status] || "" }}
                </template>
              </el-table-column>
              <el-table-column prop="patientName" label="姓名" min-width="100" />
              <el-table-column prop="applyItemName" label="申请项目" min-width="140" show-overflow-tooltip />
              <el-table-column prop="barCode" label="条码号" min-width="120" show-overflow-tooltip />
              <el-table-column prop="sampleTypeName" label="样本类型" min-width="120" show-overflow-tooltip />
            </el-table>
          </div>
        </div>
      </div>

      <div class="flex-1 border border-[#e5e6eb] flex flex-col min-w-0">
        <div class="px-3 py-2 border-b border-[#e5e6eb] flex items-center justify-between">
          <div class="flex items-center gap-2">
            <span class="font-semibold">编辑微生物结果</span>
            <el-select v-model="selectedProcess" class="!w-[150px]">
              <el-option v-for="item in processOptions" :key="item" :label="item" :value="item" />
            </el-select>
          </div>
          <div class="flex items-center gap-2">
            <el-button type="primary" :disabled="!currentChosenRow || selectedProcess != '涂片'" @click="handleAddSmear">新增</el-button>
            <el-button type="primary" :disabled="!currentSmearRow || selectedProcess != '涂片'" @click="handleEditSmear">编辑</el-button>
            <el-button type="success" :disabled="!currentChosenRow || selectedProcess != '涂片'" @click="handleSaveSmear">保存</el-button>
            <el-button type="danger" plain :disabled="!currentSmearRow || selectedProcess != '涂片'" @click="handleDeleteSmear">删除</el-button>
          </div>
        </div>

        <div v-if="!currentChosenRow" class="flex-1 flex items-center justify-center">
          <el-empty description="请先在左侧选择检验单" />
        </div>
        <div v-else-if="selectedProcess != '涂片'" class="flex-1 flex items-center justify-center">
          <el-empty description="当前版本先支持批量涂片结果编辑" />
        </div>
        <div v-else class="flex-1 p-3 min-h-0">
          <div class="text-[15px] font-semibold mb-2">涂片</div>
          <el-table v-loading="smearLoading" :data="smearData" border height="100%" highlight-current-row @current-change="handleSmearCurrentChange">
            <el-table-column label="状态" width="60" align="center">
              <template #default="{ row }">
                <img v-if="row.alertLevel == '1' || row.alertLevel == '2'" :src="jgIcon" class="w-4 h-4 mx-auto" alt="" />
                <img v-else-if="row.alertLevel == '3' || row.alertLevel == '4'" :src="wjIcon" class="w-4 h-4 mx-auto" alt="" />
                <img v-else-if="row.alertLevel == '5' || row.alertLevel == '6'" :src="yzjgIcon" class="w-4 h-4 mx-auto" alt="" />
              </template>
            </el-table-column>
            <el-table-column prop="stainingProcess" label="染色过程" min-width="120">
              <template #default>
                <span>涂片</span>
              </template>
            </el-table-column>
            <el-table-column v-for="col in smearDynamicCols" :key="col.prop" :prop="col.prop" :label="col.label" min-width="150">
              <template #default="{ row }">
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
                  <span>{{ formatSmearCell(row[col.prop]) }}</span>
                </template>
              </template>
            </el-table-column>
            <el-table-column prop="examiner" label="检验者" width="120" />
            <el-table-column prop="examineTime" label="检验时间" width="170" />
          </el-table>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import jgIcon from "@/assets/image/ybcl_view/icons/异常.svg";
import wjIcon from "@/assets/image/ybcl_view/icons/危急.svg";
import yzjgIcon from "@/assets/image/ybcl_view/icons/警告.svg";
import { ybjy_left_batchMicroCheckQuery } from "@/api/server/ybjy/ybjy_left_yb.js";
import { tab_column_property, tp_delete, tp_list, tp_save } from "@/api/server/ybjy/ybjy_right_wsw.js";

const emits = defineEmits(["refresh"]);
const props = defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  }
});

const visible = ref(false);
const groupName = ref("");
const selectedSamples = ref([]);
const chosenList = ref([]);
const chosenSelection = ref([]);
const currentChosenRow = ref(null);
const candidateList = ref([]);
const candidateSelection = ref([]);
const candidateLoading = ref(false);
const selectedProcess = ref("涂片");
const smearLoading = ref(false);
const smearData = ref([]);
const smearDynamicCols = ref([]);
const currentSmearRow = ref(null);

const statusMap = {
  1: "检验中",
  2: "检验确认",
  3: "初审",
  4: "审核"
};

const queryForm = ref({
  dateRange: [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")],
  sampleNoStart: "",
  sampleNoEnd: ""
});

// 小组流程选项按名称控制：全过程=涂片/接种/鉴定；涂片=只涂片；培养鉴定/药敏=接种/鉴定
const processOptions = computed(() => {
  const name = groupName.value || "";
  if (name.indexOf("全过程") > -1) return ["涂片", "接种", "鉴定"];
  if (name.indexOf("涂片") > -1) return ["涂片"];
  if (name.indexOf("培养鉴定") > -1 || name.indexOf("药敏") > -1) return ["接种", "鉴定"];
  return ["涂片", "接种", "鉴定"];
});

watch(
  () => processOptions.value,
  (list) => {
    selectedProcess.value = list[0] || "涂片";
  },
  { immediate: true }
);

const buildSampleNos = () => {
  if (queryForm.value.sampleNoStart && queryForm.value.sampleNoEnd) return `${queryForm.value.sampleNoStart}-${queryForm.value.sampleNoEnd}`;
  if (queryForm.value.sampleNoStart) return `${queryForm.value.sampleNoStart}`;
  if (queryForm.value.sampleNoEnd) return `${queryForm.value.sampleNoEnd}`;
  return "";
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
      if (hasDefault && !hasCommon) editorType = "input";
      if (hasDefault && hasCommon && !multiple) editorType = "select";
      if (hasDefault && hasCommon && multiple) editorType = "multi-select";
      if (!hasDefault && hasCommon && !multiple) editorType = "select";
      if (!hasDefault && hasCommon && multiple) editorType = "multi-select";

      return {
        prop,
        label: c?.columnName || prop,
        options,
        multiple,
        editorType,
        defaultValue: c?.defaultValue || c?.defaultValue == 0 ? String(c.defaultValue) : ""
      };
    })
    .filter(Boolean);
};

const formatSmearCell = (val) => {
  if (Array.isArray(val)) return val.join(",");
  return val || "";
};

const normalizeSmearRowForEdit = (row) => {
  (smearDynamicCols.value || []).forEach((col) => {
    if (!col?.prop) return;
    if (col.editorType == "multi-select") {
      const v = row[col.prop];
      if (Array.isArray(v)) return;
      if (!v) {
        row[col.prop] = [];
        return;
      }
      row[col.prop] = String(v)
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      return;
    }
    if (Array.isArray(row[col.prop])) {
      row[col.prop] = row[col.prop].join(",");
    }
  });
};

const ensureDynamicFields = (row, useDefault) => {
  (smearDynamicCols.value || []).forEach((col) => {
    if (!col?.prop) return;
    if (row[col.prop] || row[col.prop] == 0) return;
    if (useDefault) {
      row[col.prop] = col.editorType == "multi-select" ? (col.defaultValue ? [col.defaultValue] : []) : col.defaultValue;
      return;
    }
    row[col.prop] = col.editorType == "multi-select" ? [] : "";
  });
};

const loadCandidateList = async () => {
  if (!props.groupId) {
    candidateList.value = [];
    return;
  }

  try {
    candidateLoading.value = true;
    const res = await ybjy_left_batchMicroCheckQuery({
      groupId: props.groupId,
      checkType: 1,
      inspectionDate: queryForm.value.dateRange?.[0] || "",
      sampleNos: buildSampleNos()
    });

    if (res?.code == 0 || res?.code == 200) {
      const list = Array.isArray(res?.data) ? res.data : [];
      candidateList.value = list.filter((item) => item.status == 1);
    } else {
      candidateList.value = [];
    }
  } catch (error) {
    candidateList.value = [];
  } finally {
    candidateLoading.value = false;
  }
};

const loadSmearCols = async (sampleId) => {
  try {
    const res = await tab_column_property({ tableType: "TP", sampleId });
    const list = res?.code == 0 || res?.code == 200 ? res?.data || [] : [];
    smearDynamicCols.value = mapApiColsToUiCols(list);
  } catch (error) {
    smearDynamicCols.value = [];
  }
};

const loadSmearRows = async (sampleId) => {
  try {
    smearLoading.value = true;
    const res = await tp_list({
      groupId: props.groupId || null,
      sampleId
    });
    if (res?.code == 0 || res?.code == 200) {
      const list = Array.isArray(res?.data) ? res.data : [];
      smearData.value = list.map((item) => {
        const row = { ...item, __editing: false };
        ensureDynamicFields(row, false);
        return row;
      });
      currentSmearRow.value = smearData.value[0] || null;
      return;
    }
    smearData.value = [];
    currentSmearRow.value = null;
  } catch (error) {
    smearData.value = [];
    currentSmearRow.value = null;
  } finally {
    smearLoading.value = false;
  }
};

const loadCurrentSampleSmear = async (row) => {
  if (!row?.id) {
    smearData.value = [];
    smearDynamicCols.value = [];
    currentSmearRow.value = null;
    return;
  }
  await loadSmearCols(row.id);
  await loadSmearRows(row.id);
};

const handleCandidateQuery = () => {
  loadCandidateList();
};

const handleChosenSelectionChange = (rows) => {
  chosenSelection.value = rows;
};

const handleCandidateSelectionChange = (rows) => {
  candidateSelection.value = rows;
};

const handleChosenCurrentChange = (row) => {
  if (!row) return;
  currentChosenRow.value = row;
  loadCurrentSampleSmear(row);
};

const handleSmearCurrentChange = (row) => {
  currentSmearRow.value = row;
};

const handleRemoveChosen = () => {
  if (chosenSelection.value.length == 0) return;
  const removeIds = new Set(chosenSelection.value.map((item) => item.id));
  chosenList.value = chosenList.value.filter((item) => !removeIds.has(item.id));
  chosenSelection.value = [];
  if (!currentChosenRow.value || removeIds.has(currentChosenRow.value.id)) {
    currentChosenRow.value = chosenList.value[0] || null;
    loadCurrentSampleSmear(currentChosenRow.value);
  }
};

const handleAddChosen = () => {
  if (candidateSelection.value.length == 0) return;
  const selectedMap = new Map(chosenList.value.map((item) => [item.id, item]));
  const toAdd = candidateSelection.value.filter((item) => !selectedMap.has(item.id));
  if (toAdd.length == 0) {
    ElMessage.warning("所选样本已在已选检验单中");
    return;
  }
  chosenList.value = chosenList.value.concat(toAdd.map((item) => ({ ...item })));
  if (!currentChosenRow.value && chosenList.value.length > 0) {
    currentChosenRow.value = chosenList.value[0];
    loadCurrentSampleSmear(currentChosenRow.value);
  }
};

const handleAddSmear = () => {
  if (!currentChosenRow.value) {
    ElMessage.warning("请先选择检验单");
    return;
  }
  const row = {
    sampleId: currentChosenRow.value.id,
    stainingProcess: "涂片",
    __editing: true
  };
  ensureDynamicFields(row, true);
  normalizeSmearRowForEdit(row);
  smearData.value.push(row);
  currentSmearRow.value = row;
};

const handleEditSmear = () => {
  if (!currentSmearRow.value) {
    ElMessage.warning("请先选择一行");
    return;
  }
  currentSmearRow.value.__editing = true;
  normalizeSmearRowForEdit(currentSmearRow.value);
};

const buildSmearPayload = (row) => {
  const { __editing, status, ...payload } = row;
  (smearDynamicCols.value || []).forEach((col) => {
    if (!col?.prop) return;
    if (col.editorType != "multi-select") return;
    payload[col.prop] = Array.isArray(row[col.prop]) ? row[col.prop].join(",") : row[col.prop];
  });
  payload.sampleId = payload.sampleId || currentChosenRow.value?.id;
  payload.stainingProcess = "涂片";
  return payload;
};

const handleSaveSmear = async () => {
  if (!currentChosenRow.value) {
    ElMessage.warning("请先选择检验单");
    return;
  }
  try {
    const payload = (smearData.value || []).map((row) => buildSmearPayload(row));
    const res = await tp_save(payload);
    if (res?.code == 0 || res?.code == 200) {
      ElMessage.success("保存成功");
      await loadSmearRows(currentChosenRow.value.id);
      emits("refresh");
      return;
    }
    ElMessage.error(res?.message || "保存失败");
  } catch (error) {
    ElMessage.error("保存失败");
  }
};

const handleDeleteSmear = async () => {
  if (!currentSmearRow.value) {
    ElMessage.warning("请先选择一行");
    return;
  }
  try {
    await ElMessageBox.confirm("确定删除当前涂片结果吗？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    if (currentSmearRow.value.id) {
      const res = await tp_delete({ ids: [currentSmearRow.value.id] });
      if (!(res?.code == 0 || res?.code == 200)) {
        ElMessage.error(res?.message || "删除失败");
        return;
      }
    }
    smearData.value = smearData.value.filter((item) => item != currentSmearRow.value);
    currentSmearRow.value = smearData.value[0] || null;
    ElMessage.success("删除成功");
  } catch (error) { }
};

const resetState = () => {
  chosenSelection.value = [];
  candidateSelection.value = [];
  smearData.value = [];
  smearDynamicCols.value = [];
  currentSmearRow.value = null;
  queryForm.value.dateRange = [dayjs().format("YYYY-MM-DD"), dayjs().format("YYYY-MM-DD")];
  queryForm.value.sampleNoStart = "";
  queryForm.value.sampleNoEnd = "";
};

const open = async (data, objProps = {}) => {
  visible.value = true;
  resetState();
  selectedSamples.value = Array.isArray(data) ? data : [];
  chosenList.value = selectedSamples.value.map((item) => ({ ...item }));
  groupName.value = objProps?.groupName || "";
  currentChosenRow.value = chosenList.value[0] || null;
  await loadCandidateList();
  await loadCurrentSampleSmear(currentChosenRow.value);
};

const handleClose = () => {
  visible.value = false;
  resetState();
  selectedSamples.value = [];
  chosenList.value = [];
  currentChosenRow.value = null;
};

defineExpose({
  open
});
</script>

<style scoped lang="scss"></style>
