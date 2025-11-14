/**
 * 病案管理
 */
export default [
    {
        path: "/gzgl",
        name: "gzgl",
        sort: 3,
        meta: {
            title: "规则管理",
        },
        children: [
            {
                path: "/gzgl/gzgl",
                name: "gzgl_gzgl",
                meta: {
                    title: "规则管理",
                },
                component: () => import("@/views/gzgl/gzgl-v2/index.vue"),
            },
            {
                path: "/gzgl/gzfb",
                name: "gzgl_gzfb",
                meta: {
                    title: "规则发布",
                },
                component: () => import("@/views/gzgl/gzfb/index.vue"),
            },
            {
                path: "/gzgl/mbgl",
                name: "gzgl_mbgl",
                meta: {
                    title: "母版管理",
                },
                component: () => import("@/views/gzgl/mbgl/index.vue"),
            },
        ],
    },
];
