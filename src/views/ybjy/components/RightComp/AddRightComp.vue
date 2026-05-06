<template>
  <div class="right-comp h-full bg-white border border-[#e5e6eb] rounded-md overflow-hidden flex flex-col">
    <el-empty v-if="!groupType" description="请先选择检验组" />
    <AddLjz v-else-if="groupType == 1" ref="currentComponentRef" :group-id="groupId" :group-type="groupType" />
    <AddWsw v-else ref="currentComponentRef" :group-id="groupId" :group-type="groupType" />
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
  }
});

const currentComponentRef = ref();

// 统一校验新增态右侧数据
const validate = async () => {
  return await currentComponentRef.value?.validate?.();
};

// 统一导出新增态右侧数据
const getSubmitPayload = () => {
  return currentComponentRef.value?.getSubmitPayload?.() || {};
};

defineExpose({
  currentComponentRef,
  validate,
  getSubmitPayload
});
</script>
