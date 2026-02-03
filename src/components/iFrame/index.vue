<template>
  <div v-loading="loading" style="height: 100%" class="iframe-wrapper">
    <iframe :src="url" frameborder="0"
      style="width: 100%; height: 100%; display: block; border: none; margin: 0; padding: 0;" scrolling="auto"
      allowfullscreen />
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from "vue"

const props = defineProps({
  src: {
    type: String,
    required: true,
  },
  loading: {
    type: Boolean,
    default: true,
  },
  fullHeight: {
    type: Boolean,
    default: false,
  },
});

const loading = computed(() => props.loading);
const url = ref("");

onMounted(() => {
  // setTimeout(() => {
  //   loading.value = false;
  // }, 300);
});

watch(
  () => props,
  (newVal) => {
    console.log(newVal, "newVal");
    url.value = newVal.src;
  },
  {
    immediate: true,
    deep: true,
  }
);
</script>

<style scoped>
.iframe-wrapper {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
  /* 确保没有任何变换 */
  transform: none;
  /* 确保盒模型正确 */
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

.iframe-wrapper iframe {
  display: block;
  width: 100%;
  height: 100%;
  border: none;
  margin: 0;
  padding: 0;
  /* 确保没有任何变换 */
  transform: none;
  /* 确保盒模型正确 */
  box-sizing: border-box;
  /* 防止触摸事件问题 */
  touch-action: auto;
  /* 确保指针事件正常 */
  pointer-events: auto;
}
</style>
