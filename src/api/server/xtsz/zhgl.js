/**
 * 租户管理
 */
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

const baseUrl = '/main'

// 获取所有一级机构 /web/sysMedins/firstLevelMedinsPage
export const firstLevelMedinsPage = (data) => {
  return http.request("post", baseUrl + "/web/sysMedins/firstLevelMedinsPage", {
    data: data
  });
};

// 根据父级id获取所有机构 /web/sysMedins/treeByPid
export const treeByPid = (data) => {
  return http.request("get", baseUrl + "/web/sysMedins/treeByPid", {
    params: data
  });
};

// 新增或更新机构 /web/sysMedins/saveOrUpdate
export const saveOrUpdate = (data) => {
  return http.request("post", baseUrl + "/web/sysMedins/saveOrUpdate", {
    data: data
  });
};

// 删除机构 /web/sysMedins/delete
export const deleteMedins = (data) => {
  return http.request("get", baseUrl + "/web/sysMedins/delete", {
    params: data
  });
};

// 更新机构状态 /web/sysMedins/updateStatus
export const updateStatus = (data) => {
  return http.request("post", baseUrl + "/web/sysMedins/updateStatus", {
    data: data
  });
}

// 父级下拉 /main/web/sysMedins/childrenMedinsEnable
export const childrenMedinsEnable = (data) => {
  return http.request("get", baseUrl + "/web/sysMedins/childrenMedinsEnable", {
    params: data
  });
}

