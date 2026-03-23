// 机构管理
 import { http } from "@/api/index";
 import { loadingFn } from "@/api/api.js";
 
 // const baseURL="http://192.168.1.100:8080/api/ybsh";

//  分页查询机构列表
 export const getPrganizationPage = (data) => {
   return http.request("post", "/system/organization/page", {
     data: data
   });
 };


//  根据ID查询机构
 export const getPrganizationPageDetails = (data) => {
    return http.request("get", `/system/organization/${data.id}`, {
      params: data
    });
  };


  //  新增机构
 export const addPrganization = (data) => {
    return http.request("post", "/system/organization", {
      data: data
    });
  };

    //  修改机构
 export const updatePrganization = (data) => {
    return http.request("put", "/system/organization", {
      data: data
    });
  };
 

      //  删除机构
 export const deletePrganization = (data) => {
    return http.request("delete", `/system/organization/${data.id}`, {
      data: data
    });
  };
 

    //  批量启用机构
 export const getPrganizationEnable = (data) => {
    return http.request("post", "/system/organization/batchEnable", {
      data: data
    });
  };

      //  批量停用机构
 export const getPrganizationDisable = (data) => {
    return http.request("post", "/system/organization/batchDisable", {
      data: data
    });
  };


  //  获取地区树
 export const getRegionTree = (data) => {
  return http.request("get", '/system/region/tree', {
    params: data
  });
};