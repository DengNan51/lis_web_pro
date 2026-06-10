<template>
  <el-dialog v-model="visible" title="TAT监控" width="720px" :close-on-click-modal="false" @close="handleClose">
    <div class="dialog-content"></div>

    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from "vue";

const visible = ref(false);

/**
 * 打开弹窗
 */
const open = () => {
  visible.value = true;
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 180px;
  padding: 20px 0;
}
</style>
