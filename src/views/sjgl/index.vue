<script setup>
import { markRaw, ref } from "vue";
import { Box, SetUp } from "@element-plus/icons-vue";
import Tree from "@/views/xtsz/components/tree.vue";

const defaultProps = {
  children: "children",
  label: "menuName"
};

// 试剂管理菜单沿用血库管理的目录树，默认展开并选中首个子菜单。
const treeData = ref([
  {
    path: "jcsj",
    menuName: "基础数据",
    icon: markRaw(SetUp),
    slot: true,
    children: [
      { path: "ckgl", menuName: "仓库管理" },
      { path: "spzdgl", menuName: "商品字典管理" },
      { path: "spzsgl", menuName: "商品证书管理" },
      { path: "yqsj", menuName: "仪器试剂" },
      { path: "yqxmsjgl", menuName: "仪器项目试剂关联" },
      { path: "xtcssz", menuName: "系统参数设置" },
      { path: "bqtmgz", menuName: "标签条码规则" }
    ]
  },
  {
    path: "crkgl",
    menuName: "出入库管理",
    icon: markRaw(Box),
    slot: true,
    children: [
      { path: "sprkys", menuName: "商品入库验收" },
      { path: "spyk", menuName: "商品移库(直接移库)" },
      { path: "yksq", menuName: "移库申请(暂定)" },
      { path: "yksp", menuName: "移库审批(暂定)" },
      { path: "lysq", menuName: "领用申请" },
      { path: "lysh", menuName: "领用审核" },
      { path: "spck", menuName: "商品出库" },
      { path: "zjck", menuName: "直接出库" },
      { path: "tkpyrk", menuName: "退库/盘盈入库" },
      { path: "bsppck", menuName: "报损/盘亏出库" }
    ]
  }
]);
</script>

<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 185px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree :tree-data="treeData" :props="defaultProps" node-key="path" />
    </div>

    <!-- 右侧保留业务内容区域，后续接入各子菜单功能。 -->
    <div class="flex-1 h-full overflow-hidden bg-white"></div>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-tree) {
  padding-left: 0 !important;
  padding-right: 0 !important;
}
</style>
