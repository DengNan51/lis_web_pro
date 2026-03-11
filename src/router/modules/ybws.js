/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-14 10:21:29
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-06 17:56:48
 * @FilePath: \lis_web\src\router\modules\xtsz.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 样本外送
 */
import ybws from "@/views/ybws/index.vue";
export default [
  {
    path: "/ybws",
    name: "ybws",
    sort: 4,
    meta: {
      title: "样本外送"
    },
    // component: () => import("@/views/ybws/index.vue"),
    component: ybws
  }
];
