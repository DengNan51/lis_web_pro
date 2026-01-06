/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-29 17:37:03
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-05 16:31:14
 * @FilePath: \lis_web\src\api\server\zk\Zkjcsjwh.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { http } from "@/api/index";

//失控处理---失控处理树形结构
export const skcl_getTreeList = (data) => {
  return http.request("get", "/qc/outOfControl/tree", {
    params: data
  });
};

//失控处理---查询失控处理
export const skcl_getTableList = (data) => {
  return http.request("post", "/qc/outOfControl/query", {
    data: data
  });
};
//失控处理---失控处理
export const skcl_skcl = (data) => {
  return http.request("post", "/qc/outOfControl/handle", {
    data: data
  });
};

//失控处理---取消失控处理
export const skcl_skclCancel = (data) => {
  return http.request("post", `/qc/outOfControl/cancelHandle/${data.id}`, {
    data: data
  });
};
//失控处理---失控审核
export const skcl_skclSh = (data) => {
  return http.request("post", `/qc/outOfControl/audit`, {
    data: data
  });
};
//失控处理---取消失控审核
export const skcl_skclCancelSh = (data) => {
  return http.request("post", `/qc/outOfControl/cancelAudit/${data.id}`, {
    data: data
  });
};

//失控处理字典
//失控处理字典---查询失控处理字典
export const skcl_getDictList = (data) => {
  return http.request("post", "/qc/outOfDict/page", {
    data: data
  });
};
//失控处理字典---根据类型查询失控处理字典列表
export const skcl_getDictListByType = (data) => {
  return http.request("get", "/qc/outOfDict/listByType", {
    params: data
  });
};
//失控处理字典---根据ID查询失控处理字典
export const skcl_getDictById = (data) => {
  return http.request("get", `/qc/outOfDict/${data.id}`, {
    params: data
  });
};
//失控处理字典---保存或更新失控处理字典
export const skcl_saveOrUpdateDict = (data) => {
  return http.request("post", `/qc/outOfDict`, {
    data: data
  });
};
//失控处理字典---删除失控处理字典
export const skcl_deleteDict = (data) => {
  return http.request("delete", `/qc/outOfDict/${data.id}`, {
    params: data
  });
};
