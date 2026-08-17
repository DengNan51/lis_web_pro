import { createRouter, createWebHistory } from "vue-router";
import { useSso } from "@/stores/sso";
import { removeToken } from "@/utils/auth";
import { loginTicket } from "@/api/api.js";
import { ElMessageBox } from "element-plus";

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
    },
    // todo 仅测试用
    {
      path: "/xkgl",
      name: "xkgl",
      sort: 13,
      meta: {
        title: "血库管理"
      },
      component: () => import("@/views/xkgl/index.vue")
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

// 只负责拉取当前构建版本号，调用方自己决定是否刷新页面。
// 这里必须读取服务器上的 /index.html，不能直接读当前 document，否则拿到的还是旧页面版本。
const checkVersion = async () => {
  try {
    const res = await fetch("/index.html", {
      method: "GET",
      headers: {
        "Cache-Control": "no-cache",
        Pragma: "no-cache"
      }
    });

    if (!res.ok) {
      return "dev";
    }

    const text = await res.text();
    const html = new DOMParser().parseFromString(text, "text/html");
    const versionNode = html.querySelector('meta[name="app-build-version"]');

    return (versionNode && versionNode.getAttribute("content")) || "dev";
  } catch {
    return "dev";
  }
};

// 使用时间戳参数强制浏览器完整刷新页面资源
const reloadWithTimestamp = () => {
  const url = new URL(window.location.href);
  url.searchParams.set("_ts", Date.now());
  window.location.replace(url.toString());
};

// 单点登录
const handleSsoLogin = async (to) => {
  const queryParams = to.query || {};

  if (!queryParams.appId || !queryParams.signature) {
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
    await loginTicket(queryParams);
  } catch (error) {
    currentSsoTicketKey = "";
    throw error;
  }

  return true;
};

router.beforeEach(async (to) => {
  // 加载本地路由，正常线上都是动态路由
  // await moduleRoutesReady;

  checkVersion().then((matches) => {
    const viteTagNum = localStorage.getItem("viteTagNum");
    // 首次进入没有历史版本号，先写入当前版本，避免误进刷新逻辑。
    if (viteTagNum && viteTagNum != matches) {
      console.log("----------------刷新系统---------------", matches);
      // 版本变更只保留“确定”按钮，用户确认后立即刷新页面
      // reloadWithTimestamp();
      ElMessageBox.alert(`系统有新版本，点击确定刷新页面获取最新版本。`, "版本更新提示", {
        confirmButtonText: "确定",
        showClose: false,
        closeOnClickModal: false,
        closeOnPressEscape: false
      }).then(() => {
        reloadWithTimestamp();
      });
    }
    localStorage.setItem("viteTagNum", matches);
  });

  if (await handleSsoLogin(to)) {
    return true;
  }

  const storeSso = useSso();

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

// router.afterEach(() => {
//   // 路由完成后再检测版本，确保刷新后仍停留在目标页。
//   checkVersion().then((matches) => {
//     const viteTagNum = localStorage.getItem("viteTagNum");
//     // 首次进入没有历史版本号，先写入当前版本，避免误进刷新逻辑。
//     if (viteTagNum && viteTagNum != matches) {
//       console.log("----------------刷新系统---------------", matches);
//       // 版本变更只保留“确定”按钮，用户确认后立即刷新页面
//       reloadWithTimestamp();
//       // ElMessageBox.alert(`系统有新版本，点击确定刷新页面获取最新版本。`, "版本更新提示", {
//       //   confirmButtonText: "确定",
//       //   showClose: false,
//       //   closeOnClickModal: false,
//       //   closeOnPressEscape: false
//       // }).then(() => {
//       //   reloadWithTimestamp();
//       // });
//     }
//     localStorage.setItem("viteTagNum", matches);
//   });
// });

export default router;
