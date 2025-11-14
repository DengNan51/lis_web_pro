import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL = "http://10.0.1.183:8180/";

// 用户列表
export const webSysUserPage = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/web/sysUser/page", {
      data,
      // baseURL
    })
  );
};
// 用户新增或编辑
export const webSysUserSaveOrUpdate = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/web/sysUser/saveOrUpdate", {
      data,
      // baseURL
    })
  );
};
// 查询单条数据
export const webSysUserFindById = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/web/sysUser/findById", {
      params: data,
      // baseURL
    })
  );
};
// 删除
export const webSysUserDelete = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/web/sysUser/delete", {
      data,
      // baseURL
    })
  );
};


// 修改密码
export const webSysUserUpdatePassword = (data = {}) => {
  return loadingFn(
    http.request("post", "/main/web/sysUser/updatePassword", {
      data,
      // baseURL:'http://10.0.1.183:8180/'
    })
  );
};
// 重置密码
export const webSysUserResetPassword = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/web/sysUser/resetPassword", {
      params: data,
      // baseURL:'http://10.0.1.183:8180/'
    })
  );
};

// 同步人员信息
export const webSysUserSync = (data = {}) => {
  return loadingFn(
    http.request("get", "/main/web/sysUser/sync", {
      params: data,
    })
  );
};