<script setup>
import { computed, onBeforeUnmount, ref, watch } from "vue";
import { useLisWebSocket } from "@/stores/lisWebSocket";
import { markPushed } from "@/api/server/ybjy/ybjy_left_yb.js";

const lisWebSocket = useLisWebSocket();
const records = ref([]);
const submitting = ref(false);
const errorMessage = ref("");
const confirmedIds = new Set();
let sessionVersion = 0;

// 待确认记录决定阻断状态，不接受弹窗自行关闭。
const visible = computed(() => lisWebSocket.enabled && records.value.length > 0);

// 全局提醒由后端控制推送范围，不按当前页面检验组过滤。
const receiveTimeout = (data) => {
  if (!lisWebSocket.enabled) return;
  data.records.forEach((record) => {
    if (confirmedIds.has(record.id)) return;
    const index = records.value.findIndex((item) => item.id == record.id);
    if (index < 0) records.value.push(record);
    else records.value[index] = record;
  });
};

const unsubscribe = lisWebSocket.subscribe(receiveTimeout);

// 退出登录清空会话，并使尚未返回的标记请求失效。
watch(() => lisWebSocket.enabled, (enabled) => {
  if (enabled) return;
  sessionVersion += 1;
  records.value = [];
  confirmedIds.clear();
  submitting.value = false;
  errorMessage.value = "";
}, { flush: "sync" });

// 固定本次展示的 ID 批量确认，请求期间新增记录留待下一次确认。
const confirmReminder = async () => {
  if (submitting.value || !records.value.length) return;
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
  <el-dialog :model-value="visible" title="检验节点超时提醒" width="1100px" style="max-width: 94vw" append-to-body :show-close="false" :close-on-click-modal="false" :close-on-press-escape="false" :trap-focus="true" :z-index="10000" @keydown.stop @keyup.stop>
    <p class="mb-3">存在节点超时的样本，请确认以下提醒后继续操作。</p>
    <el-table :data="records" row-key="id" max-height="55vh" border>
      <el-table-column prop="testGroupName" label="检验组" min-width="120" />
      <el-table-column prop="testGroupId" label="检验组 ID" width="90" />
      <el-table-column prop="nodeName" label="节点组合" min-width="160" />
      <el-table-column prop="barCode" label="条码号" min-width="150" />
      <el-table-column prop="sampleNo" label="样本号" min-width="110" />
      <el-table-column prop="patientName" label="患者" min-width="90" />
      <el-table-column label="提醒类型" width="100">
        <template #default="{ row }">{{ row.timeoutType == 'pending' ? '在途超时' : '事后提醒' }}</template>
      </el-table-column>
      <el-table-column label="超时分钟数" width="110">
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
