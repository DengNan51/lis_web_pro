<template>
  <el-dialog v-model="visible" title="合并检验单" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- TODO: 补充操作记录的具体内容 -->
      <el-empty description="功能开发中..." />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button @click="handleClose">关闭</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue';

const visible = ref(false);
const sampleData = ref(null);

const open = (data) => {
  visible.value = true;
  sampleData.value = data;
  console.log('合并检验单 - 选中的样本:', data);
};

const handleClose = () => {
  visible.value = false;
  sampleData.value = null;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 300px;
}
</style>
