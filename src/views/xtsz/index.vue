<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 220px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="treeData" node-key="key" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 h-full overflow-hidden pl-[8px]" style="background: #fff">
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
      { key: "yqsz", label: "仪器设置" },
      { key: "ffgz", label: "分发规则" },
      { key: "zjshgz", label: "专家审核规则" }
    ]
  },
  {
    key: "jcdsjssz",
    label: "基础数据设置",
    children: [
      { key: "jggl", label: "机构管理" },
      { key: "jsgl", label: "角色管理" },
      { key: "yhgl", label: "用户管理" },
      { key: "jjrwh", label: "节假日维护" },
      { key: "ywzd", label: "业务字典" },
      { key: "ywqxcs", label: "业务权限参数" },
      { key: "sfdzm", label: "三方对照码" },
    ]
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
  // 检验基础数据设置
  cygwh: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/cygwh/index.vue")),
  cyzwh: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/cyzwh/index.vue")),
  zyzwh: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/zyzwh/index.vue")),
  jyzsz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/jyzsz/index.vue")),
  xmsz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/xmsz/index.vue")),
  yqsz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/yqsz/index.vue")),
  ffgz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/ffgz/index.vue")),
  zjshgz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/zjshgz/index.vue")),
  // 基础数据设置
  jggl: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/jggl/index.vue")),
  jsgl: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/jsgl/index.vue")),
  yhgl: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/yhgl/index.vue")),
  jjrwh: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/jjrwh/index.vue")),
  ywzd: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/ywzd/index.vue")),
  ywqxcs: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/ywqxcs/index.vue")),
  sfdzm: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/sfdzm/index.vue")),
  // 三方对照码
  ks: defineAsyncComponent(() => import("@/views/xtsz/sfdzm/ks/index.vue")),
  nl: defineAsyncComponent(() => import("@/views/xtsz/sfdzm/nl/index.vue")),
  xb: defineAsyncComponent(() => import("@/views/xtsz/sfdzm/xb/index.vue")),
  jzlx: defineAsyncComponent(() => import("@/views/xtsz/sfdzm/jzlx/index.vue"))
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
  console.log("data", data);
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
