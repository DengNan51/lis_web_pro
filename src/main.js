/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-16 15:22:01
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-12-09 10:43:55
 * @FilePath: \hisDom\src\main.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
//全局事件
import observer from '@/utils/observer.js'
window.$ob = observer;
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus, { messageDefaults } from 'element-plus'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import App from './App.vue'
import router from './router'
import './style/index.scss';
// import 'lib-flexible/flexible';
// 引入插件
import './utils/medical-assistant.js'

import * as ElementPlusIconsVue from '@element-plus/icons-vue';
import { thort, selectLoadmore, permission,trimAll,draggableFree } from '@/directives'

const app = createApp(App)

// 统一开启消息提示关闭按钮
messageDefaults.showClose = true
messageDefaults.duration = 2000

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

app.component("print", print);
app.component('searchSelectVal', searchSelectval);
app.component('BasicTable', BasicTable);
app.component('zy-button', ZYButton);


app.use(createPinia())
app.use(router)
// 全局设置中文，确保命令式弹窗也使用中文文案
app.use(ElementPlus, { zIndex: 3000, locale: zhCn })
app.use(sutable)
app.mount('#hisDom')
