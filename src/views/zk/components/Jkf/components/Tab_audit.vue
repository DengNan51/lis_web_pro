<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-24 16:40:41
 * @Description: 即刻法-审核页签
-->
<template>
  <div class="h-full w-full flex flex-col overflow-hidden">
    <div class="w-[50%]">
      <div class="mb-2">
        <span class="text-[14px] text-[#333] font-semibold">用户审核意见</span>
      </div>
      <el-input v-model="auditComment" type="textarea" :rows="6" maxlength="200" show-word-limit placeholder="请输入审核意见" :disabled="auditStatus === 1" />

      <div class="mb-2 mt-4">
        <span class="text-[14px] text-[#333] font-semibold">系统审核意见</span>
      </div>
      <el-input v-model="autoAuditComment" type="textarea" :rows="6" maxlength="200" show-word-limit placeholder="系统审核意见" :disabled="auditStatus === 1" />

      <div class="flex justify-end pt-[12px] gap-2">
        <el-button type="primary" @click="handleSubmit" :disabled="auditStatus === 1">审核</el-button>
        <el-button type="danger" @click="handleCancel" :disabled="auditStatus !== 1">取消审核</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  jkf_commentAuditInfo, //查询用户审核意见、系统审核意见、评语数据
  jkf_audit, //审核
  jkf_cancelAudit //取消审核
} from "@/api/server/zk/Jkf.js";
const props = defineProps({
  selectedRow: { type: Object, required: true },
  dateRange: { type: Array, default: () => [] }
});

const auditComment = ref("");
const autoAuditComment = ref("");
const auditStatus = ref(null); // 审核状态0未审核1已审核
/**
 * 加载审核数据
 */
const loadAudit = async () => {
  if (!props.selectedRow || !props.selectedRow.materialItemPeriodId) {
    auditComment.value = "";
    autoAuditComment.value = "";
    return;
  }

  try {
    const params = {
      materialItemPeriodId: props.selectedRow.materialItemPeriodId,
      itemId: props.selectedRow.itemId
    };

    const res = await jkf_commentAuditInfo(params);
    if (res && res.data) {
      auditComment.value = res.data.auditComment || "";
      autoAuditComment.value = res.data.autoAuditComment || "";
      auditStatus.value = res.data.auditStatus;
    }
  } catch (error) {
    console.error("加载审核数据失败:", error);
  }
};

/**
 * 提交审核
 */
const handleSubmit = async () => {
  if (!props.selectedRow || !props.selectedRow.materialItemPeriodId) {
    ElMessage.warning("请先选择左侧记录");
    return;
  }

  try {
    await ElMessageBox.confirm("确认提交审核？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const params = {
      materialItemPeriodId: props.selectedRow.materialItemPeriodId,
      itemId: props.selectedRow.itemId,
      auditComment: auditComment.value, //用户审核意见
      autoAuditComment: autoAuditComment.value //系统审核意见
    };

    await jkf_audit(params);
    ElMessage.success("审核成功");
    loadAudit();
  } catch (e) {
    if (e !== "cancel") {
      console.error("审核失败:", e);
    }
  }
};

/**
 * 取消审核
 */
const handleCancel = async () => {
  if (!props.selectedRow || !props.selectedRow.materialItemPeriodId) {
    ElMessage.warning("请先选择左侧记录");
    return;
  }

  try {
    await ElMessageBox.confirm("确认取消审核？", "提示", {
      type: "warning",
      confirmButtonText: "确定",
      cancelButtonText: "取消"
    });

    const params = {
      materialItemPeriodId: props.selectedRow.materialItemPeriodId,
      itemId: props.selectedRow.itemId
    };

    await jkf_cancelAudit(params);
    ElMessage.success("取消审核成功");
    loadAudit();
  } catch (e) {
    if (e !== "cancel") {
      console.error("取消审核失败:", e);
    }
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
