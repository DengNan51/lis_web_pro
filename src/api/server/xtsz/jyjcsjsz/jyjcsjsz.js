/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-14 14:46:10
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-24 11:31:18
 * @FilePath: \lis_web\src\api\server\xtsz\jyjcsjsz\cygwh.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 采样管维护 API
 */

import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL="http://192.168.1.100:8080/api/ybsh";

export const getTableList = (data) => {
  return http.request("get", "/web/sysMenu/delete", {
    params: data
  });
};

export const detail = (data) => {
  return http.request("get", "/web/sysMenu/delete", {
    params: data
  });
};
export const save = (data) => {
  return http.request("get", "/web/sysMenu/delete", {
    data: data
  });
};
export const del = (data) => {
  return http.request("get", "/web/sysMenu/delete", {
    params: data
  });
};
export const changeStatus = (data) => {
  return http.request("post", "/web/sysMenu/delete", {
    data: data
  });
};

//采样管维护
const cygwh_getTableList = (data) => {
  return http.request("get", "/web/sysMenu/delete", {
    params: data
  });
};
const cygwh_detail = (data) => {
  return http.request("get", "/web/sysMenu/delete", {
    params: data
  });
};
const cygwh_save = (data) => {
  return http.request("get", "/web/sysMenu/delete", {
    data: data
  });
};
const cygwh_del = (data) => {
  return http.request("get", "/web/sysMenu/delete", {
    params: data
  });
};
const cygwh_changeStatus = (data) => {
  return http.request("post", "/web/sysMenu/delete", {
    data: data
  });
};

//采样组维护
