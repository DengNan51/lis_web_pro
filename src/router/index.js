import { createRouter, createWebHistory } from "vue-router";
import { useSso } from "@/stores/sso";
import { removeToken } from "@/utils/auth";

const moduleLoaders = import.meta.glob(["./modules/**/*.js", "!./modules/**/remaining.js"]);
const loadedRouteKeys = new Set();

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
    {
      path: "/zk/echarts",
      name: "zk_echarts",
      sort: 10,
      meta: {
        title: "质控图表"
      },
      component: () => import("@/views/zk/echarts/index.vue")
    }
  ]
});

const gettreeList = (arr) => {
  let lists = [];

  const treefn = (arr) => {
    arr.map((item) => {
      lists.push({
        ...item,
        children: []
      });
      if (item.children && item.children.length > 0) {
        treefn(item.children);
      }
    });
  };

  treefn(arr);
  return lists;
};

const moduleRoutesReady = (async () => {
  const routeModules = [];

  for (const key of Object.keys(moduleLoaders)) {
    const mod = await moduleLoaders[key]();
    if (mod && mod.default) {
      routeModules.push(mod.default);
    }
  }

  gettreeList(routeModules.flat(Infinity)).forEach((route) => {
    if (!route || !route.path || loadedRouteKeys.has(route.path)) {
      return;
    }

    router.addRoute(route);
    loadedRouteKeys.add(route.path);
  });
})();

let currentSsoTicketKey = "";

// 单点登录
const handleSsoLogin = async (queryParams) => {
  if (!queryParams.appId || !queryParams.signature) {
    currentSsoTicketKey = "";
    return false;
  }

  const ticketKey = `${queryParams.appId}_${queryParams.signature}`;
  if (currentSsoTicketKey == ticketKey) {
    return false;
  }

  // 单点登录前先清旧 token，避免接口串用历史登录态。
  currentSsoTicketKey = ticketKey;
  removeToken();

  try {
    const { loginTicket } = await import("@/api/api");
    await loginTicket(
      {
        ...queryParams
      },
      // {
      //   path: queryParams.routerPath,
      //   query: {
      //     ...queryParams,
      //     deptId: queryParams.deptCode
      //   }
      // }
    );
  } catch (error) {
    currentSsoTicketKey = "";
    throw error;
  }

  return true;
};

router.beforeEach(async (to) => {
  // 加载本地路由，正常线上都是动态路由
  // await moduleRoutesReady;

  // 版本更新监测，自动刷新
  fetch("/index.html", {
    method: "GET",
    headers: {
      "Cache-Control": "no-cache",
      Pragma: "no-cache"
    }
  })
    .then((res) => {
      if (res.ok) {
        return res.text();
      }
    })
    .then((text) => {
      const pattern = new RegExp('src="/assets/index.' + "(.*?)" + ".js", "s");
      const matches = (pattern.exec(text) && pattern.exec(text)[0]) || "dev";
      console.log(matches, "版本效验");
      if (localStorage.getItem("viteTagNum") != matches) {
        window.location.reload();
      }
      localStorage.setItem("viteTagNum", matches || "dev");
    });

  if (await handleSsoLogin(to.query)) {
    return true;
  }

  const storeSso = useSso();
  console.log("to-path", to.path);
  if (to.path == "/ybsh") {
    return true;
  }
  if (to.path == "/hisDetails") {
    return true;
  }
  if (!storeSso.ssoData.accessToken && to.path != "/login") {
    return { path: "/login" };
  }

  return true;
});

const getUpDate = () => {
  let intv = null;
  const check = () => {
    // 版本更新监测，自动刷新
    fetch("/index.html", {
      method: "GET",
      headers: {
        "Cache-Control": "no-cache",
        Pragma: "no-cache"
      }
    })
      .then((res) => {
        if (res.ok) {
          return res.text();
        }
      })
      .then((text) => {
        const pattern = new RegExp('src="/assets/index.' + "(.*?)" + ".js", "s");
        const matches = (pattern.exec(text) && pattern.exec(text)[0]) || "dev";
        if (localStorage.getItem("viteTagNum") != matches) {
          intv = clearInterval(intv);
          if (confirm(`系统有新版本${matches}，是否刷新页面获取最新版本？`)) {
            window.location.reload();
          }
        }
        localStorage.setItem("viteTagNum", matches || "dev");
      });
  };
  intv = setInterval(check, 5 * 1000 * 60);
};

export { getUpDate };
export default router;
