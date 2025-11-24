/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-14 14:46:10
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-24 13:46:57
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

//采样管维护----------------
//分页查询
const cygwh_getTableList = (data) => {
  return http.request("get", "/pubSample/query/page", {
    params: data
  });
};
//新增
const cygwh_save = (data) => {
  return http.request("get", "/pubSample/save", {
    data: data
  });
};
//删除
const cygwh_del = (data) => {
  return http.request("get", "/pubSample/remove/ids", {
    params: data
  });
};
//修改状态
const cygwh_changeStatus = (data) => {
  return http.request("post", "/pubSample/update/status", {
    data: data
  });
};

//采样组维护----------------
//分页查询
const cyzwh_getTableList = (data) => {
  return http.request("get", "/pubTestGroup/query/page", {
    params: data
  });
};
//新增
const cyzwh_save = (data) => {
  return http.request("get", "/pubTestGroup/save", {
    data: data
  });
};
//删除
const cyzwh_del = (data) => {
  return http.request("get", "/pubTestGroup/remove/ids", {
    params: data
  });
};
//修改状态
const cyzwh_changeStatus = (data) => {
  return http.request("post", "/pubTestGroup/update/status", {
    data: data
  });
};

