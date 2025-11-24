// 机构管理
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL="http://192.168.1.100:8080/api/ybsh";

//  分页查询角色列表
export const getRolePage = (data) => {
  return http.request("post", "/system/role/list", {
    data: data
  });
};


//  根据ID查询角色
export const getRolePageDetails = (data) => {
   return http.request("get", `/system/role/${data.id}`, {
     params: data
   });
 };


 //  新增角色
export const addRow = (data) => {
   return http.request("post", "/system/role", {
     data: data
   });
 };

   //  修改角色
export const updateRole = (data) => {
   return http.request("put", "/system/role", {
     data: data
   });
 };


     //  删除角色
export const deleteRole = (data) => {
   return http.request("delete", `/system/role/${data.id}`, {
     data: data
   });
 };


 //  更新角色菜单关联（先删后插）
export const getRoleUpdateMenus = (data) => {
    return http.request("post", "/system/role/updateMenus", {
      data: data
    });
  };

   //  角色绑定用户（批量）
export const getRoleBindUsers = (data) => {
    return http.request("post", "/system/role/bindUsers", {
      data: data
    });
  };

     //  角色解绑用户（批量）
export const getRoleUnbindUsers = (data) => {
    return http.request("post", "/system/role/unbindUsers", {
      data: data
    });
  };


       //  查询角色绑定的用户列表
export const getUsers = (data) => {
    return http.request("post", "/system/role/users", {
      data: data
    });
  };

  
  //  根据角色ID查询菜单
export const getMenuListByRoleId = (data) => {
    return http.request("get", `/system/role/getMenuListByRoleId/${data.id}`, {
      params: data
    });
  };