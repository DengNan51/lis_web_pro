<template>
  <el-dialog v-model="visible" title="智能审核设置" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- TODO: 补充智能审核设置的具体内容 -->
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

const open = () => {
  visible.value = true;
  console.log('打开智能审核设置');
};

const handleConfirm = async () => {
  loading.value = true;
  try {
    // TODO: 调用智能审核设置保存接口
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    ElMessage.success('智能审核设置保存成功');
    visible.value = false;
    emits('refresh');
  } catch (error) {
    console.error('智能审核设置保存失败:', error);
    ElMessage.error(error?.message || '操作失败');
  } finally {
    loading.value = false;
  }
};

const handleClose = () => {
  visible.value = false;
};

defineExpose({ open });
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 300px;
}
</style>
