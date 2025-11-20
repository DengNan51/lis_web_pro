<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 220px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="treeData" node-key="key" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 h-full overflow-hidden" style="background: #fff">
      <keep-alive>
        <component :is="activeComp" v-bind="activeProps" :key="activeKey" />
      </keep-alive>
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, onMounted, nextTick, reactive, defineAsyncComponent } from "vue";
import Tree from "@/views/xtsz/components/tree.vue";

const treeRef = ref();

// 左侧功能树（可后续替换为接口返回）
const treeData = ref([
  {
    key: "wswxtt",
    label: "微生物相关统计",
    children: [
      { key: "yxbbtj", label: "阳性标本统计" },
      { key: "yxlbtj", label: "阳性率统计" },
      { key: "ysslbtj", label: "样本数量统计" },
      { key: "jzblbtj", label: "细菌占比统计" },
      { key: "jxndlbtj", label: "细菌耐药率统计" },
      { key: "ybndlbtj", label: "抗生素耐药率统计" },
      { key: "ybsslbtj", label: "抗生素数量统计" },
      { key: "zjshmxbtj", label: "多重耐药明细统计" },
      { key: "tpjgtj", label: "涂片结果统计" }
    ]
  },
  {
    key: "whonet",
    label: "Whonet",
  },
  {
    key: "wswjcsjsz",
    label: "微生物基础数据设置",
    children: [
      { key: "wswwh", label: "微生物维护" },
      { key: "ksswh", label: "抗生素维护" },
      { key: "ymzwh", label: "药敏组维护" },
      { key: "ymjgzt", label: "药敏结果状态" },
      { key: "pyjwh", label: "培养基维护" },
      { key: "xmypyj", label: "项目与培养基" },
      { key: "yqwszl", label: "仪器微生物对照" },
      { key: "wswjygc", label: "微生物检验过程" }
    ]
  },
]);

const activeKey = ref("");
const compMap = {

  // 微生物相关统计

  // Whonet

  // 微生物基础数据设置
  wswwh: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/wswwh/index.vue")),
  ksswh: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/ksswh/index.vue")),
  // ksswh: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/ksswh/index.vue")),
  ymjgzt: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/ymjgzt/index.vue")),
  pyjwh: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/pyjwh/index.vue")),
  // ymzwh: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/ymzwh/index.vue")),
  // xmypyj: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/xmypyj/index.vue")),
  // yqwszl: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/yqwszl/index.vue")),
  // wswjygc: defineAsyncComponent(() => import("@/views/wsw/wswjcsjsz/wswjygc/index.vue")),
};
const activeComp = shallowRef(null);
const activeProps = reactive({});

const switchComp = (key) => {
  if (!key) return;
  const comp = compMap[key];
  if (comp) {
    activeKey.value = key;
    activeComp.value = comp;
    // 将当前叶子节点 key 作为 typeId 传递
    activeProps.typeId = key;
  }
};

const onTreeClick = ({ data } = {}) => {
    console.log('data',data)
  // 只允许点击叶子节点切换组件
  if (data && (!data.children || data.children.length === 0)) {
    switchComp(data.key);
  }
};

onMounted(async () => {
  await nextTick();
  // 默认选中第一个叶子并加载
  const firstGroup = treeData.value?.[0];
  const firstLeaf = firstGroup?.children?.[0];
  if (firstLeaf) {
    treeRef.value?.setCurrent(firstLeaf.key);
    switchComp(firstLeaf.key);
  }
});
</script>

<style scoped></style>
