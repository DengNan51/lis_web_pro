// 机构管理
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL="http://192.168.1.100:8080/api/ybsh";

//  分页查询
export const getDataSource = (data) => {
  return http.request("post", "/thrDataSource/query/page", {
    data: data
  });
};


// 根据ID查询数据源详情 
export const getDataSourceDetails = (data) => {
   return http.request("get", `/thrDataSource/${data.id}`, {
     params: data
   });
 };


 //  新增/修改 保存
export const addDataSource= (data) => {
   return http.request("post", "/thrDataSource/saveOrUpdate", {
     data: data
   });
 };


     //  删除数据源
export const deleteDataSource= (data) => {
   return http.request("delete", '/thrDataSource/remove/ids', {
     data: data
   });
 };


