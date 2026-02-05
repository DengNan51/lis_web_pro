<template>
  <div class="ljz-container h-full flex flex-col overflow-hidden">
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
            :group-type="groupType"
            :group-id="groupId"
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
   groupType: {
    type: [String,Number],
    default: ''
  },//检验组类型  通用1  微生物2
  groupId: {
    type: [String,Number],
    default: ''
  },//检验组id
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
    name: 'lsdb', 
    label: '历史对比', 
    component: defineAsyncComponent(() => import('./Tab_lsdb.vue'))
  },
  { 
    name: 'xgyzbg', 
    label: '相关医嘱报告', 
    component: defineAsyncComponent(() => import('./Tab_xgyzbg.vue'))
  },
  { 
    name: 'bdyqjg', 
    label: '本单仪器结果', 
    component: defineAsyncComponent(() => import('./Tab_bdyqjg.vue'))
  },
  { 
    name: 'syyqjg', 
    label: '所有仪器结果', 
    component: defineAsyncComponent(() => import('./Tab_syyqjg.vue'))
  }
];

const handleTabChange = (tabName) => {
  console.log('切换到标签页:', tabName);
};
</script>

<style scoped lang="scss">
.ljz-container {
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