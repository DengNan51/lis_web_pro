<script setup>
import { nextTick, onBeforeUnmount, ref } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  disabled: Boolean,
  scan: { type: Function, required: true },
  isProductDisabled: { type: Function, required: true },
  duplicateMessage: { type: String, required: true },
  emptyMessage: { type: String, required: true }
});
const emit = defineEmits(["add"]);
const scanVisible = ref(false);
const scanInput = ref();
const barcode = ref("");
const scanning = ref(false);
let disposed = false;

// 单据关闭或查询条件变化后，丢弃仍在途的扫码结果。
onBeforeUnmount(() => { disposed = true; });

// 展开时聚焦，添加后清空并继续接收扫码。
const openScan = async () => {
  scanVisible.value = true;
  await nextTick();
  if (!disposed) scanInput.value.focus();
};
const selectProduct = (product) => {
  if (props.isProductDisabled(product)) {
    ElMessage.warning(props.duplicateMessage);
  } else {
    emit("add", product);
  }
  barcode.value = "";
  scanInput.value.focus();
};

// 扫码枪和手输统一按回车查询，只有唯一命中时自动入行。
const lookupBarcode = async () => {
  const code = barcode.value.trim();
  if (!code || scanning.value || props.disabled) return;
  scanning.value = true;
  try {
    const res = await props.scan(code);
    if (disposed || res.code != 200) return;
    if (res.data.length == 1) {
      selectProduct(res.data[0]);
    } else {
      ElMessage.warning(res.data.length ? "该条码匹配到多条记录，请核对条码" : props.emptyMessage);
      scanInput.value.select();
    }
  } finally {
    scanning.value = false;
  }
};

defineExpose({ scanning });
</script>

<template>
  <div class="product-toolbar">
    <slot />
    <el-button :disabled="disabled" @click="openScan">扫码添加</el-button>
  </div>
  <div v-if="scanVisible" class="product-toolbar">
    <el-input ref="scanInput" v-model="barcode" :readonly="scanning || disabled" placeholder="请扫码或输入条码后按回车" aria-label="盒/批条码" @keydown.enter.prevent="lookupBarcode" />
  </div>
</template>

<style scoped lang="scss">
@use "./document-dialog";
</style>
