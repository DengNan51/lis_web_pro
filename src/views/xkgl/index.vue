<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 185px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="visibleTreeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 h-full overflow-hidden bg-white">
      <component :is="activeComp" v-if="activeComp" @go-return="handleGoReturn" />
    </div>

    <FloatNotice />
  </div>
</template>

<script setup>
import { markRaw, ref, onMounted, nextTick, shallowRef } from "vue";
import { Box, DataAnalysis, SetUp } from "@element-plus/icons-vue";
import { useRoute } from "vue-router";
import { getChildMenu } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import Tree from "@/views/xtsz/components/tree.vue";
import FloatNotice from "@/views/xkgl/components/FloatNotice.vue";
import Yxzy from "@/views/xkgl/components/yxzy/index.vue";
import Sqsh from "@/views/xkgl/components/Sqsh.vue";
import Jzpx from "@/views/xkgl/components/jzpx/index.vue";
import Xyrk from "@/views/xkgl/components/xyrk/index.vue";
import Kcxx from "@/views/xkgl/components/kcxx/index.vue";
import Xydb from "@/views/xkgl/components/xydb/index.vue";
import Xyth from "@/views/xkgl/components/xyth/index.vue";
import Xdhhsxd from "@/views/xkgl/components/Xdhhsxd.vue";
import Xyrktj from "@/views/xkgl/components/Xyrktj.vue";
import Xycktj from "@/views/xkgl/components/Xycktj.vue";
import Xykctj from "@/views/xkgl/components/Xykctj.vue";
import Hzyxmx from "@/views/xkgl/components/Hzyxmx.vue";
import Kssqmx from "@/views/xkgl/components/Kssqmx.vue";
import Gqyjmx from "@/views/xkgl/components/Gqyjmx.vue";
import Kcyjmx from "@/views/xkgl/components/Kcyjmx.vue";
import Xydbtj from "@/views/xkgl/components/Xydbtj.vue";
import Xypzwh from "@/views/xkgl/components/Xypzwh.vue";
import Kcyjwh from "@/views/xkgl/components/Kcyjwh.vue";
import Fxmjpz from "@/views/xkgl/components/Fxmjpz.vue";
import Xkzd from "@/views/xkgl/components/Xkzd.vue";
import Xtcs from "@/views/xkgl/components/Xtcs.vue";

const route = useRoute();
const treeRef = ref();
const activeKey = ref("");
const activeComp = shallowRef();
// 授权菜单加载成功前不展示目录。
const visibleTreeData = ref([]);

const defaultProps = {
  children: "children",
  label: "menuName"
};

// 叶子节点和右侧组件映射
const compMap = {
  yxzy: Yxzy,
  sqsh: Sqsh,
  jzpx: Jzpx,
  xyrk: Xyrk,
  kcxx: Kcxx,
  xydb: Xydb,
  xyth: Xyth,
  xdhhsxd: Xdhhsxd,
  xyrktj: Xyrktj,
  xycktj: Xycktj,
  xykctj: Xykctj,
  hzyxmx: Hzyxmx,
  kssqmx: Kssqmx,
  gqyjmx: Gqyjmx,
  kcyjmx: Kcyjmx,
  xydbtj: Xydbtj,
  xypzwh: Xypzwh,
  kcyjwh: Kcyjwh,
  fxmjpz: Fxmjpz,
  xkzd: Xkzd,
  xtcs: Xtcs
};

// 左侧目录树
const treeData = ref([
  {
    path: "yygl",
    menuName: "用血管理",
    icon: markRaw(Box),
    slot: true,
    children: [
      { path: "yxzy", menuName: "用血总览" },
      { path: "sqsh", menuName: "申请审核" },
      { path: "jzpx", menuName: "交叉配血" }
    ]
  },
  {
    path: "kcgl",
    menuName: "库存管理",
    icon: markRaw(Box),
    slot: true,
    children: [
      { path: "xyrk", menuName: "血液入库" },
      { path: "kcxx", menuName: "库存信息" },
      { path: "xydb", menuName: "血液调拨" },
      { path: "xyth", menuName: "血液退回" },
      { path: "xdhhsxd", menuName: "血袋回收与销毁" }
    ]
  },
  {
    path: "tjfx",
    menuName: "统计分析",
    icon: markRaw(DataAnalysis),
    slot: true,
    children: [
      { path: "xyrktj", menuName: "血液入库统计" },
      { path: "xycktj", menuName: "血液出库统计" },
      { path: "xykctj", menuName: "血液库存统计" },
      { path: "hzyxmx", menuName: "患者用血明细" },
      { path: "kssqmx", menuName: "科室申请明细" },
      { path: "gqyjmx", menuName: "过期预警明细" },
      { path: "kcyjmx", menuName: "库存预警明细" },
      { path: "xydbtj", menuName: "血液调拨统计" }
    ]
  },
  {
    path: "xjcsjsz",
    menuName: "血液基础数据设置",
    icon: markRaw(SetUp),
    slot: true,
    children: [
      { path: "xypzwh", menuName: "血液品种维护" },
      { path: "kcyjwh", menuName: "库存预警维护" },
      { path: "fxmjpz", menuName: "复检项目配置" },
      { path: "xkzd", menuName: "血库字典" },
      // { path: "xtcs", menuName: "系统参数" }
    ]
  }
]);

// 切换右侧组件
const switchComp = (path) => {
  if (!path) return;
  activeKey.value = path;
  activeComp.value = compMap[path];
};

const onTreeClick = ({ data } = {}) => {
  if (!data || data.children && data.children.length > 0) return;
  switchComp(data.path);
};

// 复检立即处理时切换到血液退回页面，并同步左侧目录选中状态。
const handleGoReturn = () => {
  treeRef.value?.setCurrent("xyth");
  switchComp("xyth");
};

// 获取默认选中的首个叶子节点
const getFirstLeaf = (list = []) => {
  for (const item of list) {
    if (item.children && item.children.length > 0) {
      const firstLeaf = getFirstLeaf(item.children);
      if (firstLeaf) {
        return firstLeaf;
      }
      continue;
    }
    return item;
  }
  return null;
};

// 按授权菜单路径过滤原目录，保留原有名称、图标和顺序，移除空分组。
const filterTreeData = (menus) => {
  const menuPaths = menus.flatMap((item) => item.children).filter((item) => item.path).map((item) => item.path.replace("/", ""));
  return treeData.value.map((item) => ({
    ...item,
    children: item.children.filter((child) => menuPaths.includes(child.path))
  })).filter((item) => item.children.length > 0);
};

// 获取当前用户的血库菜单权限，只更新用于展示的目录。
const loadMenuData = async () => {
  const { menuTreeVOList, userId } = JSON.parse(localStorage.getItem("user-info")).data;
  const menu = menuTreeVOList.find((item) => item.path == route.path);
  if (!menu || !userId) return;
  const menuInfo = await getChildMenu({ userId, parentId: menu.id });
  if (menuInfo.code == 200) {
    visibleTreeData.value = filterTreeData(menuInfo.data);
  }
};

onMounted(async () => {
  await loadMenuData();
  await nextTick();
  const firstLeaf = getFirstLeaf(visibleTreeData.value);
  if (!firstLeaf) return;
  treeRef.value?.setCurrent(firstLeaf.path);
  switchComp(firstLeaf.path);
});
</script>

<style scoped lang="scss">
:deep(.el-tree) {
  padding-left: 0 !important;
  padding-right: 0 !important;
}
</style>
