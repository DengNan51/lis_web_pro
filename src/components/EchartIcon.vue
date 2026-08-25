<template>
  <div ref="box" class="echart-icon" :style="{ width: size + 'px', height: size + 'px' }"></div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import * as echarts from "echarts";

const props = defineProps({
  path: { type: String, required: true },
  color: { type: String, default: "#3562EC" },
  size: { type: Number, default: 24 }
});

const box = ref(null);
let chart = null;

function svgUri() {
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="' +
    props.path +
    '" fill="' +
    props.color +
    '"/></svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function render() {
  if (!chart) return;
  chart.setOption({
    graphic: [
      {
        type: "image",
        left: 0,
        top: 0,
        style: { image: svgUri(), width: props.size, height: props.size }
      }
    ]
  });
}

onMounted(() => {
  chart = echarts.init(box.value);
  render();
});

watch(
  () => [props.color, props.path, props.size],
  () => render()
);

onBeforeUnmount(() => {
  chart && chart.dispose();
  chart = null;
});
</script>

<style scoped>
.echart-icon {
  display: inline-block;
  line-height: 0;
}
</style>
