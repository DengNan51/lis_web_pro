<script setup>
import { ref } from "vue";

const visible = ref(false);
const activeRow = ref({});

// 工作台先展示入库单信息，打印和扫码绑定待接入接口。
const open = (row) => {
  activeRow.value = row;
  visible.value = true;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="条码绑定工作台" width="720px" append-to-body destroy-on-close :close-on-click-modal="false">
    <div class="text-[#e6a23c] mb-[20px]">请严格按照系统顺序，打印一张、贴一盒、扫一次</div>
    <div class="flex justify-between mb-[12px]"><span>绑贴进度</span><span>0/{{ activeRow.quantity }}</span></div>
    <div class="h-[8px] rounded bg-[#ebeef5] mb-[24px]"></div>
    <div class="font-bold mb-[12px]">当前打印出的标签</div>
    <div class="border border-[#e5e6eb] rounded p-[20px] min-h-[160px]">
      <div class="text-[16px] mb-[12px]">{{ activeRow.productName }}</div>
      <div>批号：{{ activeRow.batchNo }}</div>
    </div>
    <div class="mt-[24px] mb-[12px]">请将条码贴到盒子上后，扫描绑定</div>
    <!-- 尚无绑定接口，禁止将本地输入当作实际绑定成功。 -->
    <el-input placeholder="等待扫描" disabled />
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" disabled>绑定完成</el-button>
    </template>
  </el-dialog>
</template>
