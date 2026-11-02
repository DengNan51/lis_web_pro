<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";

const visible = ref(false);
const activeRow = ref({});
const barcode = ref("");
const scannedBarcodes = ref([]);
// 演示暂按该行登记数量计数，正式标签数量待绑定接口返回。
const progress = computed(() => scannedBarcodes.value.length ? scannedBarcodes.value.length / activeRow.value.quantity * 100 : 0);
// 全部演示条码扫描后才能结束；不代表真实条码已经绑定。
const complete = computed(() => activeRow.value.quantity > 0 && scannedBarcodes.value.length == activeRow.value.quantity);

// 每次打开独立商品行，重新开始本次扫码演示。
const open = (row) => {
  activeRow.value = { ...row };
  barcode.value = "";
  scannedBarcodes.value = [];
  visible.value = true;
};

// 本地只检查本次重复扫描，正式条码归属和顺序由后端实现。
const scan = () => {
  const value = barcode.value.trim();
  if (!value || complete.value) return;
  if (scannedBarcodes.value.includes(value)) {
    ElMessage.warning("该条码已扫描，请勿重复扫描");
    return;
  }
  scannedBarcodes.value.push(value);
  barcode.value = "";
};

// 结束演示不写入库存、不持久化条码。
const finish = () => {
  if (!complete.value) return;
  visible.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="条码绑定工作台" width="720px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="text-[#e6a23c] mb-[20px]">请严格按照系统顺序，打印一张、贴一盒、扫一次</div>
    <div class="flex justify-between mb-[12px]"><span>绑贴进度</span><span>{{ scannedBarcodes.length }}/{{ activeRow.quantity }}</span></div>
    <el-progress :percentage="progress" :show-text="false" class="mb-[24px]" />
    <div class="font-bold mb-[12px]">当前打印出的标签</div>
    <div class="border border-[#e5e6eb] rounded p-[20px] min-h-[160px]">
      <div class="text-[16px] mb-[12px]">{{ activeRow.productName }}</div>
      <div class="mb-[12px]">批号：{{ activeRow.batchNo }}</div>
    </div>
    <div class="mt-[24px] mb-[12px]">请将条码贴到盒子上后，扫描绑定</div>
    <el-input v-model="barcode" placeholder="等待扫描，回车确认" :disabled="complete" @keyup.enter="scan" />
    <div v-if="scannedBarcodes.length" class="mt-[12px]">最近扫描条码：{{ scannedBarcodes[scannedBarcodes.length - 1] }}</div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :disabled="!complete" @click="finish">绑定完成</el-button>
    </template>
  </el-dialog>
</template>
