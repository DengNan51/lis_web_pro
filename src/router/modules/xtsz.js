/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-14 10:21:29
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-14 14:14:53
 * @FilePath: \lis_web\src\router\modules\xtsz.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 病案管理
 */
export default [
    {
        path: "/xtsz",
        name: "xtsz",
        sort: 7,
        meta: {
            title: "系统设置",
        },
        children: [
            {
                path: "/xtsz/jsqx",
                name: "xtsz_jsqx",
                meta: {
                    title: "角色管理",
                },
                // component: () => import("@/views/xtsz/jsqx/index.vue"),
                component: () => import("@/views/xtsz/index.vue"),
            },
            {
                path: "/xtsz/yhgl",
                name: "xtsz_yhgl",
                meta: {
                    title: "用户管理",
                },
                component: () => import("@/views/xtsz/yhgl/index.vue"),
            },
            {
                path: "/xtsz/gzrz",
                name: "xtsz_gzrz",
                meta: {
                    title: "规则日志",
                },
                component: () => import("@/views/xtsz/gzrz/index.vue"),
            },
            {
                path: "/xtsz/zhgl",
                name: "xtsz_zhgl",
                meta: {
                    title: "租户管理",
                },
                component: () => import("@/views/xtsz/zhgl/index.vue"),
            },
            {
                path: "/xtsz/cdgl",
                name: "xtsz_cdgl",
                meta: {
                    title: "菜单管理",
                },
                component: () => import("@/views/xtsz/cdgl/index.vue"),
            },
            {
                path: "/xtsz/kszz",
                name: "xtsz_kszz",
                meta: {
                    title: "科室组织",
                },
                component: () => import("@/views/xtsz/kszz/index.vue"),
            },
            {
                path: "/xtsz/scrz",
                name: "xtsz_scrz",
                meta: {
                    title: "上传日志",
                },
                component: () => import("@/views/xtsz/scrz/index.vue"),
            },
        ],
    },
];
