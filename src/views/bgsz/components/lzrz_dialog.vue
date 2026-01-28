<script setup>
import { ref } from "vue";

const visible = ref();

const tables = ref();

const open = () => {
  visible.value = true;
};

const setData = () => {

};

const resetData = () => {
  tables.value = [];
};

defineExpose({
  open
});
</script>

<template>
  <el-dialog v-model="visible" destroy-on-close close-on-click-modal @close="resetData()"></el-dialog>
</template>

<style scoped lang="scss"></style>
