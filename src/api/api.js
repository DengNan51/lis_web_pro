/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-17 11:23:13
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-02-25 17:12:52
 * @FilePath: \hisDom\src\api\api.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { http } from "./index";
//import { ElLoading } from "element-plus"
import { setToken, setRouter, removeToken } from "@/utils/auth";
import router from "@/router";
import useLoading from "@/hooks/useLoading";
import { getToken } from "@/utils/auth.js";
const loading = useLoading({
  text: "Loading",
  background: "rgba(0, 0, 0, 0.7)"
});

export const loadingFn = (httprequist) => {
  //let loading = null; // 存储加载ElLoading状态
  let timeoutId = null; // 存储定时器状态
  return new Promise((resolve, reject) => {
    let isOpen = false;
    // 设置定时器
    timeoutId = setTimeout(() => {
      isOpen = true;
      loading.open();
    }, 300);

    // 执行请求
    httprequist
      .then((data) => {
        // 如果在规定时间内执行完毕，清除定时器
        clearTimeout(timeoutId);
        // 如果loading打开，则关闭
        if (isOpen) {
          loading.close();
        }
        resolve(data); //抛出响应
      })
      .catch((err) => {
        // 如果请求失败，清除定时器
        clearTimeout(timeoutId);
        // 如果loading打开，则关闭
        if (isOpen) {
          loading.close();
        }
        reject(err); //抛出错误
      });
  });
};

//获取机构
export const basic_baseOrg_getOptionByJobNo = (data) => {
  return http.request("get", "/auth/allOrg", { params: data });
};
// 登录
export const login = (data) => {
  return loadingFn(
    http.request("post", "/auth/login", {
      data: data
      // baseURL: 'http://10.0.1.183:8180/'
    })
  ).then(async (data) => {
    setToken(data.data);
    //创建动态路由
    setRouter().then(() => {
      router.push({ path: "/" });
    });

    return data;
  });
};
// 单点登录使用的接口
export const loginTicket = (data, routerPush = {}) => {
  // console.log('单点登录---',data,routerPush);
  return loadingFn(
    http.request("get", "/auth/ticket/token", {
      params: data
      // baseURL: 'http://10.0.1.183:8180/'
    })
  ).then(async (res) => {
    await setToken(res.data);
    //创建动态路由
    await setRouter().then(async () => {
      // 若是his跳转过来，查看事前详情，则特殊处理
      if (Object.keys(routerPush).length !== 0) {
        // 传入数据格式
        // const routerPush = {
        //   path: "/shgl/sqtx",
        //   query: {
        //     visitId: params.mdtrtId,
        //     jobId: params.taskId,
        //     source: "hisly" // 添加来源标识，用于区分是否使用测试接口
        //   }
        // };
        await router.push(routerPush);
        return;
      }
      // 若只是单点登录，则直接访问默认页面
      router.push({ path: "/" });
    });
  });
};
//退出登录
export const loginOut = (data) => {
  return new Promise((res, rej) => {
    res(data);
  });
  // loadingFn(http.request("post", "/auth/logout", { data: data })).then((data)=>{
  //     return data;
  //   });
};
//跟新token
export const refreshToken = (data) => {
  const tokenData = data || getToken();
  return http
    .request(
      "post",
      "/auth/refresh",
      { data: { accessToken: tokenData.accessToken } },
      {
        headers: {
          // Hospital: hospitalCode
        }
      }
    )
    .then((res) => {
      setToken(res.data, true);
      console.log("token刷新成功");
      return res;
    })
    .catch((error) => {
      console.error("token刷新失败", error);
      removeToken();
      router.push({ path: "/login" });
      throw error;
    })
    .finally(() => {
      loading.close();
    });
};
//获取登录二维码
export const getQrCode = (data) => {
  const hospitalCode = data.hospitalCode;
  // delete data.hospitalCode;
  return http.request(
    "post",
    `/basic/user/qrCode`,
    { data },
    {
      headers: {
        Hospital: hospitalCode
      }
    }
  );
};
export const getQrType = (data) => {
  const hospitalCode = data.hospitalCode;
  // delete data.hospitalCode;
  return http
    .request(
      "post",
      `/basic/user/qrCodeStatus`,
      {
        data
      },
      {
        headers: {
          Hospital: hospitalCode
        }
      }
    )
    .then((data) => {
      if (data.code == 200 && data.data) {
        setToken(data.data);
        //创建动态路由
        setRouter().then(() => {
          router.push({ path: "/" });
        });
      }

      return data;
    });
};

export const documents_page = (data) => {
  return http.request("get", "/interact-documents/page", { params: data });
};

// 修改密码 /baseUser/updatePassword
export const updatePassword = (data) => {
  return http.request("post", "/basic/baseUser/updatePassword", { data: data });
};
// 修改密码 /baseUser/updatePassword
export const getDicts = (data) => {
  return http.request("post", "/system/dict/dictListByType", { data: data });
};
