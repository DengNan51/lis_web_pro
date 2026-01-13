<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 200px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="zkHidden ? [] : treeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 h-full overflow-hidden pl-[0px]" style="background: #fff">
      <!-- <keep-alive> -->
      <component :is="activeComp" v-bind="activeProps" :key="activeKey" />
      <!-- </keep-alive> -->
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, onMounted, nextTick, reactive, defineAsyncComponent, provide } from "vue";
import Tree from "@/views/xtsz/components/treeStyle0.vue";
import { useRoute } from "vue-router";
import { getChildMenu } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { DataAnalysis, Memo, DocumentCopy, ScaleToOriginal } from "@element-plus/icons-vue";

// 读取环境变量控制是否隐藏质控功能（注意：环境变量的值是字符串）
const zkHidden = import.meta.env.VITE_HIDDEN_ZK === 'true';

const route = useRoute();
const treeRef = ref();
const defaultProps = {
  children: "children",
  label: "menuName"
};
// 左侧功能树（从后端API获取）
// 参考数据结构（实际从 getChildMenu 接口获取）：

const treeData = ref([
  { path: "/rjk", menuName: "日监控", slot: true, icon: Memo },
  { path: "/rzk", menuName: "日质控", slot: true, icon: Memo },
  { path: "/yzk_single", menuName: "月质控-单浓度", slot: true, icon: Memo },
  { path: "/yzk_more", menuName: "月质控-多浓度", slot: true, icon: Memo },
  { path: "/skcl", menuName: "失控处理", slot: true, icon: Memo },
  { path: "/zkdb", menuName: "质控对比", slot: true, icon: Memo },
  { path: "/jkf", menuName: "即刻法", slot: true, icon: Memo },
  { path: "/zk_jcsjwh", menuName: "质控基础数据维护", slot: true, icon: Memo }
]);

const activeKey = ref("");
const compMap = {
  // 质控管理
  rjk: defineAsyncComponent(() => import("@/views/zk/components/Rjk/index.vue")), // 日监控
  rzk: defineAsyncComponent(() => import("@/views/zk/components/Rzk/index.vue")), // 日质控
  yzk_single: defineAsyncComponent(() => import("@/views/zk/components/Yzk_SingleNd/index.vue")), // 月质控-单浓度
  yzk_more: defineAsyncComponent(() => import("@/views/zk/components/Yzk_MoreNd/index.vue")), // 月质控-多浓度
  skcl: defineAsyncComponent(() => import("@/views/zk/components/Skcl/index.vue")), // 失控处理
  zkdb: defineAsyncComponent(() => import("@/views/zk/components/Zkdb/index.vue")), // 质控对比
  jkf: defineAsyncComponent(() => import("@/views/zk/components/Jkf/index.vue")), // 即刻法
  zk_jcsjwh: defineAsyncComponent(() => import("@/views/zk/components/Zk_jcsjwh/index.vue")) // 质控基础数据维护
};
const activeComp = shallowRef(null);
const activeProps = reactive({});

// 跳转时携带的数据（如从日质控跳转到失控处理时携带的 resultId 数组）
const transferData = ref(null);

const switchComp = (path, data = null) => {
  if (!path) return;
  // "path"为 "/cygwh" 去掉斜杠
  let charToDelete = "/";
  let newPath = path.replace(charToDelete, "");
  const comp = compMap[newPath];
  if (comp) {
    activeKey.value = newPath;
    activeComp.value = comp;
    // 将当前叶子节点 key 作为 typeId 传递
    activeProps.typeId = newPath;
    // 保存跳转时携带的数据
    transferData.value = data;
    // 同步更新左侧树的选中状态
    treeRef.value?.setCurrent("/" + newPath);
  }
};

// 提供切换组件的方法给子组件使用
provide('switchZkComp', switchComp);
// 提供获取跳转数据的方法
provide('getZkTransferData', () => transferData.value);
// 提供清除跳转数据的方法
provide('clearZkTransferData', () => { transferData.value = null; });

const onTreeClick = ({ data } = {}) => {
  console.log("data", data);
  // 只允许点击叶子节点切换组件
  if (data && (!data.children || data.children.length === 0)) {
    switchComp(data.path);
  }
};
// 图标映射表
const iconMap = {
  检验基础数据设置: Memo,
  基础数据设置: DataAnalysis,
  微生物基础数据设置: ScaleToOriginal
};

// 递归过滤掉 path 为空的菜单项，并添加图标
const filterEmptyPath = (menus) => {
  if (!Array.isArray(menus)) return [];
  return menus.filter((item) => {
    // 过滤掉 path 为空、null、undefined 的项
    if (!item.path || item.path.trim() === "") {
      return false;
    }
    // 根据菜单名称匹配图标
    if (item.menuName && iconMap[item.menuName]) {
      item.icon = iconMap[item.menuName];
    }
    // 如果有子菜单，递归过滤
    if (item.children && item.children.length > 0) {
      item.children = filterEmptyPath(item.children);
    }
    return true;
  });
};

const routerId = ref("");
onMounted(async () => {
  // let menuTreeVOList = JSON.parse(localStorage.getItem("user-info"))?.data?.menuTreeVOList || [];
  // let userId = JSON.parse(localStorage.getItem("user-info"))?.data?.userId || "";
  // //获取当前路由
  // const currentPath = route.path;
  // if (currentPath) {
  //   routerId.value = menuTreeVOList.find((item) => item.path === currentPath)?.id;
  // }
  // let menuInfo = await getChildMenu({
  //   userId: userId,
  //   parentId: routerId.value
  // });
  // 过滤掉 path 为空的菜单项
  // treeData.value = filterEmptyPath(menuInfo.data || [])
  await nextTick();
  // 默认选中第一个叶子并加载
  const firstGroup = treeData.value?.[0];
  const firstLeaf = firstGroup?.children?.[0];
  if (firstLeaf) {
    treeRef.value?.setCurrent(firstLeaf.path);
    switchComp(firstLeaf.path);
  }
});
</script>

<style scoped></style>
