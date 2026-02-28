<script setup>
import { ref, watch, nextTick } from "vue";

const inputFloat = ref(false);
const inputRef = ref();

const modelValue = defineModel();

watch(inputFloat, (newVal) => {
  if (newVal) {
    nextTick(() => {
      inputRef.value?.focus();
    });
  }
}),
  {
    immediate: true
  };
</script>

<template>
  <el-input ref="inputRef" v-model="modelValue" v-if="inputFloat" class="" @blur="inputFloat = false"></el-input>
  <div v-else class="text-blue-600 cursor-pointer min-w-[40px] inline-block" @click="inputFloat = true">{{ modelValue || "请输入" }}</div>
</template>

<style scoped lang="scss">
.el-input {
  width: 80px;
}
</style>
