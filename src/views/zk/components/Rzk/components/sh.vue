<template>
  <div class="sh-container h-full flex flex-col overflow-hidden p-3">
    <!-- 按钮区域 -->
    <div class="flex items-center gap-2 mb-3">
      <el-button type="primary" @click="handleAudit">审核</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>
    
    <!-- 用户日审核意见 -->
    <div class="text-[14px] text-[#1A1A1A] mb-2">用户日审核意见</div>
    <el-input
      v-model="userComment"
      type="textarea"
      placeholder="请输入内容"
      :rows="8"
      class="mb-4"
    />
    
    <!-- 系统日审核意见 -->
    <div class="text-[14px] text-[#1A1A1A] mb-2">系统日审核意见</div>
    <el-input
      v-model="systemComment"
      type="textarea"
      placeholder="请输入内容"
      :rows="8"
      class="flex-1"
    />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";

// 用户日审核意见
const userComment = ref("");

// 系统日审核意见
const systemComment = ref("");

// 审核
const handleAudit = () => {
  // TODO: 调用审核接口
  console.log("审核", { userComment: userComment.value, systemComment: systemComment.value });
  ElMessage.success("审核成功");
};

// 保存
const handleSave = () => {
  // TODO: 调用保存接口
  console.log("保存", { userComment: userComment.value, systemComment: systemComment.value });
  ElMessage.success("保存成功");
};

// 暴露方法给父组件
defineExpose({
  userComment,
  systemComment
});
</script>

<style lang="scss" scoped>
</style>