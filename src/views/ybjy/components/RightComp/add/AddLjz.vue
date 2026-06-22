<template>
  <div class="h-full flex flex-col overflow-hidden">
    <el-tabs v-model="activeTab" class="flex-shrink-0 px-3 pt-3">
      <el-tab-pane label="一般结果" name="ybjg" />
    </el-tabs>
    <div class="flex-1 overflow-hidden p-3">
      <AddCommonResult
        ref="commonRef"
        title="一般结果"
        :group-id="groupId"
        :group-type="groupType"
        :sample-data-getter="sampleDataGetter"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import AddCommonResult from "./AddCommonResult.vue";

defineProps({
  groupId: {
    type: [String, Number],
    default: ""
  },
  groupType: {
    type: [String, Number],
    default: ""
  },
  sampleDataGetter: {
    type: Function,
    default: null
  }
});

const commonRef = ref();
const activeTab = ref("ybjg");

// 导出新增态常规结果
const getSubmitPayload = () => {
  return {
    itemList: commonRef.value?.getSubmitPayload?.() || []
  };
};

defineExpose({
  getSubmitPayload
});
</script>
