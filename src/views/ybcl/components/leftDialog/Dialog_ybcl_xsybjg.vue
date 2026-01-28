<template>
  <el-dialog v-model="visible" title="稀释样本结果" width="800px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- TODO: 补充稀释样本结果的具体内容 -->
      <el-empty description="功能开发中..." />
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="flex items-center justify-end gap-2">
        <el-button type="primary" :loading="loading" @click="handleConfirm">确定</el-button>
        <el-button @click="handleClose">取消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

const emits = defineEmits(['refresh']);

const visible = ref(false);
const loading = ref(false);
const sampleData = ref(null);

const open = (data) => {
  visible.value = true;
  sampleData.value = data;
  console.log('稀释样本结果 - 选中的样本:', data);
};

const handleConfirm = async () => {
  if (!sampleData.value) {
    ElMessage.warning('请先选择样本');
    return;
  }

  loading.value = true;
  try {
    // TODO: 调用稀释样本结果接口
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    ElMessage.success('稀释样本结果成功');
    visible.value = false;
    emits('refresh');
  } catch (error) {
    console.error('稀释样本结果失败:', error);
    ElMessage.error(error?.message || '操作失败');
  } finally {
    loading.value = false;
  }
};

const handleClose = () => {
  visible.value = false;
  sampleData.value = null;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 200px;
}
</style>
