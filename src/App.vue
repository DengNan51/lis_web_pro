<!--
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-16 15:22:01
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-04-03 00:00:00
 * @FilePath: \hisDom\src\App.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<script setup>
import printComp from "@/components/printComp/print.vue";
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { useRoute } from "vue-router";
import { ElConfigProvider } from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import headerComp from "@/views/sso/header.vue";
import { useSso } from "@/stores/sso";

const locale = ref(zhCn);
const storeSso = useSso();
const route = useRoute();
const childRef = shallowRef(null);

// 初始化应用时预加载字体资源，减少首屏字体请求等待
const preloadFontResources = () => {
  const fontList = [
    { href: '/font/SourceHanSansSC-Medium.otf', type: 'font/otf' },
    { href: '/font/SourceHanSansCN-Medium.ttf', type: 'font/ttf' }
  ];

  fontList.forEach((item) => {
    if (document.querySelector(`link[rel="preload"][href="${item.href}"]`)) return;
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'font';
    link.href = item.href;
    link.type = item.type;
    link.crossOrigin = 'anonymous';
    document.head.appendChild(link);
  });
};

// id打印的模板,data模板渲染需要的参数
const printfn = ({ page, data, type, css, cssUrl = [] }) => {
  childRef.value.print({
    id: page,
    data,
    type: type || "",
    css,
    cssUrl: [...["/assets/ui.css", "/assets/print.css"], ...cssUrl]
  });
};

$ob.on("web_print", printfn);

onMounted(() => {
  preloadFontResources();
});

onBeforeUnmount(() => {
  $ob.remove("web_print");
});

const showHeader = computed(() => {
  if (route.query.showHeader == 0) {
    return false;
  }
  if (storeSso.ssoData.accessToken) {
    return true;
  }
  return false;
});
</script>

<template>
  <el-config-provider :locale="locale">
    <div style="display: flex; flex-direction: column; flex: 1; overflow: hidden" class="bg-[#F2F4F9]">
      <header-comp v-if="showHeader"></header-comp>
      <div style="flex: 1; display: flex; overflow: hidden">
        <router-view class="flex-1 overflow-hidden bg-white rounded" :key="storeSso.appKey"></router-view>
      </div>
    </div>
  </el-config-provider>
  <printComp ref="childRef"></printComp>
</template>

<style scoped></style>
