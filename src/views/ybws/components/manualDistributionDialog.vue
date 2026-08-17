<script setup>
import { computed, ref } from "vue";
import { ElMessage } from "element-plus";
import ShowTable from "@/components/showTable/index.vue";
import { ybws_dispatch, ybws_listDistribution } from "@/api/server/ybws/ybws";

const visible = ref(false);
const distributionData = ref([]);
const loading = ref(false);
const emits = defineEmits(["saved"]);

const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "itemName", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "groupName", label: "分发小组", minWidth: 200 },
  { prop: "packageNo", label: "包裹号", minWidth: 140 }
];

// 根据所选样本生成分发参数
const dispatchParams = computed(() => {
  const deliveryIds = Array.from(new Set(distributionData.value.map((item) => item.deliveryId).filter((deliveryId) => deliveryId)));
  return { deliveryIds: deliveryIds };
});

// 打开手动分发弹窗前查询接口，展示接口返回的分发数据
const open = async (samples) => {
  const labApplyIds = samples.map((item) => item.labApplyId).filter((labApplyId) => labApplyId);
  if (!labApplyIds.length) {
    ElMessage.warning("所选样本缺少申请单标识");
    return;
  }

  loading.value = true;
  try {
    const response = await ybws_listDistribution({
      labApplyIds: labApplyIds,
      groupId: []
    });
    distributionData.value = response.data;
    visible.value = true;
  } catch (error) {
    console.error("获取分发列表失败:", error);
  } finally {
    loading.value = false;
  }
};

// 关闭手动分发弹窗
const handleClose = () => {
  distributionData.value = [];
  visible.value = false;
};

// 确认分发
const handleConfirm = async () => {
  if (!dispatchParams.value.deliveryIds.length) {
    ElMessage.warning("所选样本缺少可分发标识");
    return;
  }
  loading.value = true;
  try {
    await ybws_dispatch(dispatchParams.value);
    ElMessage.success("分发成功");
    visible.value = false;
    emits("saved");
    handleClose();
  } finally {
    loading.value = false;
  }
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="手动分发" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <div class="mb-4 text-[14px] text-[rgba(0,0,0,0.6)]">本次将按所选样本分发。</div>
    <div class="h-[400px]">
      <ShowTable :columns="columns" :data="distributionData" :is-loading="true" :highlight-current-row="false" :pagination-is-show="false" :index-type="true" />
    </div>
    <template #footer>
      <div class="flex items-center justify-center gap-3">
        <el-button size="large" :disabled="loading" @click="handleClose">取消</el-button>
        <el-button type="primary" size="large" :loading="loading" @click="handleConfirm">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
::deep(.el-button--large) {
  padding: 12px 32px;
  font-size: 16px;
}
</style>
