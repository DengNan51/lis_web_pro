<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 200px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick" />
    </div>

    <div class="flex-1 h-full overflow-hidden pl-[0px]" style="background: #fff">
      <!-- <keep-alive> -->
      <component :is="activeComp" v-bind="activeProps" :key="activeKey" />
      <!-- </keep-alive> -->
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, onMounted, nextTick, reactive, defineAsyncComponent } from "vue";
import Tree from "@/views/xtsz/components/tree.vue";
import { useRoute } from "vue-router";
import { getChildMenu } from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js";
import { DataAnalysis, GobletSquareFull, DocumentCopy, ScaleToOriginal } from "@element-plus/icons-vue";
const route = useRoute();
const treeRef = ref();
const defaultProps = {
  children: "children",
  label: "menuName"
};
// 左侧功能树（可后续替换为接口返回）
const treeData = ref([
  // {
  //   path: "jyjcsjsz",
  //   menuName: "检验基础数据设置",
  //   children: [
  //     { path: "cygwh", menuName: "采样管维护" },
  //     { path: "cyzwh", menuName: "采样组维护" },
  //     { path: "zylxwh", menuName: "专业类型维护" },
  //     { path: "jyzsz", menuName: "检验组设置" },
  //     { path: "xmsz", menuName: "项目设置" },
  //     { path: "yqsz", menuName: "仪器设置" },
  //     { path: "ffgz", menuName: "分发规则" },
  //     { path: "zjshgz", menuName: "专家审核规则" },
  //     { path: "jgztth", menuName: "结果状态替换" },
  //   ]
  // },
  // {
  //   path: "jcdsjssz",
  //   menuName: "基础数据设置",
  //   children: [
  //     { path: "jggl", menuName: "机构管理" },
  //     { path: "jsgl", menuName: "角色管理" },
  //     { path: "yhgl", menuName: "用户管理" },
  //     { path: "jjrwh", menuName: "节假日维护" },
  //     { path: "ywzd", menuName: "业务字典" },
  //     { path: "ywqxcs", menuName: "业务权限参数" },
  //     { path: "sfdzm", menuName: "三方对照码" },
  //     { path: "sjypz", menuName: "数据源配置" },
  //   ]
  // },
]);

const activeKey = ref("");
const compMap = {
  // 检验基础数据设置
  cygwh: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/cygwh/index.vue")),
  cyzwh: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/cyzwh/index.vue")),
  zylxwh: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/zylxwh/index.vue")),
  jyzsz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/jyzsz/index.vue")),
  xmsz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/xmsz/index.vue")),
  yqsz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/yqsz/index.vue")),
  ffgz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/ffgz/index.vue")),
  zjshgz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/zjshgz/index.vue")),
  jgztth: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/jgztth/index.vue")),
  tatpz: defineAsyncComponent(() => import("@/views/xtsz/jyjcsjsz/tatpz/index.vue")),

  // 基础数据设置
  jggl: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/jggl/index.vue")),
  jsgl: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/jsgl/index.vue")),
  yhgl: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/yhgl/index.vue")),
  jjrwh: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/jjrwh/index.vue")),
  ywzd: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/ywzd/index.vue")),
  ywqxcs: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/ywqxcs/index.vue")),
  sfdzm: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/sfdzm/index.vue")),
  sjypz: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/sjypz/index.vue")),
  xtcssz: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/xtcssz/index.vue")),
  xxcx: defineAsyncComponent(() => import("@/views/xtsz/jcsjsz/xxcx/index.vue"))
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
  检验基础数据设置: GobletSquareFull,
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
  treeData.value = filterEmptyPath(menuInfo.data || []);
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
