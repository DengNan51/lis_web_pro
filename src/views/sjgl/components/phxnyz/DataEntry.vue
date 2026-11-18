<script setup>
import { onMounted, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import VerificationIcon from "./VerificationIcon.vue";
import HistoryQueryDialog from "./HistoryQueryDialog.vue";
import { getVerifyTaskData, getVerifyTaskOptions, saveVerifyTaskData } from "@/api/server/sjgl/reagentVerify";

const taskId = defineModel("taskId", { type: Number, default: null });
const emit = defineEmits(["navigate"]);

// 状态标签颜色：进行中、通过、未通过、部分未通过。
const VERIFY_STATUS_TAG = { 1: "warning", 2: "success", 3: "danger", 4: "danger" };

const DEFAULT_ROWS = 5;
const NUMBER_PATTERN = /^-?\d+(\.\d+)?$/;
const loading = ref(false);
const saving = ref(false);
const historyVisible = ref(false);
const taskOptions = ref([]);
const task = ref(null);
const items = ref([]);
const rows = ref([]);

const itemLabel = (item) => `${item.itemShortName || item.itemName}${item.unit ? `（${item.unit}）` : ""}`;
const toText = (value) => (value === null || value === undefined ? "" : String(Number(value)));
// 一行的结果按项目ID索引，便于表格单元格双向绑定。
const createRow = (source = {}) => {
  const values = {};
  items.value.forEach((item) => { values[item.itemId] = { oldValue: "", newValue: "" }; });
  (source.values || []).forEach((value) => {
    if (values[value.itemId]) values[value.itemId] = { oldValue: toText(value.oldValue), newValue: toText(value.newValue) };
  });
  return { testDate: source.testDate || "", sampleNo: source.sampleNo || "", barCode: source.barCode || "", reportId: source.reportId || null, values };
};
const isEmptyRow = (row) => !row.testDate && !row.sampleNo && Object.values(row.values).every((value) => !value.oldValue && !value.newValue);

const loadTaskOptions = async () => {
  const res = await getVerifyTaskOptions();
  taskOptions.value = res.data || [];
  if (!taskId.value && taskOptions.value.length) taskId.value = taskOptions.value[0].id;
};
const loadData = async () => {
  task.value = null;
  items.value = [];
  rows.value = [];
  if (!taskId.value) return;
  loading.value = true;
  try {
    const res = await getVerifyTaskData(taskId.value);
    task.value = res.data.task;
    items.value = res.data.items || [];
    rows.value = (res.data.rows || []).map(createRow);
    while (rows.value.length < DEFAULT_ROWS) rows.value.push(createRow());
  } finally {
    loading.value = false;
  }
};

const addRow = () => { rows.value.push(createRow()); };
const removeRow = (index) => { rows.value.splice(index, 1); };
// 清空输入值，保留当前表格行数。
const clearValues = async () => {
  await ElMessageBox.confirm("确定清空列表中所有结果？清空后需点击保存才会生效。", "提示", { type: "warning" });
  rows.value.forEach((row) => { Object.values(row.values).forEach((value) => { value.oldValue = ""; value.newValue = ""; }); });
};

// 历史数据作为旧批次结果引入：先填充空行，不够再追加。
const importHistory = (records) => {
  const emptyIndexes = rows.value.map((row, index) => (isEmptyRow(row) ? index : -1)).filter((index) => index >= 0);
  records.forEach((record) => {
    const row = createRow({ testDate: (record.testTime || "").slice(0, 10), sampleNo: record.sampleNo, barCode: record.barCode, reportId: record.reportId });
    record.values.forEach((value) => { if (row.values[value.itemId]) row.values[value.itemId].oldValue = toText(value.value); });
    if (emptyIndexes.length) rows.value.splice(emptyIndexes.shift(), 1, row);
    else rows.value.push(row);
  });
  ElMessage.success(`已引入 ${records.length} 个标本的旧批次结果，请补录新批次结果后保存`);
};

const saveRows = async () => {
  const payload = [];
  for (let index = 0; index < rows.value.length; index++) {
    const row = rows.value[index];
    if (isEmptyRow(row)) continue;
    const values = [];
    for (const item of items.value) {
      const value = row.values[item.itemId];
      for (const [key, label] of [["oldValue", "旧批号"], ["newValue", "新批号"]]) {
        const text = String(value[key] ?? "").trim();
        if (text && !NUMBER_PATTERN.test(text)) return ElMessage.warning(`第 ${index + 1} 行 ${itemLabel(item)} ${label}结果“${text}”不是有效数字`);
      }
      const oldValue = String(value.oldValue ?? "").trim();
      const newValue = String(value.newValue ?? "").trim();
      if (oldValue || newValue) values.push({ itemId: item.itemId, oldValue: oldValue || null, newValue: newValue || null });
    }
    payload.push({ testDate: row.testDate || null, sampleNo: row.sampleNo.trim() || null, barCode: row.barCode || null, reportId: row.reportId, values });
  }
  saving.value = true;
  try {
    await saveVerifyTaskData({ taskId: taskId.value, rows: payload });
    await loadData();
    ElMessage.success(`保存成功，任务状态：${task.value?.statusName || "-"}`);
  } finally {
    saving.value = false;
  }
};

watch(taskId, loadData);
onMounted(async () => {
  const initial = taskId.value;
  await loadTaskOptions();
  // 未带入任务时 loadTaskOptions 会选中第一个任务，由 watch 负责加载。
  if (taskId.value === initial) loadData();
});
</script>

<template>
  <section v-loading="loading" class="verification-table-page">
    <div class="toolbar">
      <h3 class="section-title entry-title">数据录入</h3>
      <span>验证任务</span>
      <el-select v-model="taskId" filterable placeholder="请选择验证任务" style="width: 260px">
        <el-option v-for="item in taskOptions" :key="item.id" :label="item.taskNo" :value="item.id"><span>{{ item.taskNo }}</span><span class="option-hint">{{ item.instrumentName }}</span></el-option>
      </el-select>
    </div>
    <el-empty v-if="!task && !loading" description="暂无验证任务，请先在“验证任务”中新建" />
    <template v-if="task">
      <div class="task-info">
        <div><span>任务编号</span>{{ task.taskNo }}</div>
        <div><span>仪器</span>{{ task.instrumentName }}</div>
        <div><span>更换试剂</span>{{ task.productName }}</div>
        <div><span>批次对比</span>{{ task.oldBatchNo }} → {{ task.newBatchNo }}</div>
        <div><span>状态</span><el-tag :type="VERIFY_STATUS_TAG[task.status] || 'info'" size="small">{{ task.statusName }}</el-tag></div>
      </div>
      <div class="toolbar">
        <el-button type="primary" @click="addRow"><VerificationIcon name="plus" class="action-icon" />新增一行</el-button>
        <el-button @click="historyVisible = true"><VerificationIcon name="search" class="action-icon" />历史数据查询</el-button>
        <el-button @click="clearValues"><VerificationIcon name="delete" class="action-icon" />清空列表所有值</el-button>
        <el-button class="save-button" type="primary" plain :loading="saving" @click="saveRows">保存新批号验证数据</el-button>
        <el-button @click="emit('navigate', 'analysis', taskId)"><VerificationIcon name="analysis" class="action-icon" />查看分析</el-button>
      </div>
      <el-table :data="rows" border height="100%">
        <el-table-column type="index" label="行号" width="65" fixed="left" />
        <el-table-column label="检验日期" width="170" fixed="left"><template #default="{ row }"><el-date-picker v-model="row.testDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width: 100%" /></template></el-table-column>
        <el-table-column label="样本号" width="130" fixed="left"><template #default="{ row }"><el-input v-model="row.sampleNo" maxlength="50" :title="row.barCode ? `条码号：${row.barCode}` : ''" /></template></el-table-column>
        <el-table-column v-for="item in items" :key="item.itemId" :label="itemLabel(item)" align="center">
          <el-table-column :label="`旧批号 ${task.oldBatchNo}`" min-width="120" align="center"><template #default="{ row }"><el-input v-model="row.values[item.itemId].oldValue" /></template></el-table-column>
          <el-table-column :label="`新批号 ${task.newBatchNo}`" min-width="120" align="center"><template #default="{ row }"><el-input v-model="row.values[item.itemId].newValue" /></template></el-table-column>
        </el-table-column>
        <el-table-column label="操作" width="70" fixed="right"><template #default="{ $index }"><el-button link type="danger" @click="removeRow($index)">删除</el-button></template></el-table-column>
      </el-table>
      <p class="muted entry-hint">只填写数字；空行不保存。保存后按各项目的有效标本（新旧结果都有）自动重新判定任务状态。</p>
      <HistoryQueryDialog v-model="historyVisible" :task-id="taskId" :items="items" @import="importHistory" />
    </template>
  </section>
</template>

<style scoped>
.entry-title { flex: 1; margin: 0; }
/* 按钮间距统一由工具栏 gap 控制，避免叠加组件默认外边距。 */
.toolbar > .el-button { margin-left: 0; }
.toolbar > .save-button { margin-left: auto; }
.task-info { display: grid; grid-template-columns: repeat(5, 1fr); gap: 20px; padding: 20px; background: #f5f7fa; border: 1px solid #e5e6eb; border-radius: 4px; margin-bottom: 20px; font-size: 14px; }
.task-info > div > span:first-child { display: block; color: #909399; margin-bottom: 10px; font-size: 12px; }
.option-hint { float: right; margin-left: 16px; color: #909399; font-size: 12px; }
.entry-hint { margin-top: 12px; }
</style>
