<template>
  <div class="ph-container h-full flex flex-col overflow-hidden">
    <!-- 按钮区域 -->
    <div class="flex items-center mb-2 mt-3">
      <el-button type="danger" :disabled="isBusy" @click="handleDelete">删除</el-button>
      <el-button v-if="!(isEditing || isAdd)" type="primary" :disabled="!selectedRow?.id || isBusy" @click="handleAdd">新增</el-button>
      <el-button v-if="!(isEditing || isAdd)" type="primary" :disabled="isBusy" @click="handleEdit">编辑</el-button>
      <el-button v-else type="primary" :loading="isSaving" @click="handleSave">保存</el-button>
      <el-button plain :disabled="isBusy" @click="handleOutOfControl">失控处理</el-button>
      <zy-button type="primary" :disabled="isBusy" @click="handleReJudge">全部重新判定</zy-button>
    </div>
    <!-- 复选框区域 -->
    <div class="flex items-center">
      <el-checkbox v-model="checkOptions.excludeCalc">失控数据不参与计算</el-checkbox>
      <el-checkbox v-model="checkOptions.showUnused">显示不使用质控数据</el-checkbox>
    </div>
    <ShowTable class="pb-3" ref="tableRef" :columns="columns" :highlight-current-row="true" :pagination-is-show="false" :get-list-api="getListApi" @handleCurrentChange="onRowClick">
      <!-- 接收时间 - 新增时可编辑 -->
      <template #receiveTime="{ row }">
        <el-time-picker v-if="row._isNew" v-model="row.receiveTime" value-format="HH:mm:ss" format="HH:mm:ss" size="small" placeholder="请选择" clearable class="!w-full" :disabled="row.auditStatus == '1'" />
        <span v-else>{{ row.receiveTime }}</span>
      </template>
      <!-- 报告值 - 可编辑 -->
      <template #emptyValue="{ row }">
        <el-input v-if="isEditing || row._isNew" v-model="row.emptyValue" size="small" placeholder="请输入" clearable :disabled="row.auditStatus == '1'" />
        <span v-else :style="{ color: getStatusColor(row?.outOfControlFlag) }">{{ row?.emptyValue ?? "" }}</span>
      </template>
      <!-- 备注 - 可编辑 -->
      <template #remark="{ row }">
        <el-input v-if="isEditing || row._isNew" v-model="row.remark" size="small" placeholder="请输入" clearable :disabled="row.auditStatus == '1'" />
        <span v-else>{{ row.remark }}</span>
      </template>
      <!-- 是否使用可编辑 -->
      <template #status="{ row }">
        <el-select v-if="isEditing || row._isNew" v-model="row.status" size="small" placeholder="请选择" clearable :disabled="row.auditStatus == '1'" class="!w-full">
          <el-option label="否" :value="0" />
          <el-option label="是" :value="1" />
        </el-select>
        <span v-else>{{ row.statusName }}</span>
      </template>
      <!-- 质控状态 -->
      <template #outOfControlFlagName="{ row }">
        <span class="px-2 py-1 text-white text-[12px]" :style="{ backgroundColor: getStatusColor(row.outOfControlFlag) }">
          {{ row.outOfControlFlagName }}
        </span>
      </template>
    </ShowTable>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, reactive, inject } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import dayjs from "dayjs";
import ShowTable from "@/components/showTable/index.vue";
import { getCompareInfoListByBatch, getCompareInfoSave, getCompareInfoDelete, getMaterialReProcess } from "@/api/server/zk/yzk_dnd.js";
import LOCAL_DICTS from "@/stores/localDicts.js";
const emit = defineEmits(["saved"]);
// 注入切换组件的方法
const switchZkComp = inject("switchZkComp", null);
// 接收父组件传递的批号信息
const props = defineProps({
  batchInfo: {
    type: Object,
    default: null
  },
  selectedItem: {
    type: Object,
    default: null
  },
  dateRange: {
    type: Array,
    default: () => []
  }
});
// 是否编辑状态
const isEditing = ref(false);
const isAdd = ref(false);
const isSaving = ref(false);
const isJudging = ref(false);
const isBusy = computed(() => isSaving.value || isJudging.value);

// 复选框选项
const checkOptions = reactive({
  excludeCalc: true,
  showUnused: true
});

// 表格引用
const tableRef = ref();

const originalTableData = ref([]);

// 选中行
const selectedRow = ref(null);

/** 失控是否处理：0-未处理, 1-已处理, 2-已审核；无值显示空 */
const formatOutOfIsProcessed = (row) => {
  const v = row?.outOfIsProcessed;
  if (v === null || v === undefined || v === "") return "";
  const n = Number(v);
  const map = { 0: "未处理", 1: "已处理", 2: "已审核" };
  return map[n] ?? "";
};

// 列配置（使用接口返回的字段）
const columns = ref([
  { prop: "receiveDate", label: "接收日期", minWidth: 100 },
  { prop: "receiveTime", label: "接收时间", minWidth: 100, slot: "receiveTime" },
  { prop: "emptyValue", label: "报告值", minWidth: 100, slot: "emptyValue" },
  { prop: "originalInstrumentResult", label: "仪器原始结果", minWidth: 110 },
  { prop: "targetValue", label: "靶值", minWidth: 80 },
  { prop: "sdValue", label: "标准差", minWidth: 80 },
  { prop: "cvValue", label: "CV", minWidth: 80 },
  { prop: "allowedCv", label: "允许CV", minWidth: 80 },
  { prop: "teaValue", label: "TEa", minWidth: 80 },
  { prop: "allowedTea", label: "允许TEa", minWidth: 80 },
  { prop: "calculatedTargetValue", label: "计算靶值", minWidth: 80 },
  { prop: "calculatedSd", label: "计算SD", minWidth: 80 },
  { prop: "calculatedCv", label: "计算CV", minWidth: 80 },
  { prop: "outOfControlFlagName", label: "质控状态", minWidth: 80, slot: "outOfControlFlagName" },
  { prop: "outOfControlRule", label: "失控规则", minWidth: 100 },
  { prop: "qualitativeDescription", label: "定性描述", minWidth: 100 },
  { prop: "status", label: "是否使用", minWidth: 80, slot: "status" },
  { prop: "operator", label: "操作者", minWidth: 80 },
  { prop: "outOfIsProcessed", label: "失控是否处理", minWidth: 100, format: formatOutOfIsProcessed },
  { prop: "outOfControlReason", label: "失控原因", minWidth: 120 },
  { prop: "outOfCorrectiveMeasure", label: "失控纠正措施", minWidth: 120 },
  { prop: "remark", label: "备注", minWidth: 120, slot: "remark" }
]);

const buildPhListRequestParams = () => ({
  instrumentId: props.selectedItem?.instrumentId,
  itemId: props.selectedItem?.itemId,
  startTime: props.dateRange?.[0] || "",
  endTime: props.dateRange?.[1] || "",
  batchId: props.batchInfo?.resultId,
  outOfControlDateFlag: checkOptions.excludeCalc ? 1 : 0,
  deleteDateFlag: checkOptions.showUnused ? 1 : 0
});

// 获取列表数据API
const getListApi = async (params) => {
  // 如果没有选中项目或批号信息，返回空数据
  if (!props.selectedItem || !props.batchInfo) {
    return {
      code: 200,
      data: {
        records: [],
        total: 0
      }
    };
  }

  try {
    const requestParams = buildPhListRequestParams();
    const res = await getCompareInfoListByBatch(requestParams);
    if (res.code === 200 && res.data) {
      originalTableData.value = (res.data || []).map((item) => ({ ...item }));
      return {
        code: 200,
        data: {
          records: res.data || [],
          total: res.data?.length || 0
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
    ElMessage.warning("请先选择要删除的数据");
    return;
  }
  // 新增未保存行：直接本地删除，不调用接口
  if (selectedRow.value._isNew) {
    const tableData = tableRef.value?.tableData || [];
    const selectedIndex = tableData.findIndex((item) => item == selectedRow.value);
    if (selectedIndex < 0) {
      ElMessage.warning("当前数据无法删除");
      return;
    }
    tableData.splice(selectedIndex, 1);
    selectedRow.value = null;
    isAdd.value = false;
    ElMessage.success("删除成功");
    return;
  }
  // id 为空时禁止删除
  if (!selectedRow.value.id) {
    ElMessage.warning("当前数据id为空，无法删除");
    return;
  }

  try {
    await ElMessageBox.confirm("是否确实不再使用此条质控？", "提示", {
      confirmButtonText: "确定",
      cancelButtonText: "取消",
      type: "warning"
    });

    const res = await getCompareInfoDelete({ ids: [selectedRow.value.id] });
    if (res.code === 200) {
      ElMessage.success("删除成功");
      selectedRow.value = null;
      refreshTable();
      // 删除后通知父组件重新计算图表数据
      emit("saved");
    } else {
      ElMessage.error(res.message || "删除失败");
    }
  } catch (error) {
    if (error !== "cancel") {
      console.error("删除失败:", error);
      ElMessage.error("删除失败");
    }
  }
};

// 新增
const handleAdd = () => {
  const tableData = tableRef.value?.tableData;
  if (!tableData || !selectedRow.value) return;

  const selectedIndex = tableData.findIndex((item) => item.id === selectedRow.value.id);
  if (selectedIndex < 0) return;

  const selectedItem = tableData[selectedIndex];

  const newRow = {
    ...selectedItem,
    _isNew: true,
    id: "",
    receiveTime: "",
    emptyValue: "",
    remark: "",
    status: 0,
    measuredValue: "",
    measuredValueNumber: "",
    originalInstrumentResult: "",

    outOfControlFlag: "",
    outOfControlFlagName: "",

    labInstrumentQcResultId: ""
  };

  console.log(newRow);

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
  for (let i = 0; i < tableData.length; i++) {
    const item = tableData[i];
    const index = i + 1;
    if (item.id && !item?.emptyValue) {
      ElMessage.error(`第${index}行报告值不能为空`);
      return;
    }
    // qcType 0 定量 1 定性
    if (item.qcType == 0 && isNaN(item.emptyValue)) {
      ElMessage.error(`第${index}行报告值必须为数值`);
      return;
    }
  }

  try {
    isSaving.value = true;

    // 提交时去掉报告值前后空格
    const saveData = tableData
      .map((item) => {
        if (item._isNew) {
          return {
            ...item,
            emptyValue: item.emptyValue?.toString().trim()
          };
        }

        const originItem = originalTableData.value.find((row) => row.id === item.id);
        if (!originItem) return null;

        // Check if any field has changed
        const hasChange = item.emptyValue !== originItem.emptyValue || item.remark !== originItem.remark || item.status !== originItem.status;

        return hasChange
          ? {
              ...item,
              emptyValue: item.emptyValue?.toString().trim()
            }
          : null;
      })
      .filter(Boolean);

    if (saveData.length === 0) {
      // 没有数据变化
      ElMessage.info("没有数据变更，无需保存");
      return;
    }

    const res = await getCompareInfoSave(saveData);
    if (res.code === 200) {
      let judgeAttempted = false;
      let judgeOk = false;
      let judgeMessage = "";

      try {
        const detailRes = await getCompareInfoListByBatch(buildPhListRequestParams());
        const ids = (detailRes?.data || []).map((item) => item?.id).filter(Boolean);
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
        emit("saved");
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
  // 验证日期范围
  if (!props.dateRange || props.dateRange.length !== 2) {
    ElMessage.warning("请选择日期范围");
    return;
  }

  // 使用 dayjs 计算日期差异
  const diffDays = dayjs(props.dateRange[1]).diff(dayjs(props.dateRange[0]), "day");

  if (diffDays > 31) {
    ElMessage.warning("筛选日期范围不能大于31天，请缩小筛选日期范围！");
    return;
  }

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

    // 过滤掉空id
    const ids = tableData.filter((item) => item.id).map((item) => item.id);

    if (ids.length === 0) {
      ElMessage.warning("没有有效的数据可以重新判定");
      return;
    }

    isJudging.value = true;
    const res = await getMaterialReProcess({ ids });
    if (res.code === 200) {
      ElMessage.success("重新判定成功");
      refreshTable();
      emit("saved");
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
  const insQcPeriodResultIds = tableData.filter((item) => item.id).map((item) => item.id);
  // 跳转到失控处理页面，携带 resultId 数组
  if (switchZkComp) {
    switchZkComp("/skcl", { insQcPeriodResultIds });
  } else {
    ElMessage.warning("无法跳转到失控处理页面");
  }
  console.log("失控处理");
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
// 刷新表格
const refreshTable = (reset = false) => {
  isEditing.value = false;
  isAdd.value = false;
  isSaving.value = false;

  tableRef.value?.getList({}, reset);
};

const refreshTableAsync = async (reset = false) => {
  isEditing.value = false;
  isAdd.value = false;
  isSaving.value = false;

  await tableRef.value?.getList({}, reset);
};

// 监听复选框变化，重新查询表格
watch(
  () => checkOptions.excludeCalc,
  () => {
    refreshTable();
  }
);

watch(
  () => checkOptions.showUnused,
  () => {
    refreshTable();
  }
);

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

  .status-tag {
    display: inline-block;
    padding: 2px 8px;
    font-size: 12px;
    border-radius: 2px;
    color: #fff;
  }

  .status-in-control {
    background-color: #52c41a;
  }

  .status-warning {
    background-color: #faad14;
  }

  .status-out-control {
    background-color: #f5222d;
  }
}
</style>
