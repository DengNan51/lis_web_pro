<template>
  <div class="sh-container h-full flex flex-col overflow-hidden px-3">
    <!-- 按钮区域 -->
    <div class="flex items-center mb-3">
      <el-button type="primary" @click="handleCancelAudit" :disabled="auditStatus !== 1">取消审核</el-button>
      <el-button type="primary" @click="handleAudit" :disabled="auditStatus === 1">审核</el-button>
      <el-button type="primary" @click="handleSave">保存</el-button>
    </div>

    <!-- 用户日审核意见 -->
    <div class="text-[14px] text-[#1A1A1A] mb-2">用户日审核意见</div>
    <el-input
      v-model="auditComment"
      type="textarea"
      placeholder="请输入内容"
      :rows="8"
      :disabled="isAuditInputDisabled"
      class="mb-4"
    />

    <!-- 系统日审核意见 -->
    <div class="text-[14px] text-[#1A1A1A] mb-2">系统日审核意见</div>
    <el-input
      v-model="autoAuditComment"
      type="textarea"
      placeholder="请输入内容"
      :rows="8"
      :disabled="isAuditInputDisabled"
      class="flex-1"
    />
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  getDailyAuditOpinion, //获取当日审核意见
  getUpdateDailyAuditOpinion, //审核
  getCancelDailyAuditOpinion,//取消审核
  getSaveDailyAuditOpinion,//审核保存
} from "@/api/server/zk/rzk.js";

// 接收父组件传递的查询条件
const props = defineProps({
  queryForm: {
    type: Object,
    default: () => ({})
  }
});

// 用户日审核意见
const auditComment = ref("");

// 系统日审核意见
const autoAuditComment = ref("");
const auditStatus = ref(null)
// 计算编辑框禁用状态：审核成功后禁用
const isAuditInputDisabled = computed(() => auditStatus.value == 1);
// 获取审核意见数据
const fetchAuditOpinion = async () => {
  if (!props.queryForm.groupId || !props.queryForm.instrumentId || !props.queryForm.date) {
    return;
  }

  try {
    const params = {
      groupId: props.queryForm.groupId,
      instrumentId: props.queryForm.instrumentId,
      date: props.queryForm.date
    };
    const res = await getDailyAuditOpinion(params);
    if (res.code === 200 && res.data) {
      auditComment.value = res.data.auditComment || '';
      autoAuditComment.value = res.data.autoAuditComment || '';
      auditStatus.value = res.data.auditStatus || null;
    }else{
       auditComment.value = '';
      autoAuditComment.value = '';
      auditStatus.value = null;
    }
  } catch (error) {
     auditComment.value = '';
      autoAuditComment.value = '';
      auditStatus.value = null;
  }
};

// 审核
const handleAudit = async () => {
  if (!props.queryForm.groupId || !props.queryForm.instrumentId || !props.queryForm.date) {
    ElMessage.warning('请先选择检验组、仪器和日期');
    return;
  }

  try {
    const params = {
      date: props.queryForm.date,
      groupId: props.queryForm.groupId,
      instrumentId: props.queryForm.instrumentId,
      auditComment: auditComment.value,
      autoAuditComment: autoAuditComment.value
    };
    const res = await getUpdateDailyAuditOpinion(params);
    if (res.code === 200) {
      ElMessage.success('审核成功');
      fetchAuditOpinion();
    } else {
      ElMessage.error(res.message || '审核失败');
    }
  } catch (error) {
    console.error('审核失败:', error);
  }
};

// 取消审核
const handleCancelAudit = async () => {
  if (!props.queryForm.groupId || !props.queryForm.instrumentId || !props.queryForm.date) {
    ElMessage.warning('请先选择检验组、仪器和日期');
    return;
  }

  try {
    await ElMessageBox.confirm('确定要取消审核吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    });

    const params = {
      groupId: props.queryForm.groupId,
      instrumentId: props.queryForm.instrumentId,
      date: props.queryForm.date
    };
    const res = await getCancelDailyAuditOpinion(params);
    if (res.code === 200) {
      ElMessage.success('取消审核成功');
      fetchAuditOpinion();
    } else {
      ElMessage.error(res.message);
    }
  } catch (error) {
    if (error !== 'cancel') {
      console.error('取消审核失败:', error);
      ElMessage.error('取消审核失败');
    }
  }
};

// 保存
const handleSave = async () => {
  if (!props.queryForm.groupId || !props.queryForm.instrumentId || !props.queryForm.date) {
    ElMessage.warning('请先选择检验组、仪器和日期');
    return;
  }

  try {
    const params = {
      date: props.queryForm.date,
      groupId: props.queryForm.groupId,
      instrumentId: props.queryForm.instrumentId,
      auditComment: auditComment.value,
      autoAuditComment: autoAuditComment.value
    };
    const res = await getSaveDailyAuditOpinion(params);
    if (res.code === 200) {
      fetchAuditOpinion()
      ElMessage.success('保存成功');
    } else {
      ElMessage.error(res.message || '保存失败');
    }
  } catch (error) {
    console.error('保存失败:', error);
    ElMessage.error('保存失败');
  }
};

// 监听查询条件变化，重新获取数据
watch(() => [props.queryForm.groupId, props.queryForm.instrumentId, props.queryForm.date], () => {
  fetchAuditOpinion();
}, { deep: true });

// 刷新数据（供父组件调用）
const refreshTable = () => {
  fetchAuditOpinion();
};

// 暴露方法给父组件
defineExpose({
  auditComment,
  autoAuditComment,
  fetchAuditOpinion,
  refreshTable
});

onMounted(() => {
  console.log('我进了审核页面');

  fetchAuditOpinion();
});
</script>

<style lang="scss" scoped>
</style>
