<template>
  <div class="py-container h-full flex flex-col overflow-hidden p-3 w-1/2">
    <!-- 保存按钮 -->
    <div class="mb-3">
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
    <!-- 评语标题 -->
    <div class="text-[14px] font-semibold mb-2">评语</div>
    <!-- 评语输入框 -->
    <el-input
      v-model="commentContent"
      type="textarea"
      placeholder="请填写月质控评语"
      :rows="10"
      class="flex-1"
    />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";

// 评语内容
const commentContent = ref("");

// 保存
const handleSave = () => {
  console.log("保存评语:", commentContent.value);
  ElMessage.success("保存成功");
};
</script>

<style lang="scss" scoped>
.py-container {
  :deep(.el-textarea) {
    .el-textarea__inner {
      min-height: 200px !important;
    }
  }
}
</style>