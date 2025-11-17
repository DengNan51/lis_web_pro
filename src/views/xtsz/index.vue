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
    key: "jyjcsjsz",
    label: "检验基础数据设置",
    children: [
      { key: "cygwh", label: "采样管维护" },
      { key: "cyzwh", label: "采样组维护" },
      { key: "zyzwh", label: "专业组维护" },
      { key: "jyzsz", label: "检验组设置" },
      { key: "xmsz", label: "项目设置" },
      { key: "yssz", label: "仪器设置" },
      { key: "ffgz", label: "分发规则" },
      { key: "zjsx", label: "专家审核规则" }
    ]
  },
  {
    key: "wswjsdzs",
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
  {
    key: "jgjcdsjssz",
    label: "机构基础数据设置",
    children: [
      { key: "jzzgl", label: "机构组管理" },
      { key: "jggl", label: "机构管理" },
      { key: "ksgl", label: "科室管理" },
      { key: "jsgl", label: "角色管理" },
      { key: "yhgl", label: "用户管理" }
    ]
  },
  {
    key: "ywzd",
    label: "业务字典"
  },
  {
    key: "ywqxcs",
    label: "业务权限参数"
  },
  {
    key: "sfdzm",
    label: "三方对照码",
    children: [
      { key: "ks", label: "科室" },
      { key: "nl", label: "年龄" },
      { key: "xb", label: "性别" },
      { key: "jzlx", label: "就诊类型" }
    ]
  }
]);

const activeKey = ref("");
const compMap = {
    cygwh: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/cygwh/index.vue")),
    cyzwh: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/cyzwh/index.vue")),
    zyzwh: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/zyzwh/index.vue")),
    // jyzsz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/jyzsz/index.vue")),
    // xmsz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/xmsz/index.vue")),
    // yssz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/yssz/index.vue")),
    ffgz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/ffgz/index.vue")),
    // zjsx: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/zjsx/index.vue")),
    // wswwh: defineAsyncComponent(() => import("@/views/xtsz/wswjsdzs/wswwh/index.vue")),
    // ksswh: defineAsyncComponent(() => import("@/views/xtsz/wswjsdzs/ksswh/index.vue")),
    // ymjgzt: defineAsyncComponent(() => import("@/views/xtsz/wswjsdzs/ymjgzt/index.vue")),
    // pyjwh: defineAsyncComponent(() => import("@/views/xtsz/wswjsdzs/pyjwh/index.vue")),
    // ymzwh: defineAsyncComponent(() => import("@/views/xtsz/wswjsdzs/ymzwh/index.vue")),
    // xmypyj: defineAsyncComponent(() => import("@/views/xtsz/wswjsdzs/xmypyj/index.vue")),
    // yqwszl: defineAsyncComponent(() => import("@/views/xtsz/wswjsdzs/yqwszl/index.vue")),
    // wswjygc: defineAsyncComponent(() => import("@/views/xtsz/wswjsdzs/wswjygc/index.vue")),
    // jzzgl: defineAsyncComponent(() => import("@/views/xtsz/jgjcdsjssz/jzzgl/index.vue")),
    // jggl: defineAsyncComponent(() => import("@/views/xtsz/jgjcdsjssz/jggl/index.vue")),
    // ksgl: defineAsyncComponent(() => import("@/views/xtsz/jgjcdsjssz/ksgl/index.vue")),
    // jsgl: defineAsyncComponent(() => import("@/views/xtsz/jgjcdsjssz/jsgl/index.vue")),
    // yhgl: defineAsyncComponent(() => import("@/views/xtsz/jgjcdsjssz/yhgl/index.vue")),
    // ywzd: defineAsyncComponent(() => import("@/views/xtsz/ywzd/index.vue")),
    // ywqxcs: defineAsyncComponent(() => import("@/views/xtsz/ywqxcs/index.vue")),
    // sfdzm: defineAsyncComponent(() => import("@/views/xtsz/sfdzm/index.vue")),
    // ks: defineAsyncComponent(() => import("@/views/xtsz/sfdzm/ks/index.vue")),
    // nl: defineAsyncComponent(() => import("@/views/xtsz/sfdzm/nl/index.vue")),
    // xb: defineAsyncComponent(() => import("@/views/xtsz/sfdzm/xb/index.vue")),
    // jzlx: defineAsyncComponent(() => import("@/views/xtsz/sfdzm/jzlx/index.vue")),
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
