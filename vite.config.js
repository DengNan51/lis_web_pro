/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-06-13 17:26:21
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-06-23 11:02:38
 * @FilePath: \miis_web\vite.config.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import vueJsx from "@vitejs/plugin-vue-jsx";
import VueDevTools from "vite-plugin-vue-devtools";
//import legacy from '@vitejs/plugin-legacy';
//配置路径别名
import path from "path";
const pathSrc = path.resolve(__dirname, "src");
// 构建时写入 index.html 的版本标记，保证每次打包都能变化。
const buildVersion = Date.now().toString();

// https://vitejs.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      "@": pathSrc
    }
  },
  plugins: [
    // legacy({
    //   targets: ['defaults', 'not IE 11'], // 指定兼容的浏览器版本
    //   // 生成的文件是否包含入口脚本为 Modern 模式的条件注释
    //   modernEntry: true,
    //   // 生成的文件是否包含入口脚本为 Legacy 模式的条件注释
    //   legacyEntry: true,
    // }),
    // 配置 Vue DevTools，并指定 open in editor 使用的编辑器
    // VueDevTools({
    //   launchEditor: "webstorm"
    // }),
    vue(),
    vueJsx(),
    {
      name: "app-build-version",
      transformIndexHtml: () => ({
        tags: [
          {
            tag: "meta",
            attrs: {
              name: "app-build-version",
              content: buildVersion
            },
            injectTo: "head"
          }
        ]
      })
    }
  ],
  css: {
    preprocessorOptions: {
      scss: {
        additionalData: `@use "@/style/variable.scss";` // 假设你有一个global.scss文件作为全局样式
      }
    }
  },
  server: {
    host: "0.0.0.0", //指定服务器应该监听哪个 IP 地址
    port: 8091, //指定服务器端口号
    headers: {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Headers": "Origin, X-Requested-With, Content-Type, Accept"
    }
  },
  build: {
    sourcemap: false,
    // 消除打包大小超过500kb警告
    chunkSizeWarningLimit: 4000,
    rollupOptions: {
      output: {
        entryFileNames: `assets/[name].[hash].js`,
        chunkFileNames: `assets/[name].[hash].js`
      }
    }
  }
});
