<template>
  <el-dialog v-model="visible" title="批量审核" width="800px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- TODO: 补充批量审核的具体内容 -->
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
const selectedSamples = ref([]);

const open = (data = []) => {
  visible.value = true;
  selectedSamples.value = data;
  console.log('批量审核 - 选中的样本:', data);
};

const handleConfirm = async () => {
  if (selectedSamples.value.length === 0) {
    ElMessage.warning('请先选择样本');
    return;
  }

  loading.value = true;
  try {
    // TODO: 调用批量审核接口
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    ElMessage.success('批量审核成功');
    visible.value = false;
    emits('refresh');
  } catch (error) {
    console.error('批量审核失败:', error);
    ElMessage.error(error?.message || '操作失败');
  } finally {
    loading.value = false;
  }
};

const handleClose = () => {
  visible.value = false;
  selectedSamples.value = [];
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 200px;
}
</style>
