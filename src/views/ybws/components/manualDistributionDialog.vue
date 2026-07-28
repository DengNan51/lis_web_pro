<script setup>
import { ref } from "vue";
import ShowTable from "@/components/showTable/index.vue";

const visible = ref(false);
const distributionData = ref([]);

const columns = [
  { prop: "barCode", label: "条码号", minWidth: 140 },
  { prop: "appliedItems", label: "检测项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "labApplyItems", label: "医嘱项目", minWidth: 150, showOverflowTooltip: true },
  { prop: "sampleTypeName", label: "样本类型", minWidth: 100 },
  { prop: "testGroupName", label: "分发小组", minWidth: 200 }
];

// 打开手动分发弹窗并展示当前选中的样本
const open = (samples) => {
  distributionData.value = samples;
  visible.value = true;
};

// 关闭手动分发弹窗
const handleClose = () => {
  distributionData.value = [];
  visible.value = false;
};

defineExpose({ open });
</script>

<template>
  <el-dialog v-model="visible" title="手动分发" width="1000px" :close-on-click-modal="false" @close="handleClose">
    <div class="h-[400px]">
      <ShowTable :columns="columns" :data="distributionData" :is-loading="true" :highlight-current-row="false" :pagination-is-show="false" :index-type="true" />
    </div>
    <template #footer>
      <div class="flex items-center justify-center gap-3">
        <el-button size="large" @click="handleClose">取消</el-button>
        <el-button type="primary" size="large" @click="handleClose">确定</el-button>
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
