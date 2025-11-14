/**
 * 病案管理
 */
export default [
  {
    path: '/shgl',
    name: 'shgl',
    sort: 2,
    meta: {
      title: '审核管理'
    },
    children: [
      {
        path: '/shgl/sqtx',
        name: 'shgl_sqtx',
        meta: {
          title: '事前提醒'
        },
        component: () => import('@/views/shgl/sqtx/index.vue')
      },
      {
        path: '/shgl/sztx',
        name: 'shgl_sztx',
        meta: {
          title: '事中提醒'
        },
        component: () => import('@/views/shgl/sztx/index.vue')
      },
      {
        path: '/shgl/hdcs',
        name: 'shgl_hdcs',
        meta: {
          title: '灰度测试'
        },
        component: () => import('@/views/shgl/hdcs/index.vue')
      }
    ]
  }
];
