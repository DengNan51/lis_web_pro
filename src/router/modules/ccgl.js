/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-14 10:21:29
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-19 14:47:08
 * @FilePath: \lis_web\src\router\modules\xtsz.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 病案管理
 */
export default [
    {
        path: "/ccgl",
        name: "ccgl",
        sort: 7,
        meta: {
            title: "存储管理",
        },
        component: () => import("@/views/ccgl/index.vue"),
    },
];
