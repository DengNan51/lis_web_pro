<template>
  <div class="py-container h-full flex flex-col overflow-hidden p-3 w-1/2">
    <!-- 保存按钮 -->
    <div class="mb-3 flex">
        <div class="flex items-center mr-2">
            <el-date-picker
              v-model="monthDate"
              type="month"
              placeholder="请选择月份"
              class="w-[140px]"
              format="YYYY-MM"
              value-format="YYYY-MM"
              :clearable="false"
              @change="onMonthChange"
            />
          </div>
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
import { ref, watch, onMounted } from "vue";
import { ElMessage } from "element-plus";
import {
  getMonthlyComment, //查询月质控评语
  getMonthlyCommentSave, //保存月质控评语
} from "@/api/server/zk/yzk_dnd.js";

// 接收父组件传递的数据
const props = defineProps({
  selectedItem: {
    type: Object,
    default: null
  }
});

// 获取当前月份（YYYY-MM格式）
const getCurrentMonth = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const monthDate = ref(getCurrentMonth())
// 评语内容
const commentContent = ref("");
// 评语id（用于保存时传递）
const commentId = ref(null);

// 查询评语
const getComment = async () => {
  if (!monthDate.value || !props.selectedItem) {
    commentContent.value = '';
    commentId.value = null;
    return;
  }
  try {
    const res = await getMonthlyComment({
      monthDate: monthDate.value,
      instrumentId: props.selectedItem.instrumentId,
      itemId: props.selectedItem.itemId
    });
    if (res.code === 200 && res.data) {
      commentContent.value = res.data.comment || '';
      commentId.value = res.data.id || null;
    } else {
      commentContent.value = '';
      commentId.value = null;
    }
  } catch (error) {
    console.error('查询评语失败:', error);
    commentContent.value = '';
    commentId.value = null;
  }
};

// 月份变化时查询评语
const onMonthChange = () => {
  getComment();
};

// 保存
const handleSave = async () => {
  if (!monthDate.value) {
    ElMessage.warning("请选择月份");
    return;
  }
  if (!commentContent.value) {
    ElMessage.warning("请填写评语");
    return;
  }
  if (!props.selectedItem) {
    ElMessage.warning("请先选择项目");
    return;
  }
  try {
    const res = await getMonthlyCommentSave({
      id: commentId.value || '',
      monthDate: monthDate.value,
      instrumentId: props.selectedItem.instrumentId,
      itemId: props.selectedItem.itemId,
      comment: commentContent.value
    });
    if (res.code === 200) {
      ElMessage.success("保存成功");
      // 保存成功后重新查询
      getComment();
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error("保存评语失败:", error);
    ElMessage.error("保存失败");
  }
};

// 监听selectedItem变化，重新查询评语
watch(() => props.selectedItem, (newVal) => {
  if (newVal && monthDate.value) {
    getComment();
  } else {
    commentContent.value = '';
    commentId.value = null;
  }
}, { immediate: true });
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