<!--
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-19 14:49:12
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-19 15:00:23
 * @FilePath: \lis_web\src\views\ccgl\index.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <div class="h-full w-full flex overflow-hidden">
    <div class="h-full" style="width: 200px; background: #fff; border-right: 1px solid #e5e6eb">
      <Tree ref="treeRef" :tree-data="treeData" :props="defaultProps" node-key="path" @onClickNode="onTreeClick"/>
    </div>

    <div class="flex-1 h-full overflow-hidden pl-[0px]" style="background: #fff">
        <component :is="activeComp" v-bind="activeProps" :key="activeKey" />
    </div>
  </div>
</template>

<script setup>
import { ref, shallowRef, onMounted, nextTick, reactive, defineAsyncComponent } from "vue";
import Tree from "@/views/xtsz/components/tree.vue";
import { useRoute } from "vue-router";
import {getChildMenu} from "@/api/server/xtsz/jyjcsjsz/jyjcsjsz.js"
const route = useRoute();
const treeRef = ref();
const defaultProps = {
  children: 'children',
  label: 'menuName'
}
// 左侧功能树（可后续替换为接口返回）
const treeData = ref([
  {
    path: "ccgl",
    menuName: "存储管理 ",
    // children: [
    //   { path: "cygwh", menuName: "采样管维护" }, 之后需要加子菜单参照这个，不需要就删掉
    // ]
  },
  {
    path: "sgjwh",
    menuName: "试管架维护",
  },
  {
    path: "bxwh",
    menuName: "冰箱维护",
  },
]);

const activeKey = ref("");
const compMap = {
  // 存储管理
  ccgl: defineAsyncComponent(() => import("@/views/ccgl/ccgl/index.vue")),
  sgjwh: defineAsyncComponent(() => import("@/views/ccgl/sgjwh/index.vue")),
  bxwh: defineAsyncComponent(() => import("@/views/ccgl/bxwh/index.vue")),
};
const activeComp = shallowRef(null);
const activeProps = reactive({});

const switchComp = (path) => {
  if (!path) return;
  // "path"为 "/cygwh" 去掉斜杠 
  let charToDelete = "/";
  let newPath=path.replace(charToDelete, '')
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
// 递归过滤掉 path 为空的菜单项
const filterEmptyPath = (menus) => {
  if (!Array.isArray(menus)) return [];
  return menus.filter(item => {
    // 过滤掉 path 为空、null、undefined 的项
    if (!item.path || item.path.trim() === '') {
      return false;
    }
    // 如果有子菜单，递归过滤
    if (item.children && item.children.length > 0) {
      item.children = filterEmptyPath(item.children);
    }
    return true;
  });
};

const routerId= ref('')
onMounted(async () => {
//   let menuTreeVOList= JSON.parse(localStorage.getItem("user-info"))?.data?.menuTreeVOList || []
//   let userId= JSON.parse(localStorage.getItem("user-info"))?.data?.userId || ''
//   //获取当前路由
//   const currentPath = route.path;
//   if(currentPath){
//     routerId.value =menuTreeVOList.find(item=>item.path===currentPath)?.id
//   }
//   let menuInfo=await getChildMenu({
//     userId:userId,
//     parentId:routerId.value,
//   })
//   // 过滤掉 path 为空的菜单项
//   treeData.value = filterEmptyPath(menuInfo.data || [])
//   await nextTick();
//   // 默认选中第一个叶子并加载
//   const firstGroup = treeData.value?.[0];
//   const firstLeaf = firstGroup?.children?.[0];
//   if (firstLeaf) {
//     treeRef.value?.setCurrent(firstLeaf.path);
//     switchComp(firstLeaf.path);
//   }
});
</script>

<style scoped></style>
