<template>
  <div class="wsw-container h-full flex flex-col overflow-hidden">
    <!-- 标题 -->
    <div class="px-4 py-3 border-b border-[#e5e6eb] bg-gray-50">
      <h3 class="text-base font-semibold">检验项目 【肝功能测试】</h3>
    </div>
    
    <!-- Tabs -->
    <el-tabs v-model="activeTab" class="flex-1 overflow-hidden" @tab-change="handleTabChange">
      <el-tab-pane 
        v-for="tab in tabList" 
        :key="tab.name"
        :label="tab.label" 
        :name="tab.name"
      >
        <div class="h-full overflow-hidden">
          <component 
            :is="tab.component" 
            :sample-data="sampleData" 
            :show-graph-info="showGraphInfo"
          />
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, defineAsyncComponent } from 'vue';

const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
    showGraphInfo: {
    type: Boolean,
    default: false
  }
});

const activeTab = ref('ybjg');

// 标签页配置
const tabList = [
  { 
    name: 'ybjg', 
    label: '一般结果', 
    component: defineAsyncComponent(() => import('./Tab_ybjg.vue'))
  },
  { 
    name: 'tp_jz_py', 
    label: '涂片/接种/培养', 
    component: defineAsyncComponent(() => import('./Tab_tp_jz_py/index.vue'))
  },
   { 
    name: 'tp', 
    label: '涂片', 
    component: defineAsyncComponent(() => import('./Tab_tp/index.vue'))
  },
  { 
    name: 'jz_py', 
    label: '接种/培养', 
    component: defineAsyncComponent(() => import('./Tab_jz_py/index.vue'))
  },
  { 
    name: 'ym_jd', 
    label: '药敏/鉴定', 
    component: defineAsyncComponent(() => import('./Tab_ym_jd/index.vue'))
  },
  { 
    name: 'lsdb', 
    label: '历史对比', 
    component: defineAsyncComponent(() => import('./Tab_lsdb/index.vue'))
  },
  { 
    name: 'xgyzbg', 
    label: '相关医嘱报告', 
    component: defineAsyncComponent(() => import('./Tab_xgyzbg.vue'))
  }
];

const handleTabChange = (tabName) => {
  console.log('切换到标签页:', tabName);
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