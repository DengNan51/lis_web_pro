/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-17 11:39:23
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-25 17:41:29
 * @FilePath: \hisDom\src\utils\auth.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */

import { useSso } from "@/stores/sso.js";
export const userKey = "user-info";
import router from "@/router";
import dayjs from "dayjs";
import { ElMessage } from "element-plus";
import { clearRouteStoragePersist } from "@/hooks/useRouteStorage";
/**
 * 通过`multiple-tabs`是否在`cookie`中，判断用户是否已经登录系统，
 * 从而支持多标签页打开已经登录的系统后无需再登录。
 * 浏览器完全关闭后`multiple-tabs`将自动从`cookie`中销毁，
 * 再次打开浏览器需要重新登录系统
 * */
export const multipleTabsKey = "multiple-tabs";

/** 获取`token` */
export function getToken() {
  // 此处与`TokenKey`相同，此写法解决初始化时`Cookies`中不存在`TokenKey`报错
  return localStorage.getItem(userKey) ? JSON.parse(localStorage.getItem(userKey)) : "";
}

/** 检查token是否需要刷新（提前5分钟刷新） */
export function shouldRefreshToken() {
  const tokenData = getToken();
  if (!tokenData || !tokenData.expires) return false;
  
  const now = Date.now();
  const expiresTime = tokenData.expires;
  // 提前5分钟刷新
  const refreshThreshold = 5 * 60 * 1000;
  
  return now >= expiresTime - refreshThreshold;
}

/** 检查token是否超过最大有效期（7天） */
export function isTokenExpiredMax() {
  const tokenData = getToken();
  if (!tokenData || !tokenData.firstLoginTime) return false;
  
  const now = Date.now();
  const maxValidTime = 7 * 24 * 60 * 60 * 1000; // 7天
  
  return now - tokenData.firstLoginTime > maxValidTime;
}

/**
 * @description 设置`token`以及一些必要信息并采用无感刷新`token`方案
 * 无感刷新：
 * 后端返回`accessToken`（访问接口使用的`token`）、`refreshToken`（用于调用刷新`accessToken`的接口时所需的`token`，
 * `refreshToken`的过期时间（比如30天）应大于`accessToken`的过期时间（比如2小时））、`expires`（`accessToken`的过期时间）
 * 将`accessToken`、`expires`、`refreshToken`这三条信息放在key值为authorized-token的cookie里（过期自动销毁）
 * 将`avatar`、`username`、`nickname`、`roles`、`refreshToken`、`expires`这六条信息放在key值为`user-info`的localStorage里（利用`multipleTabsKey`当浏览器完全关闭后自动销毁）
 */
// export function setToken(data: DataInfo<Date>) {
export async function setToken(data, isRefresh = false) {
  let expires = 0; //accessToken`的过期时间（时间戳）
  // refreshToken: 用于调用刷新accessToken的接口时所需的token
  const { access_token } = data;

  // 如果后端直接设置时间戳，将此处代码改为expires = data.expires
  //expires =  new Date(Date.now() + 9999999).getTime();
  //const cookieString = JSON.stringify({ accessToken, expires, refreshToken});
  // Cookies.set(TokenKey, cookieString);
  const sso_store = useSso();
  
  // 计算过期时间（当前时间 + 1天）
  expires = Date.now() + 24 * 60 * 60 * 1000;
  
  // 获取首次登录时间（如果是刷新token，保留原来的首次登录时间）
  let firstLoginTime = Date.now();
  if (isRefresh) {
    const oldTokenData = getToken();
    firstLoginTime = oldTokenData?.firstLoginTime || Date.now();
  }
  //压缩签名图片
  // if (data.user.sign_pic) {
  //   // 把签名图片存入userInfo
  //   const signurl = 'data:image/png;base64,' + data.user.sign_pic

  //   // 创建Image对象
  //   let img_data = new Image()
  //   img_data.src = signurl
  //   img_data.onload = function () {
  //     // 创建Canvas对象
  //     const canvas = document.createElement('canvas')
  //     const ctx = canvas.getContext('2d')
  //     const imgw = 150,
  //       imgh = img_data.naturalHeight / (img_data.naturalWidth / imgw)
  //     canvas.width = imgw
  //     canvas.height = imgh
  //     // 绘制并改变图片大小
  //     ctx.drawImage(img_data, 0, 0, imgw, imgh)
  //     // 返回新的base64编码图片
  //     const newimg = canvas.toDataURL('image/png')
  //     data.user.sign_pic = newimg
  //     localStorage.setItem(
  //       userKey,
  //       JSON.stringify({
  //         hospital_code,
  //         anesth_dept_id,
  //         accessToken,
  //         refreshToken,
  //         expires,
  //         user: data.user,
  //       })
  //     );

  //     sso_store.set_ssoData({
  //       hospital_code,
  //       anesth_dept_id,
  //       accessToken,
  //       refreshToken,
  //       expires,
  //       user: data.user,
  //     });

  //     img_data.onload = null
  //     img_data = null;
  //   }
  // }

  localStorage.setItem(
    userKey,
    JSON.stringify({
      accessToken: access_token,
      expires: expires,
      firstLoginTime: firstLoginTime,
      data: data
    })
  );
  sso_store.set_ssoData({
    accessToken: access_token,
    expires: expires,
    firstLoginTime: firstLoginTime,
    data: data
  });
}
export function setSsoParamsData(data) {
  const { ruleId } = data;
  const sso_store = useSso();

  localStorage.setItem(
    'ssoParamsData',
    JSON.stringify({
      ruleId: ruleId,
      data: data
    })
  );
  sso_store.set_ssoParamsData({
    ruleId: ruleId,
    data: data
  });
}

/** 删除`token`以及key值为`user-info`的localStorage信息 */
export function removeToken() {
  const sso_store = useSso();
  localStorage.removeItem(userKey);
  localStorage.removeItem("ssoParamsData");
  // 退出登录时同步清空登录相关持久化和 Pinia 状态
  clearRouteStoragePersist();
  sso_store.$reset();
}

/** 格式化token（jwt格式） */
export const formatToken = (token) => {
  return "Bearer " + token;
};

const getTreeList = (arr = []) => {
  const result = [];

  const traverse = (nodes) => {
    for (const node of nodes) {
      const { children = [], ...rest } = node;
      result.push({ ...rest, children: [] });
      if (children.length) traverse(children);
    }
  };

  traverse(arr);
  return result;
};

//设置按钮权限 以及自定义属性
const set_authority = (mr, routerList) => {
  let menuRoters = JSON.parse(JSON.stringify(mr));

  const treefn = (arr) => {
    for (let index = arr.length - 1; index >= 0; index--) {
      let items = arr[index];
      const findIndex = routerList.findIndex((item) => {
        return items.path == item.path;
      });
      if (findIndex < 0) {
        arr.splice(index, 1);
      } else {
        if (items.children && items.children.length > 0) {
          treefn(items.children);
        }
      }
    }
  };
  treefn(menuRoters);

  return menuRoters.sort((a, b) => {
    return a.sort - b.sort;
  });
};

/*const traverseTree = (array, callback, childrenKey = 'children') => {
  if (!Array.isArray(array)) return;

  for (let item of array) {
    // 对当前元素执行回调
    if (typeof callback === 'function') {
      callback(item);
    }

    // 如果存在子元素，递归遍历
    if (item[childrenKey] && Array.isArray(item[childrenKey])) {
      traverseTree(item[childrenKey], callback, childrenKey);
    }
  }
}*/

/**
 * 递归处理路由
 * @param serviceArr 服务端数据
 * @param localArr 本地路由平铺后数据
 * @returns {*[]} 匹配后
 */
const recursive = (serviceArr = [], localArr = []) => {
  const result = [];

  // 确保 serviceArr 是数组
  if (!Array.isArray(serviceArr)) {
    console.warn('recursive: serviceArr is not an array', serviceArr);
    return result;
  }

  for (const item of serviceArr) {
    // 跳过未启动菜单
    if (item.status == 0) continue;
    // 跳过隐藏菜单
    if (item.visible == 0) continue;

    const found = localArr.find(l => l.path === item.path);
    if (!found) continue;

    // 按原逻辑在原对象上修改
    Object.assign(item, found, {
      children: item.children,
      meta: {
        ...found.meta,
        title: item.menuName
      }
    });

    // 如果有子项
    if (item.children && item.children.length > 0) {
      // 提取按钮权限
      const buttons = item.children.filter(c => c.menuType === '2');
      item.meta.permissions = buttons.map(b => b.perms);

      // 递归剩下的子菜单
      const subMenus = item.children.filter(c => c.menuType !== '2');
      item.children = recursive(subMenus, localArr);
    }

    // 如果 children 为空则删除
    if (!item.children || item.children.length === 0) {
      delete item.children;
    }

    result.push(item);
  }

  // 排序保持原逻辑
  return result.sort((a, b) => a.sortOrder - b.sortOrder);
};


export const setRouter = async () => {

  // 清除路由 保存路由不进行清楚
    const allRoutes = router.getRoutes();
    for (let i = 0; i < allRoutes.length; i++) {
      console.log(allRoutes[i].path);
      if (allRoutes[i].name && allRoutes[i].path !== "/login"&& allRoutes[i].path !== "/:pathMatch(.*)*") {
        router.removeRoute(allRoutes[i].name); // 移除每个路由
      }
    }


  const ssoStore = useSso();
  return new Promise((res, rej) => {
    // 获取本地路由
    const modules = import.meta.glob(["@/router/modules/**/*.js", "!@/router/modules/**/remaining.js"], {
      eager: true
    });
    const routlist = [];
    Object.keys(modules).forEach((key) => {
      routlist.push(modules[key].default);
    });
    const menuRoters = routlist.flat(Infinity);

    const menuDataList = recursive(ssoStore?.ssoData?.data?.menuTreeVOList, getTreeList(menuRoters));
    ssoStore.set_menuRoters(menuDataList);

    /*    const userInfo = localStorage.getItem('user-info') ? JSON.parse(localStorage.getItem('user-info')) : {}
    //生成最终渲染的路由的一维数组
    const flatServerRouters= getTreeList(serverRouters);
    const routerList = getTreeList(menuRoters).filter((item) => {
      if (haveRouter(item.path)) {
        return true;
      }

      //这里进行权限判断 返回false 不渲染路由和按钮
      return false
    }).map(item => {
      const findObj = flatServerRouters.find(find => find.path == item.path);
      // 添加按钮权限数据
      item.meta.permissions = findObj?.button?.map(item_1 => item_1.perms);
      item.sort = findObj?.orderNum;
      return item
    });
    //生成最终渲染的菜单的树对象
    let menuDataList = set_authority(menuRoters, routerList)
    ssoStore.set_menuRoters(menuDataList);*/

    // 设置默认进入页面

    if (menuDataList[0]) {
      router.addRoute({ path: "/", redirect: menuDataList[0].children && menuDataList[0].children.length > 0 ? menuDataList[0].children[0].path : menuDataList[0].path });
    }
    /*    // 先删除重复的路由
    router.getRoutes().map((item) => {
      if (
        item.name != "not-found" &&
        item.name != "login"
      ) {
        router.removeRoute(item.name);
      }
    });*/

    // 添加路由
    getTreeList(menuDataList).forEach((routeItem) => {
      router.addRoute(routeItem);
    });

    res("ok");
  });
};
export const downloadFile = async (blob, name, ext) => {
  // 返回数据是json对象不是二进制流时return出去，不下载excel文件
  if (blob.type === "application/json") {
    try {
      const text = await blob.text();
      const errorData = JSON.parse(text);
      if (errorData.code == "-1") {
        ElMessage.error(errorData.msg || "导出失败");
        return;
      }
    } catch (e) {
      // 不是JSON格式继续执行
    }
  }
  // 创建一个 URL 对象
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a"); // 设置下载链接和文件名

  link.href = url;
  link.setAttribute("download", `${name}-${dayjs().format("YYYY-MM-DD")}.${ext}`); // 将链接添加到文档中并触发点击

  document.body.appendChild(link);
  link.click(); // 释放内存

  window.URL.revokeObjectURL(url); // 移除链接元素

  document.body.removeChild(link);
};
