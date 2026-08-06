<template>
  <div class="ph-container h-full flex flex-col overflow-hidden">
    <!-- 按钮区域 -->
    <div class="flex items-center mb-3">
      <el-checkbox v-model="showUnusedData" :true-value="1" :false-value="0" @change="handleShowUnusedChange">显示不使用质控数据</el-checkbox>
      <el-button type="danger" :disabled="isBusy" @click="handleDelete" class="ml-3">删除</el-button>
      <el-button v-if="!(isEditing || isAdd)" type="primary" :disabled="!selectedRow?.resultId || isBusy" @click="handleAdd">新增</el-button>
      <el-button v-if="!(isEditing || isAdd)" type="primary" :disabled="isBusy" @click="handleEdit">编辑</el-button>
      <el-button v-else type="primary" :loading="isSaving" @click="handleSave">保存</el-button>
      <el-button plain :disabled="isBusy" @click="handleOutOfControl">失控处理</el-button>
      <zy-button type="primary" :disabled="isBusy" @click="handleReJudge">全部重新判定</zy-button>
    </div>
    <ShowTable class="pb-3" ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
      <!-- 接收时间 - 新增时可编辑 -->
      <template #receiveTime="{ row }">
        <el-time-picker v-if="row._isNew" v-model="row.receiveTime" value-format="HH:mm:ss" format="HH:mm:ss" size="small" placeholder="请选择" clearable class="!w-full" :disabled="row.auditStatus == '1'" />
        <span v-else>{{ row.receiveTime }}</span>
      </template>
      <!-- 报告值 - 可编辑 -->
      <template #emptyValue="{ row }">
        <el-input v-if="isEditing || row._isNew" v-model="row.emptyValue" size="small" placeholder="请输入" clearable :disabled="row.auditStatus === 1" />
        <span v-else :style="{ color: getStatusColor(row?.outOfControlFlag) }">{{ formatNumber(row.emptyValue, row) }}</span>
      </template>
      <!-- 备注 - 可编辑 -->
      <template #remark="{ row }">
        <el-input v-if="isEditing || row._isNew" v-model="row.remark" size="small" placeholder="请输入" clearable :disabled="row.auditStatus === 1" />
        <span v-else>{{ row.remark }}</span>
      </template>
      <!-- 质控状态 -->
      <template #outOfControlFlagName="{ row }">
        <span class="px-2 py-1 text-white text-[12px]" :style="{ backgroundColor: getStatusColor(row?.outOfControlFlag) }">
          {{ row.outOfControlFlagName }}
        </span>
      </template>
    </ShowTable>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, inject } from "vue";
import { Plus } from "@element-plus/icons-vue";
import { ElMessage, ElMessageBox } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { useChangeLogs } from "@/hooks/useChangeLogs.js";
import {
  getCompareInfxoGroupDetail //相关信息-动态tab的表格明细
} from "@/api/server/zk/rjk.js";
import {
  getUpdateProjectDisplayDelete, //动态tabs下的删除
  getUpdateQcInfo //动态tabs下的编辑
} from "@/api/server/zk/rzk.js";
import { getMaterialReProcess } from "@/api/server/zk/yzk_dnd.js";
import LOCAL_DICTS from "@/stores/localDicts.js";
// 注入切换组件的方法
const switchZkComp = inject("switchZkComp", null);

// 接收父组件传递的数据
const props = defineProps({
  batchInfo: {
    type: Object,
    default: null
  },
  queryForm: {
    type: Object,
    default: () => ({})
  }
});

// 表格引用
const tableRef = ref();

// 选中行
const selectedRow = ref(null);

// 是否显示不使用数据：0-否 1-是
const showUnusedData = ref(0);

// 是否编辑状态
const isEditing = ref(false);
const isAdd = ref(false);
const isSaving = ref(false);
const isJudging = ref(false);
const isBusy = computed(() => isSaving.value || isJudging.value);

// 原始数据备份（用于比较变更）
const originalData = ref([]);
const changeLogFields = [
  { field: "itemName", label: "项目名称" },
  { field: "shortCode", label: "项目简称" },
  { field: "checkSituation", label: "检测情况" },
  { field: "receiveDate", label: "接收日期" },
  { field: "receiveTime", label: "接收时间" },
  { field: "emptyValue", label: "报告值" },
  { field: "originalInstrumentResult", label: "仪器原始结果" },
  { field: "targetValue", label: "靶值" },
  { field: "stdDev", label: "标准差" },
  { field: "cvValue", label: "CV" },
  { field: "allowCvValue", label: "允许CV" },
  { field: "teaValue", label: "TEa" },
  { field: "allowTeaValue", label: "允许TE" },
  { field: "outOfControlFlagName", label: "质控状态" },
  { field: "ruleName", label: "失控规则" },
  { field: "qualitativeDesc", label: "定性描述" },
  { field: "isUseName", label: "是否使用" },
  { field: "qcOperatorName", label: "质控操作人" },
  { field: "auditStatusName", label: "审核状态" },
  { field: "outOfHandlerUserName", label: "失控处理人" },
  { field: "auditUserName", label: "审核人" },
  { field: "outOfIsProcessed", label: "失控是否处理" },
  { field: "outOfControlReason", label: "失控原因" },
  { field: "outOfCorrectiveMeasure", label: "失控纠正措施" },
  { field: "remark", label: "备注" }
];

const { buildChangeLogs, buildDeleteLogs } = useChangeLogs({
  fields: changeLogFields,
  targetIdField: "resultId",
  targetIdBuilder: (row) => {
    if (row?.resultId) return row.resultId;
    return `${row?.itemName || ""}_${row?.shortCode || ""}_${row?.receiveDate || ""}_${row?.batchId || ""}`;
  },
  title: "日质控明细",
  addSummary: "新增日质控明细",
  updateSummary: "编辑日质控明细",
  deleteSummary: "删除日质控明细"
});

/** 失控是否处理：0-未处理, 1-已处理, 2-已审核；无值显示空 */
const formatOutOfIsProcessed = (row) => {
  const v = row?.outOfIsProcessed;
  if (v === null || v === undefined || v === "") return "";
  const n = Number(v);
  const map = { 0: "未处理", 1: "已处理", 2: "已审核" };
  return map[n] ?? "";
};

// 表格列配置（使用接口返回字段）
const columns = [
  { prop: "itemName", label: "项目名称", minWidth: 100 },
  { prop: "shortCode", label: "项目简称", minWidth: 100 },
  { prop: "checkSituation", label: "检测情况", minWidth: 100 },
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100, slot: "receiveTime" },
  { prop: "emptyValue", label: "报告值", minWidth: 100, slot: "emptyValue" },
  { prop: "originalInstrumentResult", label: "仪器原始结果", minWidth: 100, format: (row) => formatNumber(row.originalInstrumentResult, row) },
  { prop: "targetValue", label: "靶值", minWidth: 80, format: (row) => formatNumber(row.targetValue, row) },
  { prop: "stdDev", label: "标准差", minWidth: 80, format: (row) => formatNumber(row.stdDev, row) },
  { prop: "cvValue", label: "CV", minWidth: 80, format: (row) => formatNumber(row.cvValue, row) },
  { prop: "allowCvValue", label: "允许CV", minWidth: 80, format: (row) => formatNumber(row.allowCvValue, row) },
  { prop: "teaValue", label: "TEa", minWidth: 80, format: (row) => formatNumber(row.teaValue, row) },
  { prop: "allowTeaValue", label: "允许TE", minWidth: 80, format: (row) => formatNumber(row.allowTeaValue, row) },
  { prop: "outOfControlFlagName", label: "质控状态", minWidth: 80, slot: "outOfControlFlagName" },
  { prop: "ruleName", label: "失控规则", minWidth: 100 },
  { prop: "qualitativeDesc", label: "定性描述", minWidth: 120 },
  { prop: "isUseName", label: "是否使用", minWidth: 80 },
  { prop: "qcOperatorName", label: "质控操作人", minWidth: 100 },
  { prop: "auditStatusName", label: "审核状态", minWidth: 80 },
  { prop: "auditUserName", label: "审核人", minWidth: 80 },
  { prop: "outOfHandlerUserName", label: "失控处理人", minWidth: 100 },
  { prop: "outOfIsProcessed", label: "失控是否处理", minWidth: 100, format: formatOutOfIsProcessed },
  { prop: "outOfControlReason", label: "失控原因", minWidth: 120 },
  { prop: "outOfCorrectiveMeasure", label: "失控纠正措施", minWidth: 120 },
  { prop: "remark", label: "备注", minWidth: 120, slot: "remark" }
];

const buildRzkPhListRequestParams = () => ({
  batchId: props.batchInfo?.batchId || "",
  concentrationLevel: props.batchInfo?.concentrationLevel || "",
  qcMaterialId: props.batchInfo?.qcMaterialId || null,
  date: props.queryForm?.date || "",
  showUnusedData: showUnusedData.value,
  instrumentId: props.queryForm?.instrumentId
});

/**
 * 保存时补齐后端需要的字段名，并去掉报告值前后空格
 */
const buildSaveItem = (item) => ({
  ...item,
  emptyValue: item.emptyValue?.toString().trim() || "",
  itemName: item.itemName,
  targetValue: item.targetValue,
  sdValue: item.stdDev,
  originalValue: item.originalInstrumentResult
});

// 获取列表数据API
const getListApi = async (params) => {
  try {
    const requestParams = buildRzkPhListRequestParams();
    const res = await getCompareInfxoGroupDetail(requestParams);
    if (res.code === 200 && res.data && res.data.length > 0) {
      const records = res.data.map((item, idx) => ({
        ...item,
        rowNo: idx + 1
      }));
      // 备份原始数据（深拷贝，避免引用问题）
      originalData.value = JSON.parse(JSON.stringify(records));
      return {
        code: 200,
        data: {
          records: records,
          total: records.length
        }
      };
    }
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  } catch (error) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }
};

// 行点击事件
const onRowClick = (row) => {
  selectedRow.value = row;
};

// 删除
const handleDelete = async () => {
  if (!selectedRow.value) {
    ElMessage.warning("请先选择要删除的行");
    return;
  }
  // 新增未保存行：直接本地删除，不调用接口
  if (selectedRow.value._isNew) {
    const tableData = tableRef.value?.tableData || [];
    const selectedIndex = tableData.findIndex((item) => item == selectedRow.value);
    if (selectedIndex < 0) {
      ElMessage.warning("该行数据无法删除");
      return;
    }
    tableData.splice(selectedIndex, 1);
    selectedRow.value = null;
    isAdd.value = false;
    ElMessage.success("删除成功");
    return;
  }
  const resultId = selectedRow.value.resultId;
  if (!resultId) {
    ElMessage.warning("该行数据无法删除");
    return;
  }

  // 二次弹窗确认
  const confirm = await ElMessageBox.confirm("是否确实不再使用此条质控？", "删除确认", {
    confirmButtonText: "确定",
    cancelButtonText: "取消",
    type: "warning"
  });
  if (!confirm) {
    return;
  }

  try {
    // 删除前先把这一行的变更日志整理出来，和删除请求一起提交
    const changeLogs = buildDeleteLogs(selectedRow.value);
    const res = await getUpdateProjectDisplayDelete({
      resultId: resultId
      // changeLogs: changeLogs
    });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      selectedRow.value = null;
      refreshTable();
    } else {
      ElMessage.error(res.message || "删除失败");
    }
  } catch (error) {
    console.error("删除失败:", error);
    ElMessage.error("删除失败");
  }
};

// 新增
const handleAdd = () => {
  const tableData = tableRef.value?.tableData || [];
  if (!selectedRow.value || tableData.length === 0) {
    return;
  }
  const selectedIndex = tableData.findIndex((item) => item.resultId === selectedRow.value.resultId);
  if (selectedIndex < 0) {
    return;
  }
  const selectedItem = tableData[selectedIndex];
  const newRow = {
    ...selectedItem,
    _isNew: true,
    rowNo: "",
    resultId: "",
    receiveTime: "",
    emptyValue: "",
    remark: "",

    measuredValue: "",
    measuredValueNumber: "",
    originalInstrumentResult: "",

    outOfControlFlag: "",
    outOfControlFlagName: "",

    labInstrumentQcResultId: ""
  };
  tableData.splice(selectedIndex + 1, 0, newRow);
  selectedRow.value = newRow;
  tableRef.value?.elTableRef?.setCurrentRow(newRow);
  isAdd.value = true;
};

// 编辑
const handleEdit = () => {
  isEditing.value = true;
};

// 保存
const handleSave = async () => {
  const tableData = tableRef.value?.tableData || [];
  if (tableData.length === 0) {
    ElMessage.warning("没有可保存的数据");
    return;
  }

  // 定量：报告指必须是数值
  for (let i = 0; i < tableData.length; i++) {
    const item = tableData[i];
    const index = i + 1;
    // qcType 0 定量 1 定性
    if (item.qcType == 0 && isNaN(item.emptyValue)) {
      ElMessage.error(`第${index}行报告值必须为数值`);
      return;
    }
  }

  isSaving.value = true;
  try {
    const changeLogs = buildChangeLogs(tableData, originalData.value);
    const saveData = tableData
      .map((currentItem) => {
        if (currentItem._isNew) {
          const newItem = buildSaveItem(currentItem);
          delete newItem._isNew;
          delete newItem.rowNo;
          newItem.instrumentTime = props.queryForm?.date;
          return newItem;
        }

        const originalItem = originalData.value.find((orig) => orig.resultId === currentItem.resultId);
        if (!originalItem) {
          return null;
        }

        const emptyValueChanged = currentItem.emptyValue !== originalItem.emptyValue;
        const remarkChanged = currentItem.remark !== originalItem.remark;
        if (!emptyValueChanged && !remarkChanged) {
          return null;
        }

        return {
          ...buildSaveItem(currentItem),
          instrumentTime: props.queryForm?.date
        };
      })
      .filter(Boolean);

    if (saveData.length === 0) {
      ElMessage.info("没有数据变更，无需保存");
      return;
    }

    const res = await getUpdateQcInfo(saveData);
    if (res.code === 200) {
      let judgeAttempted = false;
      let judgeOk = false;
      let judgeMessage = "";

      try {
        const detailRes = await getCompareInfxoGroupDetail(buildRzkPhListRequestParams());
        const rawList = detailRes?.code === 200 && Array.isArray(detailRes.data) ? detailRes.data : [];
        const ids = rawList.map((item) => item?.resultId).filter(Boolean);
        if (ids.length > 0) {
          judgeAttempted = true;
          isJudging.value = true;
          const judgeRes = await getMaterialReProcess({ ids });
          judgeOk = judgeRes?.code === 200;
          judgeMessage = judgeOk ? "" : judgeRes?.message || "重新判定失败";
        }
      } catch (error) {
        judgeAttempted = true;
        judgeOk = false;
        judgeMessage = "重新判定失败";
        console.error("重新判定失败:", error);
      } finally {
        isJudging.value = false;
        await refreshTableAsync();
      }

      const judgeText = judgeAttempted ? (judgeOk ? "重新判定成功" : `重新判定失败${judgeMessage ? `：${judgeMessage}` : ""}`) : "未触发重新判定";
      const finalText = `保存成功，${judgeText}`;
      if (judgeAttempted && !judgeOk) ElMessage.warning(finalText);
      else ElMessage.success(finalText);
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败");
  } finally {
    isSaving.value = false;
    isEditing.value = false;
    isAdd.value = false;
  }
};

// 全部重新判定
const handleReJudge = async () => {
  const tableData = tableRef.value?.tableData || [];
  if (!tableData || tableData.length === 0) {
    ElMessage.warning("没有可重新判定的数据");
    return;
  }

  try {
    await ElMessageBox.confirm("确认对所有数据进行重新判定？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const ids = tableData.map((item) => item.resultId).filter(Boolean);
    if (ids.length === 0) {
      ElMessage.warning("没有有效的数据可以重新判定");
      return;
    }

    isJudging.value = true;
    const res = await getMaterialReProcess({ ids });
    if (res.code === 200) {
      ElMessage.success("重新判定成功");
      refreshTable();
    } else {
      ElMessage.error(res.message || "重新判定失败");
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("重新判定失败:", error);
      ElMessage.error("重新判定失败");
    }
  } finally {
    isJudging.value = false;
  }
};

// 失控处理
const handleOutOfControl = () => {
  const tableData = tableRef.value?.tableData || [];
  if (tableData.length === 0) {
    ElMessage.warning("没有需要处理的数据");
    return;
  }
  // 提取表格数据中的 resultId 数组
  const insQcPeriodResultIds = tableData.filter((item) => item.resultId).map((item) => item.resultId);
  // 跳转到失控处理页面，携带 resultId 数组
  if (switchZkComp) {
    switchZkComp("/skcl", { insQcPeriodResultIds });
  } else {
    ElMessage.warning("无法跳转到失控处理页面");
  }
};

// 刷新表格
const refreshTable = (reset = false) => {
  isEditing.value = false;
  isAdd.value = false;
  selectedRow.value = null;
  tableRef.value?.getList({}, reset);
};

const refreshTableAsync = async (reset = false) => {
  isEditing.value = false;
  isAdd.value = false;
  selectedRow.value = null;
  await tableRef.value?.getList({}, reset);
};

const handleShowUnusedChange = () => {
  refreshTable(true);
};
/**
 * 数字小数点补全格式化
 * row.scalePadding: 1 = 强制补零；0 = 不补零
 * row.scale: 保留小数位数
 */
const formatNumber = (val, row) => {
  if (!val) return "";
  const num = Number(val);
  if (isNaN(num)) return val;
  const scale = Number(row?.scale) || 0;
  return row?.scalePadding == 1
    ? num.toFixed(scale) // 强制补零：1.1 → "1.100"
    : String(parseFloat(num.toFixed(scale))); // 不补零：1.100 → "1.1"
};

// 获取状态颜色
const getStatusColor = (status) => {
  if (status === null || status === undefined || status === "") {
    return;
  }
  const val = Number(status);
  const list = LOCAL_DICTS?.ZKZT_COLORS || [];
  const hit = list.find((x) => Number(x?.value) === val);
  return hit?.color || "#999";
};
// 暴露方法给父组件
defineExpose({
  refreshTable
});

onMounted(() => {
  refreshTable();
});
</script>

<style lang="scss" scoped>
.ph-container {
  padding: 0px 12px;
}
</style>
