// 机构管理
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL="http://192.168.1.100:8080/api/ybsh";

//  查询节假日列表
export const getHolidayList = (data) => {
  return http.request("post", "/system/holiday/list", {
    data: data
  });
};


//  根据ID查询节假日
export const getHolidayeDetails = (data) => {
   return http.request("get", `/system/holiday/${data.id}`, {
     params: data
   });
 };


 //  保存或更新节假日（根据日期判断：存在则更新，不存在则新增）
export const addHoliday= (data) => {
   return http.request("post", "/system/holiday/saveOrUpdate", {
     data: data
   });
 };


     //  删除节假日
export const deleteHoliday = (data) => {
   return http.request("delete", `/system/holiday/${data.id}`, {
     data: data
   });
 };


