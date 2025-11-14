/**
 * 菜单管理
 */
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

const baseUrl = '/main'

// 获取菜单树列表 /web/sysMenu/treeList
export const menuTreeList = (data) => {
  return http.request("post", baseUrl + "/web/sysMenu/treeList", {
    data: data
  });
}

// 新增或编辑菜单 /web/sysMenu/saveOrUpdate
export const saveMenuOrUpdate = (data) => {
  return http.request("post", baseUrl + "/web/sysMenu/saveOrUpdate", {
    data: data
  });
}

// 删除菜单 /web/sysMenu/delete
export const deleteMenu = (data) => {
  return http.request("get", baseUrl + "/web/sysMenu/delete", {
    params: data
  });
}

// 状态变更 /updateStatus
export const updateStatus = (data) => {
  return http.request("post", baseUrl + "/web/sysMenu/updateStatus", {
    data: data
  });
}