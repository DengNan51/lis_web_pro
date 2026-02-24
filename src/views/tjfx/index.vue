<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 200px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 h-full overflow-hidden pl-[0px]" style="background: #fff">
      <component :is="activeComp" v-bind="activeProps" :key="activeKey" />
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, onMounted, nextTick, reactive, defineAsyncComponent } from "vue";
import Tree from "@/views/xtsz/components/treeStyle0.vue";
import { Memo } from "@element-plus/icons-vue";

const treeRef = ref();
const defaultProps = {
  children: "children",
  label: "menuName"
};

// 左侧功能树
const treeData = ref([
  { path: "/cytj", menuName: "采样统计", slot: true, icon: Memo },
  { path: "/wstj", menuName: "外送统计", slot: true, icon: Memo },
  { path: "/thybtj", menuName: "退回样本统计", slot: true, icon: Memo },
  // { path: "/yczbgtj", menuName: "异常值报告统计", slot: true, icon: Memo },
  { path: "/wjzbgtj", menuName: "危急值报告统计", slot: true, icon: Memo },
  { path: "/xmjgtj", menuName: "项目结果统计", slot: true, icon: Memo },
  { path: "/xmltj", menuName: "项目量统计", slot: true, icon: Memo },
  { path: "/ybtj", menuName: "样本统计", slot: true, icon: Memo },
]);

const activeKey = ref("");
const compMap = {
  cytj: defineAsyncComponent(() => import("@/views/tjfx/components/cytj/index.vue")), // 采样统计
  wstj: defineAsyncComponent(() => import("@/views/tjfx/components/wstj/index.vue")), // 外送统计
  thybtj: defineAsyncComponent(() => import("@/views/tjfx/components/thybtj/index.vue")), // 退回样本统计
  // yczbgtj: defineAsyncComponent(() => import("@/views/tjfx/components/yczbgtj/index.vue")), // 异常值报告统计
  wjzbgtj: defineAsyncComponent(() => import("@/views/tjfx/components/wjzbgtj/index.vue")), // 危急值报告统计
  xmjgtj: defineAsyncComponent(() => import("@/views/tjfx/components/xmjgtj/index.vue")), // 项目结果统计
  xmltj: defineAsyncComponent(() => import("@/views/tjfx/components/xmltj/index.vue")), // 项目量统计
  ybtj: defineAsyncComponent(() => import("@/views/tjfx/components/ybtj/index.vue")), // 样本统计
};
const activeComp = shallowRef(null);
const activeProps = reactive({});

const switchComp = (path) => {
  if (!path) return;
  // "path"为 "/dataReport" 去掉斜杠
  let charToDelete = "/";
  let newPath = path.replace(charToDelete, "");
  const comp = compMap[newPath];
  if (comp) {
    activeKey.value = newPath;
    activeComp.value = comp;
    activeProps.typeId = newPath;
    // 同步更新左侧树的选中状态
    treeRef.value?.setCurrent("/" + newPath);
  }
};

const onTreeClick = ({ data } = {}) => {
  console.log("data", data);
  // 只允许点击叶子节点切换组件
  if (data && (!data.children || data.children.length === 0)) {
    switchComp(data.path);
  }
};

onMounted(async () => {
  await nextTick();
  // 默认选中第一个叶子并加载
  const firstLeaf = treeData.value?.[0];
  if (firstLeaf) {
    treeRef.value?.setCurrent(firstLeaf.path);
    switchComp(firstLeaf.path);
  }
});
</script>

<style scoped></style>