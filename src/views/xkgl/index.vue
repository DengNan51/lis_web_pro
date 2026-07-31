<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 240px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 h-full overflow-hidden bg-white">
      <EmptyModule v-if="activeTitle" :title="activeTitle" />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick } from "vue";
import { Box, DataAnalysis, SetUp } from "@element-plus/icons-vue";
import Tree from "@/views/xtsz/components/tree.vue";
import EmptyModule from "@/views/xkgl/components/EmptyModule.vue";

const treeRef = ref();
const activeKey = ref("");
const activeTitle = ref("");

const defaultProps = {
  children: "children",
  label: "menuName"
};

// 左侧目录树
const treeData = ref([
  {
    path: "yygl",
    menuName: "用血管理",
    icon: Box,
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
    icon: Box,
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
    icon: DataAnalysis,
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
    icon: SetUp,
    slot: true,
    children: [
      { path: "xypzwh", menuName: "血液品种维护" },
      { path: "kcyjwh", menuName: "库存预警维护" },
      { path: "fxmjpz", menuName: "复检项目配置" },
      { path: "xkzd", menuName: "血库字典" },
      { path: "xtcs", menuName: "系统参数" }
    ]
  }
]);

// 叶子节点标题映射
const titleMap = {};

// 递归收集叶子节点标题
const collectLeafTitle = (list = []) => {
  list.forEach((item) => {
    if (item.children && item.children.length > 0) {
      collectLeafTitle(item.children);
      return;
    }
    titleMap[item.path] = item.menuName;
  });
};

// 切换右侧空壳内容
const switchComp = (path) => {
  if (!path) return;
  activeKey.value = path;
  activeTitle.value = titleMap[path] || "";
};

const onTreeClick = ({ data } = {}) => {
  if (!data || data.children && data.children.length > 0) return;
  switchComp(data.path);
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

onMounted(async () => {
  collectLeafTitle(treeData.value);
  await nextTick();
  const firstLeaf = getFirstLeaf(treeData.value);
  if (!firstLeaf) return;
  treeRef.value?.setCurrent(firstLeaf.path);
  switchComp(firstLeaf.path);
});
</script>

<style scoped lang="scss"></style>
