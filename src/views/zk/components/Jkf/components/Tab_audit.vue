<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:41
 * @Description: 即刻法-审核页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="w-[50%]">
      <div class="mb-2">
        <span class="text-[14px] text-[#333] font-semibold">审核意见</span>
      </div>
      <el-input v-model="auditComment" type="textarea" :rows="15" placeholder="请输入审核意见" />
      <div class="flex justify-end pt-[12px]">
        <el-button type="primary" @click="handleSubmit">提交</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";

const props = defineProps({
  selectedRow: { type: Object, required: true },
  dateRange: { type: Array, default: () => [] }
});

const auditComment = ref("");

/**
 * 加载审核数据
 */
const loadAudit = () => {
  // TODO: 调用接口获取审核数据
  setTimeout(() => {
    auditComment.value = "";
  }, 200);
};

/**
 * 提交审核
 */
const handleSubmit = async () => {
  try {
    await ElMessageBox.confirm("确认提交审核？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });
    // TODO: 调用提交审核接口
    ElMessage.success("提交成功");
  } catch (e) {
    // 取消提交
  }
};

watch(
  () => props.selectedRow,
  () => {
    loadAudit();
  }
);

onMounted(() => {
  loadAudit();
});
</script>

<style scoped lang="scss"></style>
