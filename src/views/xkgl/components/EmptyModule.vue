<template>
  <div class="h-full w-full bg-white p-[24px]">
    <div class="h-full rounded-[12px] border border-[#e5e6eb] bg-[#f8fbff] flex items-center justify-center">
      <div class="text-center">
        <div class="text-[20px] font-semibold text-[#1d2129] mb-[8px]">{{ title }}</div>
        <div class="text-[14px] text-[#86909c]">模块空壳已创建，待接入具体业务内容</div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  title: {
    type: String,
    default: ""
  }
});
</script>

<style scoped lang="scss"></style>
