<script setup>
import { ref } from "vue";

// 保留原型的七项参数及默认值，选项只保存在当前页面，不联动其他业务页面。
const parameters = ref([
  { key: "printLabelOnAcceptance", label: "入库验收是否打印标签", value: false },
  { key: "confirmTransferReview", label: "移库审核是否需要确认", value: false },
  { key: "confirmInventoryLossReview", label: "盘亏审核是否需要确认", value: false },
  { key: "requirePerformanceVerification", label: "库存货品是否需要性能验证后才能使用出库", value: false },
  { key: "useLoginUserAsApplicant", label: "出库申领人是否为登录人", value: true },
  { key: "requireOutboundInstrument", label: "使用出库仪器是否必填", value: false },
  { key: "enableDirectOutbound", label: "是否需要开启直接出库", value: true }
]);
</script>

<template>
  <div class="h-full flex flex-col bg-white">
    <div class="px-[16px] py-[8px] border-b border-[#e5e6eb] text-[14px] font-bold text-[#303133]">系统参数</div>
    <div class="flex-1 overflow-auto px-[16px] py-[8px]">
      <div class="max-w-[900px]">
        <div v-for="item in parameters" :key="item.key" class="flex items-center justify-between gap-[24px] min-h-[56px] py-[12px] border-b border-[#ebeef5]">
          <span class="text-[14px] text-[#303133] leading-[22px]">{{ item.label }}</span>
          <el-radio-group v-model="item.value" :aria-label="item.label" class="shrink-0">
            <el-radio :value="true">是</el-radio>
            <el-radio :value="false">否</el-radio>
          </el-radio-group>
        </div>
      </div>
    </div>
  </div>
</template>
