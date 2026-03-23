// 机构管理
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL="http://192.168.1.100:8080/api/ybsh";



//  查询菜单树
export const getMenuTree = (data) => {
  return http.request("get", '/system/menu/tree', {
    params: data
  });
};

       //  保存用户菜单
       export const getSaveUserMenu = (data) => {
        return http.request("post", "/system/user/saveUserMenu", {
          data: data
        });
      };


//  分页查询用户列表
export const getUserPage = (data) => {
  return http.request("post", "/system/user/list", {
    data: data
  });
};


//  根据ID查询用户
export const getUserPageDetails = (data) => {
   return http.request("get", `/system/user/${data.id}`, {
     params: data
   });
 };


 //  新增用户
export const addUser = (data) => {
   return http.request("post", "/system/user", {
     data: data
   });
 };

   //  修改用户
export const updateUser = (data) => {
   return http.request("put", "/system/user", {
     data: data
   });
 };


     //  删除用户
export const deleteUser = (data) => {
   return http.request("delete", `/system/user/${data.id}`, {
     data: data
   });
 };


 //  批量启用用户
export const getUserBatchEnable = (data) => {
    return http.request("post", "/system/user/batchEnable", {
      data: data
    });
  };

   //  批量停用用户
export const getUserBatchDisable = (data) => {
    return http.request("post", "/system/user/batchDisable", {
      data: data
    });
  };

     //  重置密码
export const getResetPassword = (data) => {
    return http.request("post", "/system/user/resetPassword", {
      data: data
    });
  };


       //  根据角色id查询用户信息
export const getListByRoleId = (data) => {
    return http.request("post", "/system/user/listByRoleId", {
      data: data
    });
  };


  //  根据用户id查询菜单
export const getMenuIdListByUserId = (data) => {
  return http.request("get", `/system/user/menuIdListByUserId/${data.id}`, {
    params: data
  });
};


      //  上传文件并获取文件名称
      export const getUploadAndGetName = (data) => {
        return http.request("post", "/system/minio/uploadAndGetName", {
          data: data
        },
        {
          headers: {
              "Content-Type": "multipart/form-data",
          },
      }
        );
      };