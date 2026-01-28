<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2026-01-28 13:33:40
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-28 15:50:01
 * @FilePath: \lis_web\src\views\ybcl\components\leftDialog\Dialog_plcl_plxz.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <el-dialog v-model="visible" title="批量新增申请单" width="800px" :close-on-click-modal="false" @close="handleClose">
    <!-- 内容区域 -->
    <div class="dialog-content">
      <!-- TODO: 补充批量新增申请单的具体内容 -->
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
import { ref, reactive } from "vue";
import { ElMessage } from "element-plus";

const emits = defineEmits(["refresh"]);

const visible = ref(false);
const loading = ref(false);

// 选中的样本数据
const selectedSamples = ref([]);

/**
 * 打开弹窗
 * @param {Array} data - 选中的样本数据
 */
const open = (data = []) => {
  visible.value = true;
  selectedSamples.value = data;
  console.log("批量新增申请单 - 选中的样本:", data);
};

/**
 * 确认操作
 */
const handleConfirm = async () => {
  if (selectedSamples.value.length === 0) {
    ElMessage.warning("请先选择样本");
    return;
  }

  loading.value = true;
  try {
    // TODO: 调用批量新增申请单接口
    await new Promise((resolve) => setTimeout(resolve, 1000));

    ElMessage.success("批量新增成功");
    visible.value = false;
    emits("refresh");
  } catch (error) {
    console.error("批量新增失败:", error);
    ElMessage.error(error?.message || "操作失败");
  } finally {
    loading.value = false;
  }
};

/**
 * 关闭弹窗
 */
const handleClose = () => {
  visible.value = false;
  selectedSamples.value = [];
};

defineExpose({
  open
});
</script>

<style scoped lang="scss">
.dialog-content {
  min-height: 200px;
}
</style>
