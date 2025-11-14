/**
 * 科室管理
 */
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

const baseUrl = '/main'

// 获取科室树列表 /web/sysDept/treeList
export const deptTreeList = (data) => {
  return http.request("post", baseUrl + "/web/sysDept/treeList", {
    data: data
  });
}

// 新增或编辑科室 /web/sysDept/saveOrUpdate
export const saveOrUpdate = (data) => {
  return http.request("post", baseUrl + "/web/sysDept/saveOrUpdate", {
    data: data
  });
}

// 删除科室 /web/sysDept/delete
export const deleteDept = (data) => {
  return http.request("get", baseUrl + "/web/sysDept/delete", {
    params: data
  });
}

// 更改状态 /web/sysDept/updateStatus
export const updateStatus = (data) => {
  return http.request("post", baseUrl + "/web/sysDept/updateStatus", {
    data: data
  });
}


// 同步科室信息
export const webSysDeptSync = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/web/sysDept/sync", {
      params: data,
    })
  );
};