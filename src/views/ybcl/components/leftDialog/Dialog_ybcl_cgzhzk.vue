<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-28 18:08:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-29 11:39:18
 * @FilePath: \lis_web\src\views\ybcl\components\leftDialog\Dialog_ybcl_cgzhzk.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog v-model="visible" title="常规转质控" width="800px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- TODO: 补充常规转质控的具体内容 -->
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
  console.log('常规转质控 - 选中的样本:', data);
};

const handleConfirm = async () => {
  if (!sampleData.value) {
    ElMessage.warning('请先选择样本');
    return;
  }

  loading.value = true;
  try {
    // TODO: 调用常规转质控接口
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    ElMessage.success('常规转质控成功');
    visible.value = false;
    emits('refresh');
  } catch (error) {
    console.error('常规转质控失败:', error);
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
