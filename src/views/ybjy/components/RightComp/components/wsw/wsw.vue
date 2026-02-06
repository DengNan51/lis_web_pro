<template>
  <div class="wsw-container h-full flex flex-col overflow-hidden">
    <!-- 标题 -->
    <div class="px-4 py-3 border-b border-[#e5e6eb] bg-gray-50">
      <h3 class="text-base font-semibold">检验项目 【肝功能测试】</h3>
    </div>

    <!-- Tabs -->
    <el-tabs v-model="activeTab" class="flex-1 overflow-hidden" @tab-change="handleTabChange">
      <el-tab-pane v-for="tab in tabList" :key="tab.name" :label="tab.label" :name="tab.name">
        <div class="h-full overflow-hidden">
          <component 
            v-if="tab.component"
            :is="tab.component" 
            :sample-data="props.sampleData" 
            :show-graph-info="props.showGraphInfo"
          />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, defineAsyncComponent, computed, onMounted, watch } from 'vue';
import {
  tab_table_type, //查询 table 类型
} from "@/api/server/ybjy/ybjy_right_wsw.js";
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

const TAB_TYPE_TO_NAME = {
  "1": "tp_jz_py",
  "2": "tp",
  "3": "jz_py",
  "4": "ym_jd"
};

const enabledDynamicTabs = ref(new Set(["tp_jz_py", "tp", "jz_py", "ym_jd"]));

// 标签页配置（基础tab固定；4个动态tab由接口返回控制显示）
const baseTabList = [
  {
    name: "ybjg",
    label: "一般结果",
    component: defineAsyncComponent(() => import("./Tab_ybjg.vue"))
  },
  {
    name: "tp_jz_py",
    label: "涂片/接种/培养",
    component: defineAsyncComponent(() => import("./Tab_tp_jz_py/index.vue"))
  },
  {
    name: "tp",
    label: "涂片",
    component: defineAsyncComponent(() => import("./Tab_tp/index.vue"))
  },
  {
    name: "jz_py",
    label: "接种/培养",
    component: defineAsyncComponent(() => import("./Tab_jz_py/index.vue"))
  },
  {
    name: "ym_jd",
    label: "药敏/鉴定",
    component: defineAsyncComponent(() => import("./Tab_ym_jd/index.vue"))
  },
  {
    name: "lsdb",
    label: "历史对比",
    component: defineAsyncComponent(() => import("./Tab_lsdb/index.vue"))
  },
  {
    name: "xgyzbg",
    label: "相关医嘱报告",
    component: defineAsyncComponent(() => import("./Tab_xgyzbg.vue"))
  }
];

const tabList = computed(() => {
  return baseTabList.filter((t) => {
    if (!t || !t.component) return false;
    if (["tp_jz_py", "tp", "jz_py", "ym_jd"].includes(t.name)) {
      return enabledDynamicTabs.value.has(t.name);
    }
    return true;
  });
});

//mock假数据
const mockTabTypeResp = () => {
  return {
    code: 0,
    message: "",
    data: [
      { type: "1", name: "涂片/接种/培养" },
      { type: "2", name: "涂片" },
      { type: "3", name: "接种/培养" },
      { type: "4", name: "药敏/鉴定" }
    ],
    timestamp: Date.now()
  };
};

//刷新动态tab类型
const refreshTabTypes = async () => {
  try {
    const res = await tab_table_type({
    groupId: props.sampleData?.groupId || 1,
    sampleId: props.sampleData?.sampleId || 1
    });
    const list = res?.data && res?.data.length ? res?.data : mockTabTypeResp().data;
    const nextEnabled = new Set(
      list
        .map((it) => TAB_TYPE_TO_NAME[String(it?.type)])
        .filter(Boolean)
    );

    // nextEnabled 为空时不覆盖（避免接口返回了未知 type 或脏数据导致把动态 tab 全关掉）
    enabledDynamicTabs.value = nextEnabled.size ? nextEnabled : enabledDynamicTabs.value;
  } catch (error) {
    console.error("获取 tab 类型失败:", error);
    // 异常时走 mock，确保页面可用
    enabledDynamicTabs.value = new Set(["tp_jz_py", "tp", "jz_py", "ym_jd"]);
  }
};
// 检验组id和样本id改变时重新查动态tab
watch(
  () => [props.sampleData?.groupId, props.sampleData?.sampleId],
  () => {
    refreshTabTypes();
  }
);
// 这段代码是标签页系统的“安全卫士”，确保永远不会出现“激活了一个不存在的标签”这种情况
watch(
  () => tabList.value.map((t) => t.name).join(","),
  () => {
    const names = tabList.value.map((t) => t.name);
    if (!names.includes(activeTab.value)) {
      activeTab.value = names[0] || "ybjg";
    }
  },
  { immediate: true }
);

onMounted(() => {
  refreshTabTypes();
});

const handleTabChange = (tabName) => {
  console.log("切换到标签页:", tabName);
};
</script>

<style scoped lang="scss">
.wsw-container {
  :deep(.el-tabs) {
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  :deep(.el-tabs__header) {
    margin: 0;
    padding: 0 16px;
    border-bottom: 1px solid #e5e6eb;
  }

  :deep(.el-tabs__content) {
    flex: 1;
    overflow: hidden;
  }

  :deep(.el-tab-pane) {
    height: 100%;
  }
}
</style>
