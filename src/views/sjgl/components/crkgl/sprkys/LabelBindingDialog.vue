<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";

const visible = ref(false);
const activeRow = ref({});
const barcode = ref("");
const scannedBarcodes = ref([]);
// 扫码进度仅用于当前弹窗的静态演示，不代表后端绑定结果。
const progress = computed(() => activeRow.value.quantity ? scannedBarcodes.value.length / activeRow.value.quantity * 100 : 0);

// 每次打开重新演示，不保存扫描记录或调用绑定接口。
const open = (row) => {
  activeRow.value = row;
  barcode.value = "";
  scannedBarcodes.value = [];
  visible.value = true;
};

// 演示逐盒扫描和重复提示，真实条码归属校验由后端接口实现。
const scan = () => {
  const value = barcode.value.trim();
  if (!value || scannedBarcodes.value.length >= activeRow.value.quantity) return;
  if (scannedBarcodes.value.includes(value)) {
    ElMessage.warning("该条码已扫描，请勿重复扫描");
    return;
  }
  scannedBarcodes.value.push(value);
  barcode.value = "";
};

// 完成只关闭演示弹窗，不提交或提示实际绑定成功。
const finish = () => {
  if (!activeRow.value.quantity || scannedBarcodes.value.length != activeRow.value.quantity) return;
  ElMessage.info("静态绑定演示完成，未保存实际绑定记录");
  visible.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="条码绑定工作台" width="720px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="text-[#909399] mb-[12px]">静态演示：扫描记录仅在本次弹窗中展示，不执行实际打印或绑定。</div>
    <div class="text-[#e6a23c] mb-[20px]">请严格按照系统顺序，打印一张、贴一盒、扫一次</div>
    <div class="flex justify-between mb-[12px]"><span>绑贴进度</span><span>{{ scannedBarcodes.length }}/{{ activeRow.quantity }}</span></div>
    <div class="h-[8px] rounded bg-[#ebeef5] mb-[24px] overflow-hidden"><div class="h-full bg-[#409eff]" :style="{ width: progress + '%' }"></div></div>
    <div class="font-bold mb-[12px]">当前打印出的标签</div>
    <div class="border border-[#e5e6eb] rounded p-[20px] min-h-[160px]">
      <div class="text-[16px] mb-[12px]">{{ activeRow.productName }}</div>
      <div>批号：{{ activeRow.batchNo }}</div>
    </div>
    <div class="mt-[24px] mb-[12px]">请将条码贴到盒子上后，扫描绑定</div>
    <el-input v-model="barcode" placeholder="等待扫描，回车确认" :disabled="scannedBarcodes.length >= activeRow.quantity" @keyup.enter="scan" />
    <div v-if="scannedBarcodes.length" class="mt-[12px]">最近扫描条码：{{ scannedBarcodes[scannedBarcodes.length - 1] }}</div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :disabled="!activeRow.quantity || scannedBarcodes.length != activeRow.quantity" @click="finish">绑定完成</el-button>
    </template>
  </el-dialog>
</template>
