import { createRouter, createWebHashHistory, createWebHistory } from 'vue-router'
import { useSso } from '@/stores/sso'
const modules = import.meta.glob(
  ["./modules/**/*.js", "!./modules/**/remaining.js"],
  {
    eager: true
  }
);
/** 原始静态路由 */
const routes = [];

Object.keys(modules).forEach(key => {
  routes.push(modules[key].default);
});

const gettreeList = (arr) => {
  let lists = []
  const treefn = (arr) => {
    arr.map(item => {
      lists.push({
        ...item,
        children: []
      });
      if (item.children && item.children.length > 0) {
        treefn(item.children)
      }
    })
  }
  treefn(arr)
  return lists
}
const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: "/:pathMatch(.*)*",
      name: "not-found",
      meta: {
        title: "404"
      },
      component: () => import("@/views/home/notFound.vue")
    },

    {
      path: "/login",
      name: "login",
      component: () => import("../views/login.vue")
    },
    // ...gettreeList(routes.flat(Infinity)),
    {
      path: "/zk/echarts",
      name: "zk_echarts",
      sort: 10,
      meta: {
        title: "质控图表"
      },
      component: () => import("@/views/zk/echarts/index.vue")
    },
    {
      path: "/yblr",
      name: "yblr",
      sort: 5,
      meta: {
        title: "样本录入"
      },
      component: () => import("@/views/yblr/index.vue")
    }
  ]
});
router.beforeEach((to, form) => {


  //版本更新监测，自动刷新
  fetch('/index.html', {
    method: 'GET',
    headers: {
      'Cache-Control': 'no-cache',
      'Pragma': 'no-cache'
    }
  }).then(res => {
    if (res.ok) {
      return res.text()
    }
  }).then(text => {
    const pattern = new RegExp('src="/assets/index.' + '(.*?)' + '.js', 's'); // 's' 标志允许 . 匹配换行符
    const matches = (pattern.exec(text) && pattern.exec(text)[0]) || 'dev';
    console.log(matches, '版本效验')
    if (localStorage.getItem('viteTagNum') != matches) {
      window.location.reload();
    }
    localStorage.setItem('viteTagNum', matches || 'dev')
  })

  const store_sso = useSso();
  console.log('to-path', to.path)
  if(to.path==='/ybsh'){
    return true
  }
  if(to.path==='/hisDetails'){
    return true
  }
  if (!store_sso.ssoData.accessToken && to.path != '/login') {
    router.push({ path: '/login' })
    return
  }
})
const getUpDate = () => {
  let intv = null
  const check = () => {
    //版本更新监测，自动刷新
    fetch('/index.html', {
      method: 'GET',
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    }).then(res => {
      if (res.ok) {
        return res.text()
      }
    }).then(text => {
      const pattern = new RegExp('src="/assets/index.' + '(.*?)' + '.js', 's'); // 's' 标志允许 . 匹配换行符
      const matches = (pattern.exec(text) && pattern.exec(text)[0]) || 'dev';
      if (localStorage.getItem('viteTagNum') != matches) {
        intv = clearInterval(intv)
        if (confirm(`系统有新版本${matches}，是否刷新页面获取最新版本？`)) {
          window.location.reload();
        } else {

        }

      }
      localStorage.setItem('viteTagNum', matches || 'dev')
    })
  }
  intv = setInterval(check, 5 * 1000 * 60)
}
export { getUpDate }
export default router
