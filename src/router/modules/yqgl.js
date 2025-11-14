/**
 * 病案管理
 */
export default [
  {
    path: "/yqgl",
    name: "yqgl",
    sort: 4,
    meta: {
      title: "引擎管理",
    },
    children: [
      {
        path: "/yqgl/csrw",
        name: "yqgl_csrw",
        meta: {
          title: "测试任务",
        },
        component: () => import("@/views/yqgl/csrw/index.vue"),
      },
      {
        path: "/yqgl/ssrwjl",
        name: "yqgl_ssrwjl",
        meta: {
          title: "实时任务详情",
        },
        component: () => import("@/views/yqgl/ssrwjl/index.vue"),
      },
    ],
  },
];
