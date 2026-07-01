<template>
  <div class="right-comp h-full bg-white border border-[#e5e6eb] rounded-md overflow-hidden flex flex-col">
    <el-empty v-if="!groupType" description="请先选择检验组" />
    <AddLjz
      v-else-if="groupType == 1"
      ref="currentComponentRef"
      :group-id="groupId"
      :group-type="groupType"
      :sample-data-getter="sampleDataGetter"
    />
    <AddWsw
      v-else
      ref="currentComponentRef"
      :group-id="groupId"
      :group-type="groupType"
      :sample-data-getter="sampleDataGetter"
    />
  </div>
</template>

<script setup>
import { ref } from "vue";
import AddLjz from "./add/AddLjz.vue";
import AddWsw from "./add/AddWsw.vue";

defineProps({
  groupType: {
    type: [String, Number],
    default: ""
  },
  groupId: {
    type: [String, Number],
    default: ""
  },
  sampleDataGetter: {
    type: Function,
    default: null
  }
});

const currentComponentRef = ref();

// 统一导出新增态右侧数据
const getSubmitPayload = () => {
  return currentComponentRef.value?.getSubmitPayload?.() || {};
};

defineExpose({
  currentComponentRef,
  getSubmitPayload
});
</script>

<style lang="scss" scoped>
:deep(.el-tabs__header) {
  margin-bottom: 0px;
};
</style>
