/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-06-13 17:26:21
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-06-23 11:02:38
 * @FilePath: \miis_web\vite.config.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueJsx from '@vitejs/plugin-vue-jsx'
import VueDevTools from 'vite-plugin-vue-devtools'
//import legacy from '@vitejs/plugin-legacy';
//配置路径别名
import path from "path";
import fs from "fs";
const pathSrc = path.resolve(__dirname, "src");
const packageJsonPath = path.resolve(__dirname, "package.json");
const isBuild = process.argv.includes("build");

// 构建时写入 index.html 的版本标记，按 1.0.0 -> 1.0.1 -> ... -> 1.1.0 的规则递增。
const buildVersion = (() => {
  const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));
  const version = packageJson.version == "0.0.0" ? "1.0.0" : packageJson.version;
  if (!isBuild) {
    return version;
  }

  const versionList = version.split(".").map((item) => Number(item));
  let major = versionList[0];
  let minor = versionList[1];
  let patch = versionList[2];

  patch += 1;
  if (patch > 100) {
    patch = 0;
    minor += 1;
  }

  packageJson.version = `${major}.${minor}.${patch}`;
  fs.writeFileSync(packageJsonPath, `${JSON.stringify(packageJson, null, 2)}\n`);

  return version;
})();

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
    sourcemap: true,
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
