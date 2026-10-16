<script setup>
import { markRaw, ref } from "vue";
import { Box, SetUp } from "@element-plus/icons-vue";
import Tree from "@/views/xtsz/components/tree.vue";
import Warehouse from "./components/ckgl/index.vue";
import ProductDictionary from "./components/spzdgl/index.vue";
import ProductCertificates from "./components/spzsgl/index.vue";
import InstrumentReagents from "./components/yqsj/index.vue";
import InstrumentProjectReagents from "./components/yqxmsjgl/index.vue";
import SystemParameters from "./components/xtcssz/index.vue";
import Receipt from "./components/crkgl/Receipt.vue";
import Transfer from "./components/crkgl/Transfer.vue";
import Requisition from "./components/crkgl/Requisition.vue";
import RequisitionReview from "./components/crkgl/RequisitionReview.vue";
import Outbound from "./components/crkgl/Outbound.vue";
import DirectOutbound from "./components/crkgl/DirectOutbound.vue";
import Adjustment from "./components/crkgl/Adjustment.vue";

const activeKey = ref("ckgl");

// 仅叶子菜单切换右侧内容，未实现的功能暂时保持空白。
const onTreeClick = ({ data }) => {
  if (data.children && data.children.length) return;
  activeKey.value = data.path;
};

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
      <Tree :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 min-w-0 h-full overflow-hidden bg-white">
      <Warehouse v-show="activeKey == 'ckgl'" />
      <ProductDictionary v-show="activeKey == 'spzdgl'" />
      <ProductCertificates v-show="activeKey == 'spzsgl'" />
      <InstrumentReagents v-show="activeKey == 'yqsj'" />
      <InstrumentProjectReagents v-show="activeKey == 'yqxmsjgl'" />
      <SystemParameters v-show="activeKey == 'xtcssz'" />
      <Receipt v-show="activeKey == 'sprkys'" />
      <Transfer v-show="activeKey == 'spyk'" />
      <Requisition v-show="activeKey == 'lysq'" />
      <RequisitionReview v-show="activeKey == 'lysh'" />
      <Outbound v-show="activeKey == 'spck'" />
      <DirectOutbound v-show="activeKey == 'zjck'" />
      <Adjustment v-show="activeKey == 'tkpyrk'" />
      <Adjustment v-show="activeKey == 'bsppck'" :outbound="true" />
    </div>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-tree) {
  padding-left: 0 !important;
  padding-right: 0 !important;
}
</style>
