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
import { ref, shallowRef, onMounted, onBeforeUnmount, nextTick, reactive, defineAsyncComponent } from "vue";
import Tree from "@/views/xtsz/components/treeStyle0.vue";
import { Memo } from "@element-plus/icons-vue";
import WebSocketClient from "@/utils/ws";

// WebSocket 实例
let ws = null;

const treeRef = ref();
const defaultProps = {
  children: "children",
  label: "menuName"
};

// 左侧功能树（添加 pageId 配置）
const treeData = ref([
  { path: "/bblxcwl", menuName: "标本类型错误率", slot: true, icon: Memo, pageId: "page_001", layout: "waterfall" },
  { path: "/bbrqcwl", menuName: "标本容器错误率", slot: true, icon: Memo, pageId: "page_002", layout: "waterfall" },
  { path: "/bbcjlcwl", menuName: "标本采集量错误率", slot: true, icon: Memo, pageId: "page_003", layout: "waterfall" },
  { path: "/xpywrl", menuName: "血培养污染率", slot: true, icon: Memo, pageId: "page_004", layout: "waterfall" },
  { path: "/knbbkjl", menuName: "抗凝标本抗集率", slot: true, icon: Memo, pageId: "page_005", layout: "waterfall" },
  { path: "/bbjsl", menuName: "标本拒收率", slot: true, icon: Memo, pageId: "page_006", layout: "waterfall" },
  { path: "/snzkxmkzl", menuName: "室内质控项目开展率", slot: true, icon: Memo, pageId: "page_007", layout: "waterfall" },
  { path: "/snzkxmbyxsbhgl", menuName: "室内质控项目变异系数不合格率", slot: true, icon: Memo, pageId: "page_008", layout: "waterfall" },
  { path: "/snzpxmcjl", menuName: "室内质评项目参加率", slot: true, icon: Memo, pageId: "page_009", layout: "waterfall" },
  { path: "/snzpxmhgl", menuName: "室内质评项目合格率", slot: true, icon: Memo, pageId: "page_010", layout: "waterfall" },
  { path: "/jyxmtdpjffsyl", menuName: "检验项目替代评价方法使用率", slot: true, icon: Memo, pageId: "page_011", layout: "waterfall" },
  { path: "/jyzzzsjd90bfws", menuName: "检验总周转时间第90百分位数", slot: true, icon: Memo, pageId: "page_012", layout: "waterfall" },
  { path: "/jybgbzql", menuName: "检验报告不正确率", slot: true, icon: Memo, pageId: "page_013", layout: "waterfall" },
  { path: "/wjztbl", menuName: "危急值通报率", slot: true, icon: Memo, pageId: "page_014", layout: "waterfall" },
  { path: "/wjztbjsl", menuName: "危急值通报及时率", slot: true, icon: Memo, pageId: "page_015", layout: "waterfall" },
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
    activeProps.host = "10.0.15.33:32006"; // 可以从配置或环境变量获取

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
  await nextTick();
  // 默认选中第一个叶子并加载
  const firstLeaf = treeData.value?.[0];
  if (firstLeaf) {
    treeRef.value?.setCurrent(firstLeaf.path);
    switchComp(firstLeaf.path, firstLeaf);
  }

  // 初始化 WebSocket
  console.log("=== 开始初始化 WebSocket ===");
  ws = new WebSocketClient({
    testGroupId: '12', // 检验组ID
    handlers: {
      MICROBE_DATA_UPDATE: (data) => {
        console.log("🦠 [微生物检验数据更新]", data);
        // 这里可以刷新页面组件
      },
      SAMPLE_IMAGE_UPDATE: (data) => {
        console.log("🖼️ [样本图片更新]", data);
        // 这里可以刷新页面组件
      },
      GENERAL_DATA_UPDATE: (data) => {
        console.log("📊 [常规检验数据更新]", data);
      },
    },
    onMessage: (message) => {
      console.log("📨 [收到原始消息]", message);
    }
  });
});

// 组件销毁时关闭 WebSocket
onBeforeUnmount(() => {
  if (ws) {
    console.log("=== 关闭 WebSocket 连接 ===");
    ws.close();
  }
});
</script>

<style scoped></style>
