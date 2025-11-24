/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-16 15:22:01
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-11 10:55:12
 * @FilePath: \hisDom\src\main.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
//全局事件
import observer from '@/utils/observer.js'
window.$ob = observer;
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import App from './App.vue'
import router, { getUpDate } from './router'
import './style/index.scss';
// import 'lib-flexible/flexible';
// 引入插件
import './utils/medical-assistant.js'

import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import { thort, selectLoadmore, permission,trimAll,draggableFree } from '@/directives'

const app = createApp(App)

// // 全局配置插件
app.config.globalProperties.$medicalAssistant = null
//自定义指令
app.directive("thort", thort);
app.directive("selectLoadmore", selectLoadmore);
app.directive("permission", permission);
app.directive("trimAll", trimAll);
app.directive("draggable-free", draggableFree);
import sutable from "@/components/suTable/index.js";
import searchSelectval from "@/components/searchSelectVal/index.vue"
import print from "@/components/print/index.vue"
import BasicTable from "@/components/basicTable/basicTable.vue";
import ZYButton from "@/components/ZYButton/index.vue";
const script = document.createElement('script')

// 设置script的type和src属性
// script.type = 'text/javascript'
// script.src = import.meta.env.VITE_DCE_NET_HOST + '/MyWriter/MoreHandleDCWriterServicePage?wasmres=dcwriter5.js'
// // 将script元素添加到head中
// document.getElementsByTagName('html')[0].appendChild(script)
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
} //导入所有图标并进行全局注册
//本地字典
import LOCAL_DICTS from "./stores/localDicts";
app.config.globalProperties.$LOCAL_DICTS = LOCAL_DICTS;

app.component("print", print);
app.component('searchSelectval', searchSelectval);
app.component('BasicTable', BasicTable);
app.component('ZYButton', ZYButton);


app.use(createPinia())
app.use(router)
app.use(ElementPlus, { zIndex: 3000 })
app.use(sutable)
app.mount('#hisDom')
//每五分钟检测一次版本更新
getUpDate()