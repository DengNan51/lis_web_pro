<template>
  <div class="right-comp h-full bg-white border border-[#e5e6eb] rounded-md overflow-hidden">
    <!-- 根据 groupType 动态加载组件 -->
    <component ref="currentComponentRef" :is="currentComponent" v-if="currentComponent&&sampleData?.id" :sample-data="sampleData" :group-type="groupType" :group-id="groupId" :show-graph-info="showGraphInfo" />

    <!-- 未选择样本时的空状态 -->
    <template v-else>
      <el-empty description="请选择左侧样本" />
    </template>
  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent } from "vue";

// 子组件引用
const currentComponentRef = ref();

const props = defineProps({
  groupType: {
    type: [String, Number],
    default: ""
  }, //检验组类型  通用1  微生物2
  groupId: {
    type: [String, Number],
    default: ""
  }, //检验组id
  sampleData: {
    type: Object,
    default: null
  }, //样本数据
  showGraphInfo: {
    type: Boolean,
    default: false
  } //元素控制  基本信息 和 图片
});

// 动态组件映射（使用value值）
const componentMap = {
  1: defineAsyncComponent(() => import("./components/ljz/ljz.vue")), // 通用
  2: defineAsyncComponent(() => import("./components/wsw/wsw.vue")) // 微生物组
};

// 当前显示的组件
const currentComponent = computed(() => {
  return componentMap[props.groupType] || null;
});

// 暴露子组件引用（供 WebSocket 使用）
defineExpose({
  currentComponentRef
});
</script>
