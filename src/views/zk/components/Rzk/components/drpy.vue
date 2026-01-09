<template>
  <div class="drpy-container h-full flex flex-col overflow-hidden px-3">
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
import { ref, watch, onMounted } from "vue";
import { ElMessage } from "element-plus";
import {
  getUpdateDailyComment, //更新当日评语
  getDailyComment, //获取当日评语
} from "@/api/server/zk/rzk.js";

// 接收父组件传递的查询条件
const props = defineProps({
  queryForm: {
    type: Object,
    default: () => ({})
  }
});

// 评语内容
const comment = ref("");

// 获取当日评语
const fetchDailyComment = async () => {
  try {
    const requestParams = {
      groupId: props.queryForm?.groupId || '',
      instrumentId: props.queryForm?.instrumentId || '',
      date: props.queryForm?.date || ''
    };
    const res = await getDailyComment(requestParams);
    if (res.code === 200) {
      comment.value = res.data || '';
    }
  } catch (error) {
    console.error('获取当日评语失败:', error);
  }
};

// 保存评语
const handleSave = async () => {
  if (!comment.value.trim()) {
    ElMessage.warning("请输入评语内容");
    return;
  }
  try {
    const requestParams = {
      groupId: props.queryForm?.groupId || '',
      instrumentId: props.queryForm?.instrumentId || '',
      date: props.queryForm?.date || '',
      comment: comment.value
    };
    const res = await getUpdateDailyComment(requestParams);
    if (res.code === 200) {
      ElMessage.success("保存成功");
    } else {
      ElMessage.error(res.message || "保存失败");
    }
  } catch (error) {
    console.error('保存评语失败:', error);
    ElMessage.error("保存失败");
  }
};

// 监听查询条件变化，重新获取评语
watch(() => props.queryForm, () => {
  if (props.queryForm?.groupId && props.queryForm?.instrumentId && props.queryForm?.date) {
    fetchDailyComment();
  }
}, { deep: true });

// 刷新数据（供父组件调用）
const refreshTable = () => {
  fetchDailyComment();
};

// 暴露方法给父组件
defineExpose({
  comment,
  fetchDailyComment,
  refreshTable
});

onMounted(() => {
  // if (props.queryForm?.groupId && props.queryForm?.instrumentId && props.queryForm?.date) {
    fetchDailyComment();
  // }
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