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
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from "vue";
import { useRoute } from "vue-router";
import { ElConfigProvider } from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import headerComp from "@/views/sso/header.vue";
import { useSso } from "@/stores/sso";
import { getFontsData } from "@/components/PdfViewer/utils";

const locale = ref(zhCn);
const storeSso = useSso();
const route = useRoute();
const childRef = shallowRef(null);
let fontPreloadIdleId = null;
let fontPreloadTimerId = null;

const preloadPdfFont = () => {
  fontPreloadIdleId = null;
  fontPreloadTimerId = null;

  getFontsData().catch((error) => {
    console.warn("PDF打印字体预加载失败:", error);
  });
};

const schedulePdfFontPreload = () => {
  if (typeof window === "undefined") return;

  if (typeof window.requestIdleCallback === "function") {
    fontPreloadIdleId = window.requestIdleCallback(preloadPdfFont, { timeout: 3000 });
    return;
  }

  fontPreloadTimerId = window.setTimeout(preloadPdfFont, 1500);
};

const cancelPdfFontPreload = () => {
  if (typeof window === "undefined") return;

  if (fontPreloadIdleId !== null && typeof window.cancelIdleCallback === "function") {
    window.cancelIdleCallback(fontPreloadIdleId);
    fontPreloadIdleId = null;
  }

  if (fontPreloadTimerId !== null) {
    window.clearTimeout(fontPreloadTimerId);
    fontPreloadTimerId = null;
  }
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
  schedulePdfFontPreload();
});

onBeforeUnmount(() => {
  cancelPdfFontPreload();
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
