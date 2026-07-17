<template>
  <div class="ljz-container h-full flex flex-col overflow-hidden">
    <!-- 标题 -->
    <!--<div class="px-4 pt-1 border-b border-[#e5e6eb] bg-gray-50">-->
    <!--  <h3 class="text-base font-semibold">检验项目 【{{ sampleData?.itemName }}】</h3>-->
    <!--</div>-->

    <!-- Tabs 标签栏 -->
    <div class="tabs-header flex-shrink-0">
      <el-tabs v-model="activeTab" class="tabs-header-pane min-w-0 flex-1" @tab-change="handleTabChange">
        <el-tab-pane v-for="tab in visibleTabList" :key="tab.name" :label="tab.label" :name="tab.name" />
      </el-tabs>
      <div id="ljz-tabs-right-slot" class="tabs-header-right"></div>
    </div>

    <!-- 内容区域 - 动态组件 -->
    <div class="flex-1 overflow-hidden">
      <component v-if="currentTabComponent" :is="currentTabComponent" :ref="(el) => setTabRef(el, activeTab)" :sample-data="sampleData" :group-type="groupType" :group-id="groupId" :show-graph-info="showGraphInfo" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, defineAsyncComponent, watch, nextTick, onMounted } from "vue";
import {
  getGroupSystemCodesApi //获取参数
} from "@/api/server/ybjy/ybjy_right_ljz";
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
const isShow_lsdb = ref(false); // 默认显示历史对比
const isShow_hbjyd = ref(false); // 默认不显示合并页签

// 标签页配置（静态）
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
  },
  {
    name: "hbjyd",
    label: "合并",
    component: defineAsyncComponent(() => import("./Tab_hbjyd.vue"))
  }
];

// 可见的标签页列表（根据 isShow_lsdb 过滤）
const visibleTabList = computed(() => {
  return tabList.filter((tab) => {
    // 如果是历史对比页签，根据 isShow_lsdb 控制
    if (tab.name === "lsdb") {
      return isShow_lsdb.value;
    }
    // 合并页签由接口值控制（返回值大于0时显示）
    if (tab.name == "hbjyd") {
      return isShow_hbjyd.value;
    }
    // 其他页签始终显示
    return true;
  });
});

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
    console.log("oldId", oldId);
    console.log("newId", newId);
    console.log("newId && oldId !== newId", newId && oldId !== newId);
    if (newId && oldId !== newId) {
      // 由于使用了 v-if，当前激活的 tab 会自动响应 sampleData 变化
      // 因为子组件的 watch 会触发
      console.log("样本数据已变化:", oldId, "->", newId);
    }
  },
  { deep: false } // 不需要深度监听
);

// 获取历史对比显示配置
const getXtcsDicts = async () => {
  try {
    const res = await getGroupSystemCodesApi({
      codes: ["cgjy_017"], // 参数编码（固定值） 常规是cgjy_017
      testGroupId: props.groupId
    });
    // '0' 隐藏, '1' 显示
    isShow_lsdb.value = res?.data.cgjy_017.paramValue === "1";
  } catch (error) {
    console.error("获取历史对比配置失败:", error);
    isShow_lsdb.value = true; // 默认显示
  }
};

/**
 * 获取合并页签是否显示（当前使用假接口）
 * 规则：返回值 > 0 显示【合并】tab
 */
const getHbjydVisibleApi = async () => {
  // TODO: 后续替换为真实接口
  return Promise.resolve({
    code: 200,
    data: {
      count: 1
    }
  });
};

/**
 * 拉取合并tab显示配置
 */
const getHbjydVisible = async () => {
  try {
    const res = await getHbjydVisibleApi();
    const count = Number(res?.data?.count || 0);
    isShow_hbjyd.value = count > 0;
  } catch (error) {
    console.error("获取合并tab配置失败:", error);
    isShow_hbjyd.value = false;
  }
};

/**
 * 兜正当前激活tab：如果当前tab不可见，切回一般结果
 */
const correctActiveTab = () => {
  const hasCurrentTab = visibleTabList.value.some((tab) => tab.name == activeTab.value);
  if (!hasCurrentTab) {
    activeTab.value = "ybjg";
  }
};

watch(visibleTabList, () => {
  correctActiveTab();
});

// 组件挂载时获取配置
onMounted(() => {
  getXtcsDicts();
  getHbjydVisible();
});

// 暴露引用（供 WebSocket 使用）
const tabYbjgRef = computed(() => tabRefs.value["ybjg"]);

defineExpose({
  tabYbjgRef
});
</script>

<style scoped lang="scss">
.ljz-container {
  .tabs-header {
    display: flex;
    align-items: center;
    padding: 0 12px 0 16px;
    border-bottom: 1px solid #e5e6eb;
    background: #fff;
  }

  .tabs-header-pane {
    overflow: hidden;
  }

  .tabs-header-right {
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: flex-end;
    min-height: 40px;
    margin-left: 16px;
  }

  :deep(.el-tabs__header) {
    margin: 0;
    padding: 0;
    border-bottom: 0;
  }

  :deep(.el-tabs__nav-wrap) {
    padding: 0;
  }

  :deep(.el-tabs__item) {
    padding: 0;
  }

  :deep(.el-tabs__item + .el-tabs__item) {
    margin-left: 20px;
  }
  :deep(.el-tabs__nav-wrap:after) {
    display: none;
  }
  :deep(.el-tabs__active-bar) {
    height: 3px;
  }
}
</style>
