<script setup>
import { onBeforeUnmount, ref, watch } from "vue";
import { useLisWebSocket } from "@/stores/lisWebSocket";
import { markPushed } from "@/api/server/ybjy/ybjy_left_yb.js";

const lisWebSocket = useLisWebSocket();
const records = ref([]);
const submitting = ref(false);
const errorMessage = ref("");
const confirmedIds = new Set();
let sessionVersion = 0;

// 弹窗打开后仅由确认操作或退出登录关闭，列表刷新不改变打开状态。
const visible = ref(false);

// 每次消息替换完整列表；空列表仍保持已打开弹窗，等待用户确认。
const receiveTimeout = (data) => {
  if (!lisWebSocket.enabled) return;
  records.value = data.records.filter((record) => !confirmedIds.has(record.id));
  if (records.value.length) visible.value = true;
  errorMessage.value = "";
};

const unsubscribe = lisWebSocket.subscribe(receiveTimeout);

// 退出登录清空会话，并使尚未返回的标记请求失效。
watch(() => lisWebSocket.enabled, (enabled) => {
  if (enabled) return;
  sessionVersion += 1;
  records.value = [];
  visible.value = false;
  confirmedIds.clear();
  submitting.value = false;
  errorMessage.value = "";
}, { flush: "sync" });

// 固定本次展示的 ID 批量确认，请求期间新增记录留待下一次确认。
const confirmReminder = async () => {
  if (submitting.value) return;
  // 刷新为空后允许确认关闭，不向后端提交空 ID。
  if (!records.value.length) {
    visible.value = false;
    return;
  }
  const ids = records.value.map((record) => record.id);
  const requestVersion = sessionVersion;
  submitting.value = true;
  errorMessage.value = "";
  try {
    const res = await markPushed({ ids });
    if (requestVersion != sessionVersion) return;
    if (res.code != 200) {
      errorMessage.value = res.message;
      return;
    }
    ids.forEach((id) => confirmedIds.add(id));
    records.value = records.value.filter((record) => !confirmedIds.has(record.id));
    if (!records.value.length) visible.value = false;
  } catch (error) {
    if (requestVersion != sessionVersion) return;
    errorMessage.value = "确认失败，请再次点击确认提醒";
  } finally {
    if (requestVersion == sessionVersion) submitting.value = false;
  }
};

onBeforeUnmount(unsubscribe);
</script>

<template>
  <el-dialog :model-value="visible" title="检验节点超时提醒" width="1300px" style="max-width: 94vw" append-to-body :show-close="false" :close-on-click-modal="false" :close-on-press-escape="false" :trap-focus="true" :z-index="10000" @keydown.stop @keyup.stop>
    <p class="mb-3">存在节点超时的样本，请确认以下提醒后继续操作。</p>
    <!-- 溢出内容悬停显示完整提示，提示层级高于弹窗。 -->
    <el-table :data="records" row-key="id" max-height="55vh" border show-overflow-tooltip :tooltip-options="{ zIndex: 10001 }">
      <el-table-column prop="testGroupName" show-overflow-tooltip label="检验组" min-width="140" />
      <el-table-column prop="testGroupId" show-overflow-tooltip label="检验组 ID" width="110" />
      <el-table-column prop="nodeName" show-overflow-tooltip label="节点组合" min-width="180" />
      <el-table-column prop="barCode" show-overflow-tooltip label="条码号" min-width="180" />
      <el-table-column prop="sampleNo" show-overflow-tooltip label="样本号" min-width="120" />
      <el-table-column prop="patientName" show-overflow-tooltip label="患者" min-width="220" />
      <el-table-column show-overflow-tooltip label="提醒类型" width="120">
        <template #default="{ row }">{{ row.timeoutType == 'pending' ? '在途超时' : '事后提醒' }}</template>
      </el-table-column>
      <el-table-column show-overflow-tooltip label="超时分钟数" width="130">
        <template #default="{ row }"><span class="text-red-500">{{ row.overtimeMinutes }} 分钟</span></template>
      </el-table-column>
    </el-table>
    <p class="mt-3">待确认 {{ records.length }} 条</p>
    <p v-if="errorMessage" class="mt-3 text-red-500" role="alert">{{ errorMessage }}</p>
    <template #footer>
      <el-button type="primary" :loading="submitting" :disabled="submitting" @click="confirmReminder">确认全部提醒</el-button>
    </template>
  </el-dialog>
</template>
