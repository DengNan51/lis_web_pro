<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 220px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 h-full overflow-hidden pl-[0px]" style="background: #fff">
      <component :is="activeComp" v-bind="activeProps" :key="activeKey" />
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, onMounted, onBeforeUnmount, nextTick, reactive, defineAsyncComponent, markRaw } from "vue";
import Tree from "@/views/xtsz/components/treeStyle0.vue";
import { Memo } from "@element-plus/icons-vue";

const treeRef = ref();
const defaultProps = {
  children: "children",
  label: "menuName"
};
const qualityIndicatorIcon = markRaw(Memo);

// 左侧功能树（添加 pageId 配置）
const treeData = ref([
  { path: "/bblxcwl", menuName: "标本类型错误率", slot: true, icon: qualityIndicatorIcon, pageId: "2016681383017656320", layout: "waterfall" },
  { path: "/bbrqcwl", menuName: "标本容器错误率", slot: true, icon: qualityIndicatorIcon, pageId: "2016756830606798848", layout: "waterfall" },
  { path: "/bbcjlcwl", menuName: "标本采集量错误率", slot: true, icon: qualityIndicatorIcon, pageId: "2016758414342434816", layout: "waterfall" },
  { path: "/xpywrl", menuName: "血培养污染率", slot: true, icon: qualityIndicatorIcon, pageId: "2016758882879746048", layout: "waterfall" },
  { path: "/knbbkjl", menuName: "抗凝标本抗集率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759085745647616", layout: "waterfall" },
  { path: "/bbjsl", menuName: "标本拒收率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759262481035264", layout: "waterfall" },
  { path: "/snzkxmkzl", menuName: "室内质控项目开展率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759290213773312", layout: "waterfall" },
  { path: "/snzkxmbyxsbhgl", menuName: "室内质控项目变异系数不合格率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759314993721344", layout: "waterfall" },
  { path: "/snzpxmcjl", menuName: "室间质评项目参加率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759389711052800", layout: "waterfall" },
  { path: "/snzpxmhgl", menuName: "室间质评项目合格率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759420098785280", layout: "waterfall" },
  { path: "/jyxmtdpjffsyl", menuName: "检验项目替代评价方法使用率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759452084547584", layout: "waterfall" },
  { path: "/jyzzzsjd90bfws", menuName: "检验总周转时间第90百分位数", slot: true, icon: qualityIndicatorIcon, pageId: "2016759477904683008", layout: "waterfall" },
  { path: "/jybgbzql", menuName: "检验报告不正确率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759501044658176", layout: "waterfall" },
  { path: "/wjztbl", menuName: "危急值通报率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759537224724480", layout: "waterfall" },
  { path: "/wjztbjsl", menuName: "危急值通报及时率", slot: true, icon: qualityIndicatorIcon, pageId: "2016759560226287616", layout: "waterfall" },
]);

const activeKey = ref("");
const compMap = {
  bblxcwl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 标本类型错误率
  bbrqcwl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 标本容器错误率
  bbcjlcwl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 标本采集量错误率
  xpywrl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 血培养污染率
  knbbkjl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 抗凝标本抗集率
  bbjsl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 标本拒收率
  snzkxmkzl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 室内质控项目开展率
  snzkxmbyxsbhgl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 室内质控项目变异系数不合格率
  snzpxmcjl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 室内质评项目参加率
  snzpxmhgl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 室内质评项目合格率
  jyxmtdpjffsyl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 检验项目替代评价方法使用率
  jyzzzsjd90bfws: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 检验总周转时间第90百分位数
  jybgbzql: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 检验报告不正确率
  wjztbl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 危急值通报率
  wjztbjsl: defineAsyncComponent(() => import("@/views/iframe/index.vue")), // 危急值通报及时率
};
const activeComp = shallowRef(null);
const activeProps = reactive({});

const switchComp = (path, data) => {
  if (!path) return;
  // "path"为 "/overview" 去掉斜杠
  let charToDelete = "/";
  let newPath = path.replace(charToDelete, "");
  const comp = compMap[newPath];
  if (comp) {
    activeKey.value = newPath;
    activeComp.value = comp;

    // 清空之前的 props
    Object.keys(activeProps).forEach(key => delete activeProps[key]);

    // 设置新的 props（模拟 route.query）
    activeProps.typeId = newPath;
    activeProps.pageId = data?.pageId || "default_page_id";
    activeProps.layout = data?.layout || "waterfall";

    // 同步更新左侧树的选中状态
    treeRef.value?.setCurrent("/" + newPath);
  }
};

const onTreeClick = ({ data } = {}) => {
  console.log("data", data);
  // 只允许点击叶子节点切换组件
  if (data && (!data.children || data.children.length === 0)) {
    switchComp(data.path, data);
  }
};

onMounted(async () => {
});
</script>

<style scoped></style>
