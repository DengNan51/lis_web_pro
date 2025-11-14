<!--
 * @Description: 标签页
 * @version: 版本
 * @Author: luokun
 * @Date: 2024-05-31 16:25:05
 * @LastEditTime: 2024-06-03 14:42:59
-->
<script setup>
import { onMounted, onBeforeUnmount, watch, ref, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useSso } from '@/stores/sso.js';

const $route = useRoute();
const $router = useRouter();

const tagData = ref([]);
const active = ref({});
const isShow = ref(false);

/**
 * 判断当前页面是否存入数组
 * @param {*} path path
 */
const isState = (path) => {
  return tagData.value.some((i) => i.path === path);
};
/**
 * 点击删除
 * @param {*} index 下标
 * @param {*} path path
 */
function change(index, path) {
  // 标签页长度等于1,并且是默认页面的时候,不进行删除
  let defaultPath = $router.resolve("/").matched[0].redirect; //获取默认跳转页面
  if (tagData.value.length === 1 && defaultPath === $route.path) {
    return;
  }

  // 当删除的页面,则跳转到上一个页面
  if ($route.path === path && tagData.value.length > 1) {
    let lastPath = tagData.value[tagData.value.length - 2].path; //点击的上一个数据的path
    $router.push(lastPath);
    // 重置选中样式
    active.value = {};
    active.value[lastPath] = "el-tag-active";
  }

  // 删除标签页
  let cpTagData = tagData.value;
  cpTagData.splice(index, 1);
  tagData.value = cpTagData;

  // 当数组不存在的时候,跳转到默认页面
  if (tagData.value.length === 0) {
    $router.push("/");
    return;
  }
}
/**
 * 点击跳转
 * @param {*} path path
 */
function goVue(path) {
  $router.push(path);
}
/**
 * 点击前进后退
 * @param {*} goTo
 */
function move(goTo) {
  // 获取到当前选tag下标
  let index = tagData.value.findIndex(
    (item) => Object.keys(active.value)[0] === item.path
  );
  // active.value = {};
  switch (goTo) {
    case "forward": // 后退
      index !== 0 ? $router.push(tagData.value[index - 1].path) : null;
      break;
    case "backoff": // 前进
      index !== tagData.value.length - 1
        ? $router.push(tagData.value[index + 1].path)
        : null;
      break;
  }
}

const tagContainer = ref();
// 监听路由信息
watch(
  () => $route,
  async (newValue) => {
    // 当页面不是 404、默认、登录页面的时候,并且标签页内不存在的时候
    if (
      newValue.name !== "not-found" &&
      newValue.path !== "/" &&
      newValue.path !== "/login"
    ) {
      if (!isState(newValue.path)) {
        tagData.value.push({
          title: newValue.meta.title,
          path: newValue.path,
          name: newValue.name
        });
      }
      active.value = {};
      active.value[newValue.path] = "el-tag-active";
      // tag在可视区域展示
      showTag();
    }
  },
  {
    deep: true,
    immediate: true,
  }
);
watch(() => tagData.value, (val, oldVal) => {
  store_sso.setTagData(tagData.value)
},{
  deep: true
})

let resizeObserver;
/**
 * 监听某个元素的大小
 * @param {*} state 是否监听
 */
function watchTag() {
  // ResizeObserver 监听指定元素的的大小变化

  resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      // 获取水平滚动条的长度
      var scrollWidth = tagContainer.value && tagContainer.value.scrollWidth;
      var clientWidth = tagContainer.value && tagContainer.value.clientWidth;
      var scrollbarWidth = scrollWidth - clientWidth;
      //  console.log(scrollbarWidth);
      isShow.value = scrollbarWidth > 0 ? true : false;
      // 宽度发生变化，执行 showTag 方法
      showTag();
    }
  });
  resizeObserver.observe(tagContainer.value);
}
// tag在可视区域展示
function showTag() {
  nextTick(() => {
    const tagElement = document.querySelector(".el-tag-active");
    if (tagElement) {
      const tagOffsetLeft = tagElement.offsetLeft;
      const tagContainerLeft =
        tagOffsetLeft -
        (tagContainer.value.offsetWidth - tagElement.offsetWidth) / 2;
      tagContainer.value.scrollTo({
        left: tagContainerLeft,
        behavior: "smooth", //平滑效果
      });
    }
  });
}

const store_sso=useSso();
const refreshPage=()=>{
  store_sso.setTagData(store_sso.appKey+=1)
}

onMounted(async () => {
  // 监听指定元素大小
  await nextTick();
  watchTag();
});
// 销毁前
onBeforeUnmount(() => {
  // 销毁前将监听取消
  resizeObserver.disconnect();
});
</script>

<template>
  <div class="flex">
    <div class="icon" @click="move('forward')" v-show="isShow">
      <el-icon><ArrowLeftBold /></el-icon>
    </div>
    <div
      class="bg-white p-[8px] pl-[12px] pr-[12px] flex w-full overflow-x-auto"
      style="border-bottom: 1px solid #D6DCE7;"
      ref="tagContainer"
    >
      <div
        v-for="(item, index) in tagData"
        :key="index"
        class="flex items-center"
      >
        <el-tag
          closable
          class="el-no-tag-active"
          :class="active[item.path]"
          @close="change(index, item.path)"
          @click="goVue(item.path)"
          >
          <div class="flex items-center">
            <el-icon @click="refreshPage"><Refresh /></el-icon>
            {{ item.title }}
          </div>
          </el-tag
        >
        <el-divider
          direction="vertical"
          v-show="index !== tagData.length - 1"
        />
      </div>
    </div>
    <div class="icon" @click="move('backoff')" v-show="isShow">
      <el-icon><ArrowRightBold /></el-icon>
    </div>
    <div class="icon" style="display: none">
      <el-icon><ArrowDownBold /></el-icon>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.btn {
  border-left: 10px solid #f2f4f9;
}

::v-deep .el-tag {
  cursor: pointer;
  border: 0;
  background: transparent;
  color: rgb(153, 153, 153);
  padding-left: 6px;
  padding-right: 3;
  .el-tag__content {
    font-size: 12px;
  }
  .el-icon {
    border-radius: 3px;
  }
}
.icon {
  width: 40px;
  box-sizing: border-box;
  border: 2px solid transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

// 未选中
::v-deep .el-no-tag-active {
  .el-tag__close {
    color: rgba(153, 153, 153, 0.6);
  }
  .el-tag__close:hover {
    background-color: rgba(0, 0, 0, 0.1);
    color: rgb(182, 182, 182);
  }
}

// 选中
::v-deep .el-tag-active {
  background: var(--el-color-primary);
  color: #fff;

  .el-tag__close {
    color: #fff;
  }
  .el-tag__close:hover {
    background-color: rgba(0, 0, 0, 0.1);
    color: #fff;
  }
}
</style>
