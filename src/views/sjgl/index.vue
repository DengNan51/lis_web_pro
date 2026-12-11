<script setup>
import { markRaw, ref } from "vue";
import { Box, Odometer, SetUp } from "@element-plus/icons-vue";
import Tree from "@/views/xtsz/components/tree.vue";
import Dashboard from "./components/sy/index.vue";
import Warehouse from "./components/jcsj/ckgl/index.vue";
import ProductDictionary from "./components/jcsj/spzdgl/index.vue";
import ProductCertificates from "./components/jcsj/spzsgl/index.vue";
import InstrumentReagents from "./components/jcsj/yqsj/index.vue";
import InstrumentProjectReagents from "./components/jcsj/yqxmsjgl/index.vue";
import SystemParameters from "./components/jcsj/xtcssz/index.vue";
import BarcodeRules from "./components/jcsj/bqtmgz/index.vue";
import Receipt from "./components/crkgl/sprkys/Receipt.vue";
import Transfer from "./components/crkgl/spyk/Transfer.vue";
import Requisition from "./components/crkgl/lysq/Requisition.vue";
import RequisitionReview from "./components/crkgl/lysh/RequisitionReview.vue";
import Outbound from "./components/crkgl/spck/Outbound.vue";
import DirectOutbound from "./components/crkgl/zjck/DirectOutbound.vue";
import Adjustment from "./components/crkgl/tkpyrk/Adjustment.vue";
import InventoryCount from "./components/kcgl/kcpd/InventoryCount.vue";
import InventoryWarning from "./components/kcgl/kcyj/InventoryWarning.vue";
import InventoryLedger from "./components/kcgl/kcmx/InventoryLedger.vue";
import InventoryTransactions from "./components/kcgl/crkmx/InventoryTransactions.vue";
import InventoryChanges from "./components/kcgl/kcbhb/InventoryChanges.vue";
import BatchVerification from "./components/phxnyz/index.vue";
import OutboundUsage from "./components/tj/cksyltj/index.vue";
import InboundMovementSummary from "./components/tj/rkmxhz/index.vue";
import OutboundMovementSummary from "./components/tj/ckmxhz/index.vue";
import StockStatistics from "./components/tj/spkctj/index.vue";

const activeKey = ref("sy");
// 当前菜单配置的组件参数。
const activeAttrs = ref();

// 菜单路径对应右侧组件，未配置的菜单保持空白。
const componentMap = {
  sy: Dashboard,
  ckgl: Warehouse,
  spzdgl: ProductDictionary,
  spzsgl: ProductCertificates,
  yqsj: InstrumentReagents,
  yqxmsjgl: InstrumentProjectReagents,
  xtcssz: SystemParameters,
  bqtmgz: BarcodeRules,
  sprkys: Receipt,
  spyk: Transfer,
  lysq: Requisition,
  lysh: RequisitionReview,
  spck: Outbound,
  zjck: DirectOutbound,
  tkpyrk: Adjustment,
  bsppck: Adjustment,
  kcpd: InventoryCount,
  kcyj: InventoryWarning,
  kcmx: InventoryLedger,
  crkmx: InventoryTransactions,
  kcbhb: InventoryChanges,
  phxnyz: BatchVerification,
  cksyltj: OutboundUsage,
  rkmxhz: InboundMovementSummary,
  ckmxhz: OutboundMovementSummary,
  spkctj: StockStatistics
};

// 仅叶子菜单切换右侧内容，未实现的功能暂时保持空白。
const onTreeClick = ({ data }) => {
  if (data.children && data.children.length) return;
  activeKey.value = data.path;
  activeAttrs.value = data.attrs;
};

const defaultProps = {
  children: "children",
  label: "menuName"
};

// 试剂管理菜单沿用血库管理的目录树，默认选中工作台。
const treeData = ref([
  { path: "sy", menuName: "工作台", icon: markRaw(Odometer), attrs: {} },
  {
    path: "jcsj",
    menuName: "基础数据",
    icon: markRaw(SetUp),
    slot: true,
    children: [
      { path: "ckgl", menuName: "仓库管理", attrs: {} },
      { path: "spzdgl", menuName: "商品字典管理", attrs: {} },
      { path: "spzsgl", menuName: "商品证书管理", attrs: {} },
      { path: "yqsj", menuName: "仪器试剂", attrs: {} },
      { path: "yqxmsjgl", menuName: "仪器项目试剂关联", attrs: {} },
      { path: "xtcssz", menuName: "系统参数设置", attrs: {} },
      { path: "bqtmgz", menuName: "标签条码规则", attrs: {} }
    ]
  },
  {
    path: "crkgl",
    menuName: "出入库管理",
    icon: markRaw(Box),
    slot: true,
    children: [
      { path: "sprkys", menuName: "商品入库验收", attrs: {} },
      { path: "spyk", menuName: "商品移库", attrs: {} },
      { path: "yksq", menuName: "移库申请", attrs: {} },
      { path: "yksp", menuName: "移库审批", attrs: {} },
      { path: "lysq", menuName: "领用申请", attrs: {} },
      { path: "lysh", menuName: "领用审核", attrs: {} },
      { path: "spck", menuName: "商品出库", attrs: {} },
      { path: "zjck", menuName: "直接出库", attrs: {} },
      { path: "tkpyrk", menuName: "退库/盘盈入库", attrs: {} },
      { path: "bsppck", menuName: "报损/盘亏出库", attrs: { outbound: true } }
    ]
  },
  {
    path: "kcgl",
    menuName: "库存管理",
    icon: markRaw(Box),
    slot: true,
    children: [
      { path: "kcpd", menuName: "库存盘点", attrs: {} },
      { path: "kcyj", menuName: "库存预警", attrs: {} },
      { path: "kcmx", menuName: "库存明细", attrs: {} },
      { path: "crkmx", menuName: "出入库明细", attrs: {} },
      { path: "kcbhb", menuName: "库存变化报表", attrs: {} }
    ]
  },
  { path: "phxnyz", menuName: "批号性能验证", attrs: {} },
  {
    path: "tj",
    menuName: "统计",
    slot: true,
    children: [
      { path: "cksyltj", menuName: "出库使用量统计", attrs: {} },
      { path: "rkmxhz", menuName: "入库明细汇总", attrs: {} },
      { path: "ckmxhz", menuName: "出库明细汇总", attrs: {} },
      { path: "spkctj", menuName: "商品库存统计", attrs: {} }
    ]
  },
]);
</script>

<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 185px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 min-w-0 h-full overflow-hidden bg-white">
      <!-- 按菜单重新创建组件，避免共用 Adjustment 的出入库页面复用状态。 -->
      <component :is="componentMap[activeKey]" :key="activeKey" v-bind="activeAttrs" />
    </div>
  </div>
</template>

<style scoped lang="scss">
:deep(.el-tree) {
  padding-left: 0 !important;
  padding-right: 0 !important;
}
</style>
