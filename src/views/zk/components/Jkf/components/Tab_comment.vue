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
      <el-input v-model="comment" type="textarea" :rows="15" maxlength="200" show-word-limit placeholder="请输入内容" class="w-full" />
      <div class="flex justify-end pt-[12px]">
        <el-button type="primary" @click="handleSave">保存</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { ElMessage } from "element-plus";
import {
  jkf_commentAuditInfo, //查询用户审核意见、系统审核意见、评语数据
  jkf_saveComment //保存评语
} from "@/api/server/zk/Jkf.js";
const props = defineProps({
  selectedRow: { type: Object, required: true },
  dateRange: { type: Array, default: () => [] }
});

const comment = ref("");

/**
 * 加载评语数据
 */
const loadComment = async () => {
  if (!props.selectedRow || !props.selectedRow.materialItemPeriodId) {
    comment.value = "";
    return;
  }

  try {
    const params = {
      materialItemPeriodId: props.selectedRow.materialItemPeriodId,
      itemId: props.selectedRow.itemId
    };

    const res = await jkf_commentAuditInfo(params);
    if (res && res.data) {
      comment.value = res.data.comment || "";
    }
  } catch (error) {
    console.error("加载评语失败:", error);
  }
};

/**
 * 保存评语
 */
const handleSave = async () => {
  if (!props.selectedRow || !props.selectedRow.materialItemPeriodId) {
    ElMessage.warning("请先选择左侧记录");
    return;
  }

  try {
    const params = {
      materialItemPeriodId: props.selectedRow.materialItemPeriodId,
      itemId: props.selectedRow.itemId,
      comment: comment.value || ""
    };

    await jkf_saveComment(params);
    ElMessage.success("保存成功");
  } catch (error) {
    console.error("保存失败:", error);
    ElMessage.error("保存失败");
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
