/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-17 11:23:13
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-19 16:06:26
 * @FilePath: \hisDom\src\api\api.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { http } from "./index";
//import { ElLoading } from "element-plus"
import { setToken, setRouter, removeToken } from "@/utils/auth";
import router from "@/router";
import useLoading from "@/hooks/useLoading";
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
  return http.request("get", "/lis/auth/allOrg", { params: data });
};
// 登录
export const login = (data) => {
  return (
    loadingFn(
      http.request("post", "/lis/auth/login", {
        data: data
        // baseURL: 'http://10.0.1.183:8180/'
      })
    )
      .then(async (data) => {
        setToken(data.data);

        //  let loginInUserinfo = await http.request("get", "/lis/auth/info", { params:data })
        //获取当前用户的菜单树
        //  let loginInMenuTree = await http.request("get", "/lis/auth/menus", { params:data })
        // console.log(loginInUserinfo,loginInMenuTree)

        //创建动态路由
        setRouter().then(() => {
          router.push({ path: "/" });
        });

        return data;
      })
      //临时处理 请求失败也让登录进去
      .catch((err) => {
        let data = {
          code: 200,
          message: "登录成功",
          data: {
            access_token: "eyJhbGciOiJIUzI1NiJ9.eyJ1c2VySWQiOjEsIm9yZ0lkIjoxLCJzdWIiOiJhZG1pbiIsImlhdCI6MTc2MzUzOTQ5NywiZXhwIjoxNzYzNjI1ODk3fQ.kKBeIjaFX6FHq_HG08U4y0t6IZDGqzdR_YGDzTDkAqs",
            tokenType: "Bearer",
            userId: 1,
            username: "admin",
            name: "系统管理员",
            orgId: 1,
            orgName: null,
            deptId: 1,
            roles: ["ADMIN"],
            permissions: [],
            menuTreeVOList: [
              {
                id: 1,
                menuCode: "M_SYSTEM",
                menuName: "系统设置",
                parentId: 0,
                menuType: "M",
                path: "/xtsz",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1026,
                menuCode: "YBCJ",
                menuName: "样本采集",
                parentId: 0,
                menuType: "M",
                path: "/ybcj",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1027,
                menuCode: "YBSJ",
                menuName: "样本送检",
                parentId: 0,
                menuType: "M",
                path: "/ybsj",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1028,
                menuCode: "YBQS",
                menuName: "样本签收",
                parentId: 0,
                menuType: "M",
                path: "/ybqs",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1029,
                menuCode: "YBCL",
                menuName: "样本处理",
                parentId: 0,
                menuType: "M",
                path: "/ybcl",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1030,
                menuCode: "BGSZ",
                menuName: "报告示踪",
                parentId: 0,
                menuType: "M",
                path: "/bgsz",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1031,
                menuCode: "CCGL",
                menuName: "存储管理",
                parentId: 0,
                menuType: "M",
                path: "/ccgl",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1032,
                menuCode: "ZLZB",
                menuName: "质量指标",
                parentId: 0,
                menuType: "M",
                path: "/zlzb",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1033,
                menuCode: "TJFX",
                menuName: "统计分析",
                parentId: 0,
                menuType: "M",
                path: "/tjfx",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1034,
                menuCode: "ZK",
                menuName: "质控",
                parentId: 0,
                menuType: "M",
                path: "/zk",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              },
              {
                id: 1035,
                menuCode: "WSW",
                menuName: "微生物",
                parentId: 0,
                menuType: "M",
                path: "/wsw",
                component: null,
                perms: null,
                icon: "system",
                visible: 1,
                sortOrder: 1,
                children: null
              }
            ]
          },
          timestamp: 1763539497737
        };
        setToken(data.data);
        setRouter().then(() => {
          router.push({ path: "/" });
        });

        return data;
      })
  );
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
  // loadingFn(http.request("post", "/basic/user/logout", { data: data })).then((data)=>{
  //     return data;
  //   });
};
//跟新token
export const refreshToken = (data) => {
  const hospitalCode = data.hospitalCode;
  // delete data.hospitalCode;
  return http
    .request(
      "post",
      "/basic/user/refresh",
      { data },
      {
        headers: {
          Hospital: hospitalCode
        }
      }
    )
    .then((data) => {
      setToken(data.data);
      console.log("设置token");
      return data;
    })
    .catch(() => {
      removeToken();
      router.push({ path: "/login" });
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
