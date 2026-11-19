<script setup>
import { ref, watch } from "vue";
import { ElMessage } from "element-plus";
import { formatVerifyNumber, queryVerifyHistory } from "@/api/server/sjgl/reagentVerify";

// 查询任务所在仪器上任务项目的历史检验结果，勾选后作为旧批次结果引入录入表格。
const visible = defineModel({ type: Boolean });
const props = defineProps({ taskId: { type: Number, default: null }, items: { type: Array, default: () => [] } });
const emit = defineEmits(["import"]);

const formatDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const queryType = ref("barcode");
const barCode = ref("");
const itemId = ref(null);
const minValue = ref("");
const maxValue = ref("");
const startDate = ref("");
const endDate = ref("");
const loading = ref(false);
const records = ref([]);
const selected = ref([]);

const itemLabel = (item) => item.itemShortName || item.itemName;
const valueOf = (row, id) => formatVerifyNumber(row.values.find((value) => value.itemId == id)?.value);

// 每次打开默认查近 30 天并清空上次结果。
watch(visible, (value) => {
  if (!value) return;
  const today = new Date();
  endDate.value = formatDate(today);
  startDate.value = formatDate(new Date(today.getTime() - 30 * 24 * 3600 * 1000));
  records.value = [];
  selected.value = [];
});

const query = async () => {
  const data = { taskId: props.taskId, queryType: queryType.value, startDate: startDate.value || null, endDate: endDate.value || null };
  if (queryType.value == "barcode") {
    if (!barCode.value.trim()) return ElMessage.warning("请输入条码号");
    data.barCode = barCode.value.trim();
  } else {
    if (!itemId.value) return ElMessage.warning("请选择项目");
    if (!startDate.value || !endDate.value) return ElMessage.warning("请选择开始日期和结束日期");
    for (const [label, text] of [["结果下限", minValue.value], ["结果上限", maxValue.value]]) {
      if (String(text).trim() && !/^-?\d+(\.\d+)?$/.test(String(text).trim())) return ElMessage.warning(`${label}不是有效数字`);
    }
    data.itemId = itemId.value;
    data.minValue = String(minValue.value).trim() || null;
    data.maxValue = String(maxValue.value).trim() || null;
  }
  loading.value = true;
  try {
    const res = await queryVerifyHistory(data);
    records.value = res.data || [];
    if (!records.value.length) ElMessage.info("未查询到该仪器上的历史结果");
  } finally {
    loading.value = false;
  }
};

const confirmImport = () => {
  if (!selected.value.length) return ElMessage.warning("请勾选要引入的标本");
  emit("import", selected.value);
  visible.value = false;
};
</script>

<template>
  <el-dialog v-model="visible" class="verification-table-dialog" title="引入历史数据查询" width="1000px" append-to-body :close-on-click-modal="false">
    <el-tabs v-model="queryType">
      <el-tab-pane label="条码号查询" name="barcode" />
      <el-tab-pane label="项目结果区间查询" name="range" />
    </el-tabs>
    <div class="history-filters">
      <label v-if="queryType == 'barcode'" class="barcode-field">输入历史样本条码号<el-input v-model="barCode" placeholder="输入条码号" clearable @keyup.enter="query" /></label>
      <template v-else>
        <label>项目名称<el-select v-model="itemId" filterable placeholder="选择任务内的项目"><el-option v-for="item in items" :key="item.itemId" :label="itemLabel(item)" :value="item.itemId" /></el-select></label>
        <label>结果下限<el-input v-model="minValue" placeholder="输入结果下限" /></label>
        <label>结果上限<el-input v-model="maxValue" placeholder="输入结果上限" /></label>
      </template>
      <label>开始日期<el-date-picker v-model="startDate" type="date" value-format="YYYY-MM-DD" placeholder="选择开始日期" /></label>
      <label>结束日期<el-date-picker v-model="endDate" type="date" value-format="YYYY-MM-DD" placeholder="选择结束日期" /></label>
      <div class="query-action"><el-button type="primary" :loading="loading" @click="query">查询</el-button></div>
    </div>
    <p class="muted">只查询本任务所在仪器上的结果，最多返回 200 份报告；非数字结果不显示。</p>
    <el-table v-loading="loading" :data="records" border height="100%" @selection-change="(rows) => (selected = rows)">
      <el-table-column type="selection" width="48" />
      <el-table-column prop="barCode" label="条码号" min-width="140" />
      <el-table-column prop="sampleNo" label="样本号" width="100" />
      <el-table-column prop="testTime" label="检验时间" width="165" />
      <el-table-column v-for="item in items" :key="item.itemId" :label="itemLabel(item)" min-width="90" align="center">
        <template #default="{ row }">{{ valueOf(row, item.itemId) }}</template>
      </el-table-column>
    </el-table>
    <template #footer><el-button @click="visible = false">关闭</el-button><el-button type="primary" @click="confirmImport">引入为旧批次结果（{{ selected.length }}）</el-button></template>
  </el-dialog>
</template>

<style scoped>
.history-filters { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 24px; padding: 20px 0 12px; }
.history-filters label { display: flex; flex-direction: column; gap: 12px; color: #606266; font-size: 14px; }
.history-filters :deep(.el-date-editor) { width: 100%; }
.query-action { display: flex; align-items: flex-end; }
</style>
