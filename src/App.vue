<!--
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-16 15:22:01
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-17 10:46:53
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
if (params.appId) {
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
const hiddenHeader = ref(false);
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
  // http://ip:端口/ybcj?appId=zyxx-jcpt&visitId=2024002001&orgId=H10086&jobNumber=999&nonceStr=6365401449bc4a56b5b1b741f4ffc8bd&timestamp=1762226784153&signature=91eb91aa4dcca15a568deb697ec72e3f68f3953b53f0903bcd7b975d31d601e7&deptId

  const url = new URL(window.location.href);
  console.log("url", url,url.href);
  console.log('window.location.href.split("?")[1]',window.location.href.split("?")[1])
  console.log("urlParams", urlParams);
  console.log("params", params);

  // 单点登录（appId + signature）
  if (params.appId && params.signature) {
    console.log('进来了')
    hiddenHeader.value = params.showHeader === "0" || params.showHeader === 0;
    // 单点登录，并跳转到对应路由带上对应参数进行处理
    loginTicket(
      {
        ...params // 传递 url 上的所有参数
      },
      {
        path: params.routerPath,
        query: {
          deptId: params.deptCode
        }
      }
    );
    return;
  }else{
    // url.href 是 字符串 http://10.0.15.11:100/?deptId=081008&orgId=H65402100069&appId=area-lis&timestamp=1773714896513&inpIdList=IH2025072200007%2CIH2025072200012%2CIH2025072200011%2CIH2026022400002%2CIH2025072200006%2CIH2025082600001&jobNumber=189&signature=1094c3176984beebd9fb8fb1dd5bd068616ad7de4282dded464934e326a68cdb
    // 需要跳转到登录页面
    // 获取url.href上的参数 并转换为对象
    const hrefParams = new URLSearchParams(url.href);
    const hrefParamsObj = Object.fromEntries(hrefParams);
    console.log("hrefParams", hrefParams);
    console.log("hrefParamsObj", hrefParamsObj);
    hiddenHeader.value = hrefParamsObj.showHeader === "0" || hrefParamsObj.showHeader === "0";
    // 单点登录，并跳转到对应路由带上对应参数进行处理
    loginTicket(
      {
        ...hrefParamsObj // 传递 url 上的所有参数
      },
      {
        path: hrefParamsObj.routerPath,
        query: {
          deptId: hrefParamsObj.deptCode
        }
      }
    );
    return;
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
      <header-comp v-if="isLogin ? !hiddenHeader : false"></header-comp>
      <!-- <ShowTag v-if="(route?.path=='/ybsh' || route?.path=='/hisDetails')?false:isLogin" /> -->
      <div style="flex: 1; display: flex; overflow: hidden">
        <router-view class="flex-1 overflow-hidden bg-white rounded" :key="store_sso.appKey"></router-view>
      </div>
    </div>
  </el-config-provider>
  <printComp ref="childRef"></printComp>
</template>

<style scoped></style>
