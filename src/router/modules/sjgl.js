// 试剂管理入口，菜单展示和排序由后端权限菜单配置。
export default [
  {
    path: "/sjgl",
    name: "sjgl",
    sort: 14,
    meta: {
      title: "试剂管理"
    },
    component: () => import("@/views/sjgl/index.vue")
  }
];
