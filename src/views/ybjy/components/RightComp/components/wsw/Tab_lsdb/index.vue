<template>
  <div class="wsw-container h-full flex flex-col overflow-hidden">
    <!-- Tabs -->
    <el-tabs v-model="activeTab" class="flex-1 overflow-hidden" @tab-change="handleTabChange">
      <el-tab-pane v-for="tab in tabList" :key="tab.name" :label="tab.label" :name="tab.name">
        <div class="h-full overflow-hidden">
          <component :is="tab.component" :sample-data="sampleData" :group-id="props.groupId"/>
        </div>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup>
import { ref, defineAsyncComponent } from "vue";

const props = defineProps({
  sampleData: {
    type: Object,
    default: null
  },
  groupId: {
    type: [String, Number],
    default: ""
  }, //检验组id
});

const activeTab = ref("jygc");

// 标签页配置
const tabList = [
  {
    name: "jygc",
    label: "检验过程",
    component: defineAsyncComponent(() => import("./components/jygc.vue"))
  },
  {
    name: "ym",
    label: "药敏",
    component: defineAsyncComponent(() => import("./components/ym.vue"))
  }
];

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
    padding: 8px 12px;
    border-bottom: 1px solid #e5e6eb;
  }

  :deep(.el-tabs__nav-wrap::after) {
    height: 0;
  }

  :deep(.el-tabs__active-bar) {
    display: none;
  }

  :deep(.el-tabs__nav) {
    border: none;
  }

  :deep(.el-tabs__item) {
    display: flex;
    width: 96px;
    height: 38px;
    padding: 0;
    justify-content: center;
    align-items: center;
    box-sizing: border-box;
    border-radius: 4px 4px 0 0;
    background: var(--Gray-Gray1, #f3f3f3);
    color: var(---2, #666);

    /* Body/Medium */
    font-family: "PingFang SC";
    font-size: 14px;
    font-weight: 400;
    line-height: 22px; /* 157.143% */
    margin-right: 5px;
    text-align: center;

  }

  :deep(.el-tabs__item.is-active) {
    display: flex;
    width: 96px;
    height: 38px;
    padding: 0;
    justify-content: center;
    align-items: center;
    box-sizing: border-box;
    border-radius: 4px 4px 0 0;
    background: var(--Brand-Brand2-Focus, #d9e1ff);
    color: #333;

    /* Title/Small */
    font-family: "PingFang SC";
    font-size: 14px;
    font-weight: 600;
    line-height: 22px; /* 157.143% */
    margin-right: 5px;
    text-align: center;
  }

  :deep(.el-tabs__item:hover) {
    // color: #165dff;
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