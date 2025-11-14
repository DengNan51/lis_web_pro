/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-05-26 11:43:08
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-07-21 17:08:49
 * @FilePath: \miis_web\src\router\modules\zsgl.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 病案管理
 */
export default [
    {
        path: "/zsgl",
        name: "zsgl",
        sort: 6,
        meta: {
            title: "知识管理",
        },
        children: [
            {
                path: "/zsgl/pdys",
                name: "zsgl_pdys",
                meta: {
                    title: "判断元素",
                },
                component: () => import("@/views/zsgl/pdys/index.vue"),
            },
        ],
    },
];
