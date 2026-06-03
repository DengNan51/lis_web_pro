/*
 * @Author: yingjb bnaohaore@163.com
 * @Date: 2024-05-17 11:22:59
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-03-06 17:58:01
 * @FilePath: \hisDom\src\api\index.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { getToken, formatToken, removeToken, shouldRefreshToken, isTokenExpiredMax } from "@/utils/auth";
import axios from "axios";
import host from "@/api/host";
import { ElMessage } from "element-plus";
import { refreshToken } from "@/api/api";
import router from "@/router";
import { downloadFile } from "@/utils/downloadFile";
// create an axios instance
class Httpserver {
  constructor() {
    Httpserver.initfn();
  }
  /** token过期后，暂存待执行的请求 */
  static requests = [];
  //避免重复执行刷新token操作
  static isRefreshing = false;
  //避免重复提示token过期
  static hasShownExpiredMessage = false;
  /** 重连原始请求 */
  static retryOriginalRequest(config) {
    return new Promise((resolve) => {
      Httpserver.requests.push((token) => {
        config.headers["Authorization"] = formatToken(token);

        resolve(config);
      });
    });
  }
  static service = axios.create({
    // 请求超时时间
    timeout: 1000 * 60, // 1秒 * 60
    baseURL: host,
    headers: {
      Accept: "application/json, text/plain, */*",
      "Content-Type": "application/json",
      "X-Requested-With": "XMLHttpRequest",
      "Cache-Control": "no-cache"
    }
  });
  static initfn = () => {
    Httpserver.service.interceptors.request.use(
      async (config) => {
        /** 请求白名单，放置一些不需要`token`的接口（通过设置请求白名单，防止`token`过期后再请求造成的死循环问题） */
        const whiteList = ["/login", "/allOrg", "/getQrCode", "/queryLoginStatus", "/caLogin", "/main/biz/hisService/warnClinicAudit", "/main/biz/hisService/warnInhosAudit", "/main/biz/hisService/warnOuthosAudit", "/main/biz/hisService/uploadHisResult", "/main/audit/before/getAuditDetailByMdtrtIdAndTaskId"];

        const isWhiteList = whiteList.some((url) => config.url.endsWith(url));

        if (isWhiteList) {
          return config;
        }

        // 检查token是否超过最大有效期（7天）- 放在刷新请求检查之前
        if (isTokenExpiredMax()) {
          if (!Httpserver.hasShownExpiredMessage) {
            Httpserver.hasShownExpiredMessage = true;
            ElMessage.error("登录已过期，请重新登录");
            removeToken();
            router.push({ path: "/login" });
          }
          return Promise.reject(new Error("Token expired"));
        }

        // /auth/refresh 请求特殊处理：不加入等待队列，但需要添加token
        const isRefreshRequest = config.url.endsWith("/auth/refresh");
        if (isRefreshRequest) {
          const tokenData = getToken();
          if (tokenData) {
            config.headers["Authorization"] = formatToken(tokenData.accessToken);
          }
          return config;
        }

        // 检查token是否需要刷新
        if (shouldRefreshToken() && !Httpserver.isRefreshing) {
          Httpserver.isRefreshing = true;

          try {
            const tokenData = getToken();
            await refreshToken({ accessToken: tokenData.accessToken });
            Httpserver.isRefreshing = false;

            // 执行队列中的请求
            Httpserver.requests.forEach((cb) => {
              const newTokenData = getToken();
              cb(newTokenData.accessToken);
            });
            Httpserver.requests = [];
          } catch (error) {
            Httpserver.isRefreshing = false;
            Httpserver.requests = [];
            removeToken();
            router.push({ path: "/login" });
            return Promise.reject(error);
          }
        }

        // 如果正在刷新token，将请求加入队列
        if (Httpserver.isRefreshing) {
          return Httpserver.retryOriginalRequest(config);
        }

        const tokenData = getToken();
        if (tokenData) {
          config.headers["Authorization"] = formatToken(tokenData.accessToken);
          return config;
        } else {
          removeToken();
          router.push({ path: "/login" });
          return Promise.reject(new Error("No token"));
        }
      },
      (error) => {
        return Promise.reject(error);
      }
    );
    Httpserver.service.interceptors.response.use(
      (response) => {
        let res = response.data;
        try {
          let result = res;
          if (result.code && result.code != 200) {
            // // 设备已被绑定的错误码，单独处理，提示弹窗强制绑定
            // if (result.code == 3001) {
            //     return res
            // }

            ElMessage({
              message: result.message || result.msg || result.error || "Error",
              type: "error",
              duration: 2 * 1000
            });

            if (result.code == 401 || result.code == 4005 || result.code == 4026) {
              const errorMessage = "登录已失效，请重新登录";
              ElMessage.error(errorMessage);
              // 清空本地缓存
              removeToken();
              router.push("/login");
            }

            return Promise.reject(res);
          } else {
            //console.log('response , 文件的地方',response);
            // 如果是下载文件，直接处理下载文件（除非设置了skipAutoDownload）
            if (response.config.responseType === "blob" && !response.config.skipAutoDownload) {
              downloadFile(response.data, response.config.fileName, response.config.fileExt);
            }
            return res;
          }
        } catch {
          return res;
        }
      },
      (error) => {
        // http状态码
        //400  前端参数错误
        //401 .身份验证失败
        //403 无权限
        //404 未找到
        //500 服务器错误
        //获取http状态码
        const httpCode = error.response?.status;
        console.log("httpCode----------", httpCode, error?.response?.data?.message);
        if (httpCode === 401) {
          ElMessage.error(error?.response?.data?.message || "登录已失效，请重新登录");
          // 清空本地缓存
          removeToken();
          setTimeout(() => {
            router.push("/login");
          }, 70);
        } else if (httpCode === 400) {
          // 前端参数错误
          // ElMessage.error(error?.response?.data?.message || "参数错误");
          ElMessage({
            type: "error",
            dangerouslyUseHTMLString: true,
            // message: error?.response?.data?.message || "参数错误"
            message: error?.response?.data?.message || "参数错误"
          });
        } else if (httpCode === 403) {
          ElMessage.error(error?.response?.data?.message || "无权限");
        } else if (httpCode === 404) {
          ElMessage.error(error?.response?.data?.message || "未找到");
        } else if (httpCode === 500) {
          // ElMessage.error(error?.response?.data?.message || "服务器错误");
          ElMessage({
            type: "error",
            dangerouslyUseHTMLString: true,
            message: error?.response?.data?.message || "服务器错误"
          });
        }
        const $error = error;
        return Promise.reject($error);
        // $error.isCancelRequest = axios.isCancel($error);
        // console.log('2----------', $error.isCancelRequest);
        // if (error.response?.code == '401' || error.response?.code == '4005' || error.response?.code == '4026') {
        //     // 身份验证失败
        //     const errorMessage = (error.response?.data)?.message || (error.response?.data)?.msg || "登录已失效，请重新登录";
        //     ElMessage.error(errorMessage);
        //     // 清空本地缓存
        //     removeToken();
        //     router.push("/login");
        // } else {
        //     ElMessage.error(
        //         error.message ||
        //         error.response.data ||
        //         "请求接口失败"
        //     );
        // }
        // // 所有的响应异常 区分来源为取消请求/非取消请求
        // return Promise.reject($error);
      }
    );
  };

  request(method, url, param, axiosConfig) {
    //isArrToString 为true
    //处理当为get请求时候，属性中值为数组，前端处理将值用，隔开
    if (param?.isArrToString && method?.toLowerCase() === "get" && param?.params && typeof param.params === "object") {
      param.params = Object.entries(param.params).reduce((acc, [key, value]) => {
        acc[key] = Array.isArray(value) ? value.join(",") : value;
        return acc;
      }, {});
    }
    let apiUrl = "/lis" + url;
    const config = {
      method,
      url: apiUrl,
      ...param,
      ...axiosConfig
    };
    // 单独处理自定义请求/响应回调
    return new Promise((resolve, reject) => {
      Httpserver.service
        .request(config)
        .then((response) => {
          resolve(response);
        })
        .catch((error) => {
          reject(error);
        });
    });
  }
}

export const http = new Httpserver();
