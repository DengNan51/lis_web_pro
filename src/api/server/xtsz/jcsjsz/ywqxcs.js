// 机构管理
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL="http://192.168.1.100:8080/api/ybsh";


//  分页查询参数列表
export const getParamsPage = (data) => {
  return http.request("post", "/system/params/page", {
    data: data
  });
};

//  更新参数值 
export const getParamsValue = (data) => {
  return http.request("put", "/system/params/value", {
    data: data
  });
};

