<template>
  <div class="ljz-container h-full flex flex-col overflow-hidden">
    <!-- 标题 -->
    <div class="px-4 py-3 border-b border-[#e5e6eb] bg-gray-50">
      <h3 class="text-base font-semibold">检验项目 【{{ sampleData?.itemName }}】</h3>
    </div>

    <!-- Tabs 标签栏 -->
    <el-tabs v-model="activeTab" class="flex-shrink-0" @tab-change="handleTabChange">
      <el-tab-pane v-for="tab in tabList" :key="tab.name" :label="tab.label" :name="tab.name" />
    </el-tabs>

    <!-- 内容区域 - 动态组件 -->
    <div class="flex-1 overflow-hidden">
      <component v-if="currentTabComponent" :is="currentTabComponent" :ref="(el) => setTabRef(el, activeTab)" :sample-data="sampleData" :group-type="groupType" :group-id="groupId" :show-graph-info="showGraphInfo" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent, watch, nextTick } from "vue";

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
  },
  showGraphInfo: {
    type: Boolean,
    default: false
  }
});

const activeTab = ref("ybjg");

// 标签页配置
const tabList = [
  {
    name: "ybjg",
    label: "一般结果",
    component: defineAsyncComponent(() => import("./Tab_ybjg.vue"))
  },
  {
    name: "lsdb",
    label: "历史对比",
    component: defineAsyncComponent(() => import("./Tab_lsdb.vue"))
  },
  {
    name: "xgyzbg",
    label: "相关医嘱报告",
    component: defineAsyncComponent(() => import("./Tab_xgyzbg.vue"))
  },
  {
    name: "bdyqjg",
    label: "本单仪器结果",
    component: defineAsyncComponent(() => import("./Tab_bdyqjg.vue"))
  },
  {
    name: "syyqjg",
    label: "所有仪器结果",
    component: defineAsyncComponent(() => import("./Tab_syyqjg.vue"))
  }
];

// 当前激活的 tab 组件
const currentTabComponent = computed(() => {
  const tab = tabList.find((t) => t.name === activeTab.value);
  return tab?.component || null;
});

// 子组件引用存储
const tabRefs = ref({});

// 设置子组件引用
const setTabRef = (el, name) => {
  if (el) {
    tabRefs.value[name] = el;
  }
};

// Tab 切换事件
const handleTabChange = async (tabName) => {
  console.log("切换到标签页:", tabName);

  // 由于使用了 v-if 懒加载，切换时组件会重新挂载，自动触发 watch immediate
  // 所以不需要手动调用 refreshData
};

// 监听 sampleData 变化，刷新当前激活的 tab
watch(
  () => props.sampleData,
  async (newVal, oldVal) => {
    // 检查是否真的有变化（比对 id 或 sampleNo）
    const oldId = oldVal?.id || oldVal?.sampleNo;
    const newId = newVal?.id || newVal?.sampleNo;

    if (newId && oldId !== newId) {
      // 由于使用了 v-if，当前激活的 tab 会自动响应 sampleData 变化
      // 因为子组件的 watch 会触发
      console.log("样本数据已变化:", oldId, "->", newId);
    }
  },
  { deep: false } // 不需要深度监听
);

// 暴露引用（供 WebSocket 使用）
const tabYbjgRef = computed(() => tabRefs.value['ybjg']);

defineExpose({
  tabYbjgRef
});
</script>

<style scoped lang="scss">
.ljz-container {
  :deep(.el-tabs__header) {
    margin: 0;
    padding: 0 16px;
    border-bottom: 1px solid #e5e6eb;
  }

  :deep(.el-tabs__nav-wrap) {
    padding: 0;
  }
}
</style>
