<template>
  <div class="h-full w-full flex flex-col overflow-hidden bg-white p-[12px]">
    <!-- 顶部 Tab -->
    <div class="flex items-center border-b border-[#e5e6eb]">
      <el-tabs v-model="activeTab" class="flex-1">
        <el-tab-pane v-for="(item, index) in tabs" :key="index" :label="item.label" :name="item.name" />
      </el-tabs>
    </div>
    <!-- 动态组件内容区 -->
    <div class="flex-1 min-h-0 pt-[12px] overflow-hidden">
      <component ref="rightComp" :is="compMap[activeTab]" />
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue";
import Qj from "./components/Qj.vue";
import Qcl from "./components/Qcl.vue";
import Cgjy from "./components/Cgjy.vue";
import Wswjy from "./components/Wswjy.vue";
import Jk from "./components/Jk.vue";
import Tmgzsz from "./components/Tmgzsz.vue";
import Zk from "./components/Zk.vue";
import Xkgl from "./components/Xkgl.vue";
const rightComp = ref();

const tabs = ref([
  { label: "全局", name: "Qj" },
  { label: "前处理", name: "Qcl" },
  { label: "常规检验", name: "Cgjy" },
  { label: "微生物检验", name: "Wswjy" },
  { label: "质控", name: "Zk" },
  { label: "血库管理", name: "Xkgl" },
  { label: "接口", name: "Jk" },
  { label: "条码规则设置", name: "Tmgzsz" },
]);

const compMap = {
  Qj,
  Qcl,
  Cgjy,
  Wswjy,
  Zk,
  Xkgl,
  Jk,
  Tmgzsz
};

const activeTab = ref("Qj");
</script>

<style scoped lang="scss">
:deep(.el-tabs__header) {
  margin-bottom: 0;
}
</style>
