/**
 * 病案管理
 */
export default [
    {
        path: "/jcxx",
        name: "jcxx",
        sort: 5,
        meta: {
            title: "基础信息",
        },
        children: [
            {
                path: "/jcxx/ywzd",
                name: "jcxx_ywzd",
                meta: {
                    title: "业务字典",
                },
                component: () => import("@/views/jcxx/ywzd/index.vue"),
            },

        ],
    },
];
