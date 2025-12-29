<template>
  <div class="drpy-container h-full flex flex-col overflow-hidden p-3">
    <!-- 保存按钮 -->
    <div class="mb-3">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
    <!-- 评语标签 -->
    <div class="text-[14px] text-[#1A1A1A] mb-2">评语</div>
    <!-- 评语输入框 -->
    <el-input
      v-model="comment"
      type="textarea"
      placeholder="请输入内容"
      :rows="10"
      class="flex-1"
    />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";

// 评语内容
const comment = ref("");

// 保存
const handleSave = () => {
  if (!comment.value.trim()) {
    ElMessage.warning("请输入评语内容");
    return;
  }
  // TODO: 调用保存接口
  console.log("保存评语:", comment.value);
  ElMessage.success("保存成功");
};

// 暴露方法给父组件
defineExpose({
  comment
});
</script>

<style lang="scss" scoped>
// .drpy-container {
//   :deep(.el-textarea) {
//     height: 100%;
//     .el-textarea__inner {
//       height: 100% !important;
//     }
//   }
// }
</style>