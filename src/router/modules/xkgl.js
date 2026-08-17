/*
 * @Author: Codex
 * @Date: 2026-07-31
 * @LastEditors: Codex
 * @LastEditTime: 2026-07-31
 * @FilePath: \lis_web_pro\src\router\modules\xkgl.js
 * @Description: 血库管理路由
 */
export default [
  {
    path: "/xkgl",
    name: "xkgl",
    sort: 13,
    meta: {
      title: "血库管理"
    },
    component: () => import("@/views/xkgl/index.vue")
  }
];
