<script setup>
import { ref } from "vue";

const steps = ref(
  Array.from({ length: 30 }, (_, i) => ({
    id: i,
    step: `步骤${i + 1}`,
    stepStyle: {},
    name: "张三"
  }))
);
</script>

<template>
  <el-scrollbar class="h-auto">
    <div class="flex px-[12px] py-[20px]">
      <div v-for="i in steps" :key="JSON.stringify(i)" class="flex flex-col items-center step">
        <div class="text-[14px] text-[#2BA471]" :style="i.stepStyle">{{ i.step }}</div>
        <div class="flex items-center mt-[12px]">
          <div class="w-[56px] h-[2px] bg-[#0052D9] left-w"></div>
          <div class="w-[8px] h-[8px] left-0 right-0 m-auto bg-[#0052D9] rounded-[4px]"></div>
          <div class="w-[56px] h-[2px] bg-[#0052D9] right-w"></div>
        </div>
        <div class="mt-[12px] text-[16px] text-[#000000E6]">{{ i.name }}</div>
      </div>
    </div>
  </el-scrollbar>
</template>

<style scoped lang="scss">
.step:first-child {
  .left-w {
    visibility: hidden;
  }
}
.step:last-child {
  .right-w {
    visibility: hidden;
  }
}
</style>
