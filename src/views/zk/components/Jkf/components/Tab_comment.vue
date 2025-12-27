<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:41
 * @Description: 即刻法-评语页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="flex-1 min-h-0 w-[50%]">
      <div class="mb-2">
        <span class="text-[14px] text-[#333] font-semibold">评语</span>
      </div>
      <el-input v-model="comment" type="textarea" :rows="15" placeholder="请输入内容" class="w-full" />
      <div class="flex justify-end pt-[12px]">
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { ElMessage } from "element-plus";

const props = defineProps({
  selectedRow: { type: Object, required: true },
  dateRange: { type: Array, default: () => [] }
});

const comment = ref("");

/**
 * 加载评语数据
 */
const loadComment = () => {
  // TODO: 调用接口获取评语数据
  setTimeout(() => {
    comment.value = "这是一条示例评语内容...";
  }, 200);
};

/**
 * 保存评语
 */
const handleSave = async () => {
  try {
    // TODO: 调用保存接口
    ElMessage.success("保存成功");
  } catch (e) {
    console.error(e);
  }
};

watch(
  () => props.selectedRow,
  () => {
    loadComment();
  }
);

onMounted(() => {
  loadComment();
});
</script>

<style scoped lang="scss"></style>
