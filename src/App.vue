<!--
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-16 15:22:01
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-06 17:20:13
 * @FilePath: \hisDom\src\App.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<script setup>
import { loginOut, loginTicket } from "@/api/api";
import { getToken, formatToken, removeToken } from "@/utils/auth";
import host from "@/api/host";
import printComp from "@/components/printComp/print.vue";
import { ref, computed, watch, onMounted, reactive, shallowRef, onBeforeUnmount, onErrorCaptured, onBeforeMount } from "vue";
import { RouterView, useRoute } from "vue-router";
import { ElConfigProvider } from "element-plus";
import zhCn from "element-plus/es/locale/lang/zh-cn";
import headerComp from "@/views/sso/header.vue";
import { useSso } from "@/stores/sso";
import router from "@/router";
import ShowTag from "./views/sso/showTag.vue";
import { login } from "@/api/api";
const urlParams = new URLSearchParams(window.location.href.split("?")[1]);
const params = {};
for (let param of urlParams.entries()) {
  params[param[0]] = param[1];
}
//单点登录 先退出登录状态便于从新登录 以免触发其他接口
if (params.tokenId) {
  removeToken();
}
const state = reactive({
  appKey: 1
});

const locale = ref(zhCn);
const store_sso = useSso();

let isLogin = computed(() => {
  return !!store_sso.ssoData.accessToken;
});
const route = useRoute();
let childRef = shallowRef(null);

//id打印的模板,data模板渲染需要的参数
const printfn = ({ page, data, type, css, cssUrl = [] }) => {
  childRef.value.print({
    id: page,
    data,
    type: type || "",
    css: css,
    cssUrl: [...["/assets/ui.css", "/assets/print.css"], ...cssUrl]
  });
};
$ob.on("web_print", printfn);

onMounted(async () => {
  const url = new URL(window.location.href);
  console.log("url", url);
  const tokenId = url.searchParams.get("tokenId");
  console.log("tokenId", tokenId);
  const isSsoParams = url.searchParams.get("isSsoParams");

  if (tokenId && isSsoParams == "true") {
    let urlEncodedString = atob(tokenId);
    console.log("urlEncodedString", urlEncodedString);
    let decodedString = decodeURIComponent(urlEncodedString);
    console.log("decodedString", decodedString);
    let decoded = JSON.parse(decodedString);
    console.log("decoded", decoded);
    //平台token直接登录
    // if(decoded.tokenId){
    // login({token_id:decoded.tokenId})
    // }
  }
  // 若是his跳转过来，查看事前详情
  if (params.ticket && params.source === "hisly" && params.mdtrtId && params.taskId) {
    // 单点登录，并跳转到对应路由带上对应参数进行处理
    loginTicket(
      { ticket: params.ticket },
      {
        path: "/shgl/sqtx",
        query: {
          visitId: params.mdtrtId,
          jobId: params.taskId,
          source: "hisly" // 添加来源标识，用于区分是否使用测试接口
        }
      }
    );
    return;
  }
  // 单点登录
  if (params.ticket) {
    loginTicket({ ticket: params.ticket });
  }

  // //平台token直接登录
  // if(params.tokenId){
  //  login({token_id:params.tokenId})
  // }
  // if(!isLogin.value && !params.tokenId){
  //   router.push({path:'/login'})
  // }
});
onBeforeUnmount(() => {
  $ob.remove("web_print");
});
</script>
<template>
  <el-config-provider :locale="locale">
    <div style="display: flex; flex-direction: column; flex: 1; overflow: hidden" class="bg-[#F2F4F9]">
      <header-comp v-if="isLogin"></header-comp>
      <!-- <ShowTag v-if="(route?.path=='/ybsh' || route?.path=='/hisDetails')?false:isLogin" /> -->
      <div style="flex: 1; display: flex; overflow: hidden">
        <router-view class="flex-1 overflow-hidden bg-white rounded" :key="store_sso.appKey"></router-view>
      </div>
    </div>
  </el-config-provider>
  <printComp ref="childRef"></printComp>
</template>

<style scoped></style>
