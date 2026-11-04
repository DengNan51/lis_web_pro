<script setup>
import { computed, nextTick, ref } from "vue";
import { bindLabel, getLabelProgress } from "@/api/server/sjgl/reagentBaseData";

const emit = defineEmits(["closed"]);
const visible = ref(false);
const loading = ref(false);
const scanning = ref(false);
const activeRow = ref({});
const progressData = ref({});
const barcode = ref("");
const lastBarcode = ref("");
const barcodeInput = ref();
const percentage = computed(() => (progressData.value.total ? (progressData.value.bound / progressData.value.total) * 100 : 0));

// 进度保存在后端，关闭弹窗或刷新页面后重新打开可以继续。
const open = async (row) => {
  activeRow.value = { ...row };
  progressData.value = {};
  barcode.value = "";
  lastBarcode.value = "";
  visible.value = true;
  loading.value = true;
  try {
    const res = await getLabelProgress(row.id);
    progressData.value = res.data || {};
  } finally {
    loading.value = false;
  }
};

// 条码的归属、顺序和重复由后端校验，不通过时提示并等待重新扫描。
const scan = async () => {
  const value = barcode.value.trim();
  if (!value || scanning.value || progressData.value.complete) return;
  scanning.value = true;
  try {
    const res = await bindLabel({ detailId: activeRow.value.id, barcode: value });
    progressData.value = res.data || {};
    lastBarcode.value = value;
  } finally {
    barcode.value = "";
    scanning.value = false;
    if (!progressData.value.complete) {
      await nextTick();
      barcodeInput.value?.focus();
    }
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="条码绑定工作台" width="720px" append-to-body destroy-on-close :close-on-click-modal="false" @closed="emit('closed')">
    <div v-loading="loading">
      <div class="text-[#e6a23c] mb-[20px]">请严格按照系统顺序，打印一张、贴一盒、扫一次</div>
      <div class="flex justify-between mb-[12px]"><span>绑贴进度</span><span>{{ progressData.bound || 0 }}/{{ progressData.total || 0 }}</span></div>
      <el-progress :percentage="percentage" :show-text="false" class="mb-[24px]" />
      <div class="font-bold mb-[12px]">当前打印出的标签</div>
      <div class="border border-[#e5e6eb] rounded p-[20px] min-h-[160px]">
        <div class="text-[16px] mb-[12px]">{{ progressData.productName }}</div>
        <div class="mb-[12px]">批号：{{ progressData.batchNo }}</div>
        <div class="mb-[12px]">效期：{{ progressData.expiryDate }}</div>
        <div v-if="progressData.currentBarcode">条码：{{ progressData.currentBarcode }}（第 {{ progressData.currentSeq }} 盒）</div>
        <div v-else-if="progressData.complete" class="text-[#67c23a]">全部标签已绑定</div>
      </div>
      <div class="mt-[24px] mb-[12px]">请将条码贴到盒子上后，扫描绑定</div>
      <el-input ref="barcodeInput" v-model="barcode" placeholder="等待扫描，回车确认" :disabled="progressData.complete || scanning" @keyup.enter="scan" />
      <div v-if="lastBarcode" class="mt-[12px]">最近扫描条码：{{ lastBarcode }}</div>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :disabled="!progressData.complete" @click="visible = false">绑定完成</el-button>
    </template>
  </el-dialog>
</template>
