<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 220px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 h-full overflow-hidden" style="background: #fff">
      <!-- <keep-alive> -->
      <component :is="activeComp" v-bind="activeProps" :key="activeKey" />
      <!-- </keep-alive> -->
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, onMounted, nextTick, reactive, defineAsyncComponent } from "vue";
import Tree from "@/views/xtsz/components/tree.vue";
import { getChildMenu } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { ScaleToOriginal } from "@element-plus/icons-vue";
import { useRoute } from "vue-router";
const route = useRoute();
const treeRef = ref();
const defaultProps = {
  children: "children",
  label: "menuName"
};
// 左侧功能树（可后续替换为接口返回）
const treeData = ref([
  // {
  //   path: "wswxtt",
  //   menuName: "微生物相关统计",
  //   children: [
  //     { path: "yxbbtj", menuName: "阳性标本统计" },
  //     { path: "yxlbtj", menuName: "阳性率统计" },
  //     { path: "ysslbtj", menuName: "样本数量统计" },
  //     { path: "jzblbtj", menuName: "细菌占比统计" },
  //     { path: "jxndlbtj", menuName: "细菌耐药率统计" },
  //     { path: "ybndlbtj", menuName: "抗生素耐药率统计" },
  //     { path: "ybsslbtj", menuName: "抗生素数量统计" },
  //     { path: "zjshmxbtj", menuName: "多重耐药明细统计" },
  //     { path: "tpjgtj", menuName: "涂片结果统计" }
  //   ]
  // },
  // {
  //   path: "whonet",
  //   menuName: "Whonet",
  // },
  // {
  //   path: "wswjcsjsz",
  //   menuName: "微生物基础数据设置",
  //   children: [
  //     { path: "wswwh", menuName: "微生物维护" },
  //     { path: "ksswh", menuName: "抗生素维护" },
  //     { path: "ymzwh", menuName: "药敏组维护" },
  //     { path: "ymjgzt", menuName: "药敏结果状态" },
  //     { path: "pyjwh", menuName: "培养基维护" },
  //     { path: "xmypyj", menuName: "项目与培养基" },
  //     { path: "yqwswdz", menuName: "仪器微生物对照" },
  //     { path: "wswjygc", menuName: "微生物检验过程" }
  //   ]
  // },
]);

const activeKey = ref("");
const compMap = {
  // 微生物相关统计
  dcnymxtj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/dcnymxtj/index.vue")),
  kssnyltj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/kssnyltj/index.vue")),
  ksssltj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/ksssltj/index.vue")),
  tpjgtj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/tpjgtj/index.vue")),
  whonet: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/whonet/index.vue")),
  xjnyltj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/xjnyltj/index.vue")),
  xjzbtj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/xjzbtj/index.vue")),
  ybsltj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/ybsltj/index.vue")),
  yxbbtj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/yxbbtj/index.vue")),
  yxltj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/yxltj/index.vue")),
  wswtattj: defineAsyncComponent(() => import("@/views/wsw/wswxgtj/wswtattj/index.vue")),

  // Whonet

  // 微生物基础数据设置
  wswwh: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/wswwh/index.vue")),
  ksswh: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/ksswh/index.vue")),
  ymzwh: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/ymzwh/index.vue")),
  pyjwh: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/pyjwh/index.vue")),
  xmypyj: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/xmypyj/index.vue")),
  yqwswdz: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/yqwswdz/index.vue")),
  wswjygc: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/wswjygc/index.vue"))
};
const activeComp = shallowRef(null);
const activeProps = reactive({});

const switchComp = (path) => {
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
  }
};

const onTreeClick = ({ data } = {}) => {
  console.log("data", data);
  // 只允许点击叶子节点切换组件
  if (data && (!data.children || data.children.length === 0)) {
    switchComp(data.path);
  }
};

// 图标映射表
const iconMap = {
  微生物相关统计: ScaleToOriginal,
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
  let menuTreeVOList = JSON.parse(localStorage.getItem("user-info"))?.data?.menuTreeVOList || [];
  let userId = JSON.parse(localStorage.getItem("user-info"))?.data?.userId || "";
  //获取当前路由
  const currentPath = route.path;
  if (currentPath) {
    routerId.value = menuTreeVOList.find((item) => item.path === currentPath)?.id;
  }
  let menuInfo = await getChildMenu({
    userId: userId,
    parentId: routerId.value
  });
  // 过滤掉 path 为空的菜单项
  // treeData.value = filterEmptyPath(menuInfo.data || [])
  // 如果需要使用静态菜单数据进行测试，取消下面的注释
  treeData.value = [
    {
      path: "wswxgtj",
      menuName: "微生物相关统计",
      children: [
        { path: "yxbbtj", menuName: "阳性标本统计" },
        { path: "yxltj", menuName: "阳性率统计" },
        { path: "ybsltj", menuName: "样本数量统计" },
        { path: "xjzbtj", menuName: "细菌占比统计" },
        { path: "xjnyltj", menuName: "细菌耐药率统计" },
        { path: "kssnyltj", menuName: "抗生素耐药率统计" },
        { path: "ksssltj", menuName: "抗生素数量统计" },
        { path: "dcnymxtj", menuName: "多重耐药明细统计" },
        { path: "tpjgtj", menuName: "涂片结果统计" },
        { path: "whonet", menuName: "Whonet" },
        { path: "wswtattj", menuName: "微生物TAT统计" }
      ]
    },
    {
      path: "wswjcsjsz",
      menuName: "微生物基础数据设置",
      children: [
        { path: "wswwh", menuName: "微生物维护" },
        { path: "ksswh", menuName: "抗生素维护" },
        { path: "ymzwh", menuName: "药敏组维护" },
        { path: "pyjwh", menuName: "培养基维护" },
        { path: "xmypyj", menuName: "项目与培养基" },
        { path: "yqwswdz", menuName: "仪器微生物对照" },
        { path: "wswjygc", menuName: "微生物检验过程" }
      ]
    }
  ];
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
