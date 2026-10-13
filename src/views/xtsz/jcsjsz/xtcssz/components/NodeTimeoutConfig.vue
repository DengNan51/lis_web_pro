<script setup>
import { computed, ref } from "vue";
import { timeoutNodes, parseTimeoutRules, stringifyTimeoutRules } from "./nodeTimeoutConfig.js";

const props = defineProps({
  groupName: { type: String, required: true },
  disabled: { type: Boolean, default: false }
});
const modelValue = defineModel({ type: String, required: true });
const emit = defineEmits(["confirm"]);
const visible = ref(false);
const rows = ref([]);
const errorMessage = ref("");
const invalidConfig = ref(false);

// 页面只显示规则数量，已有错误数据明确提示，避免误认为未配置。
const summary = computed(() => {
  try {
    const count = parseTimeoutRules(modelValue.value).length;
    return count ? `已配置 ${count} 项` : "不监控";
  } catch (error) {
    return "配置格式错误";
  }
});

// 每次打开重新解析参数，取消编辑不会修改父页面参数。
const openDialog = () => {
  if (props.disabled) return;
  errorMessage.value = "";
  invalidConfig.value = false;
  rows.value = [];
  try {
    rows.value = parseTimeoutRules(modelValue.value);
  } catch (error) {
    invalidConfig.value = true;
    errorMessage.value = error.message;
  }
  visible.value = true;
};

// 终点必须晚于起点，且只可选择核收、检验时间、初审、审核。
const getEndNodes = (startNodeCode) => {
  const startIndex = timeoutNodes.findIndex((node) => node.code == startNodeCode);
  return timeoutNodes.filter((node, index) => index >= 4 && index > startIndex);
};

// 已被其他行选择的组合不可再次选择。
const isCombinationUsed = (startNodeCode, endNodeCode, rowIndex) => rows.value.some((row, index) => index != rowIndex && row.startNodeCode == startNodeCode && row.endNodeCode == endNodeCode);

// 切换起点后清除不再有效或重复的终点，要求用户重新选择。
const changeStartNode = (row, index) => {
  if (!getEndNodes(row.startNodeCode).some((node) => node.code == row.endNodeCode) || isCombinationUsed(row.startNodeCode, row.endNodeCode, index)) {
    row.endNodeCode = "";
  }
};

// 最多添加文档规定的 22 个合法组合，不预设监控时长。
const addRule = () => {
  rows.value.push({ startNodeCode: "", endNodeCode: "", maxMinutes: undefined });
};

// 删除规则后只更新弹窗草稿。
const removeRule = (index) => rows.value.splice(index, 1);

// 用户主动选择重新配置后，才允许用新规则替换原有无效数据。
const reconfigure = () => {
  invalidConfig.value = false;
  errorMessage.value = "";
  rows.value = [];
};

// 校验通过后先回写参数，再通知父页面调用原有保存逻辑。
const confirmConfig = () => {
  if (props.disabled || invalidConfig.value) return;
  try {
    const paramValue = stringifyTimeoutRules(rows.value);
    modelValue.value = paramValue;
    visible.value = false;
    emit("confirm");
  } catch (error) {
    errorMessage.value = error.message;
  }
};
</script>

<template>
  <div class="flex flex-col items-end gap-1">
    <div class="flex items-center gap-2">
      <span class="text-sm">{{ summary }}</span>
      <el-button size="small" type="primary" plain :disabled="disabled" @click="openDialog">配置</el-button>
    </div>
    <span v-if="disabled" class="text-xs text-gray-500">请选择具体检验组配置节点超时</span>
  </div>
  <el-dialog v-model="visible" title="节点超时配置" width="760px" style="max-width: 94vw" append-to-body :close-on-click-modal="false" destroy-on-close>
    <p class="mb-3">检验组：{{ groupName }}</p>
    <p class="mb-3 text-sm text-gray-500">超过配置分钟数后提醒；不添加规则表示不监控。点击“确定”后自动保存当前页面设置。</p>
    <div v-if="invalidConfig" class="mb-3">
      <p class="mb-2 text-red-500" role="alert">{{ errorMessage }}。原值保留，请检查后重新配置。</p>
      <pre class="mb-3 max-h-32 overflow-auto whitespace-pre-wrap break-all">{{ modelValue }}</pre>
      <el-button type="warning" @click="reconfigure">重新配置</el-button>
    </div>
    <template v-else>
      <div class="max-h-[45vh] overflow-auto">
        <div class="grid grid-cols-[1fr_1fr_180px_60px] gap-3 mb-2 text-sm">
          <span>起点</span><span>终点</span><span>最大时长（分钟）</span><span>操作</span>
        </div>
        <div v-for="(row, index) in rows" :key="index" class="grid grid-cols-[1fr_1fr_180px_60px] gap-3 mb-3 items-center">
          <el-select v-model="row.startNodeCode" placeholder="请选择起点" @change="changeStartNode(row, index)">
            <el-option v-for="node in timeoutNodes.slice(0, -1)" :key="node.code" :label="node.name" :value="node.code" />
          </el-select>
          <el-select v-model="row.endNodeCode" placeholder="请选择终点" :disabled="!row.startNodeCode">
            <el-option v-for="node in getEndNodes(row.startNodeCode)" :key="node.code" :label="node.name" :value="node.code" :disabled="isCombinationUsed(row.startNodeCode, node.code, index)" />
          </el-select>
          <el-input-number v-model="row.maxMinutes" :min="1" :max="Number.MAX_SAFE_INTEGER" :precision="0" :step="1" step-strictly controls-position="right" class="!w-full" />
          <el-button type="danger" link @click="removeRule(index)">删除</el-button>
        </div>
        <p v-if="!rows.length" class="py-4 text-center text-gray-500">不监控节点超时，添加规则后开启监控</p>
      </div>
      <el-button :disabled="rows.length >= 22" @click="addRule">添加规则</el-button>
      <p v-if="errorMessage" class="mt-3 text-red-500" role="alert">{{ errorMessage }}</p>
    </template>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :disabled="invalidConfig" @click="confirmConfig">确定</el-button>
    </template>
  </el-dialog>
</template>
