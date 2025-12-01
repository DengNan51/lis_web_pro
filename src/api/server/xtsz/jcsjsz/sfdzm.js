// 机构管理
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL="http://192.168.1.100:8080/api/ybsh";

// 查询字典类型下拉框列表
export const getDictTypeList = (data) => {
  return http.request("post", "/sysMatchcode/dictTypeList", {
    data: data
  });
};

// 分页查询
export const getQueryPage = (data) => {
  return http.request("post", "/sysMatchcode/query/page", {
    data: data
  });
};


// 保存
export const getSave = (data) => {
  return http.request("post", "/sysMatchcode/save", {
    data: data
  });
};

// 复制对照
export const getCopyMatchcode = (data) => {
  return http.request("post", "/sysMatchcode/copyMatchcode", {
    data: data
  });
};

// 查询表列名
export const getTableColName = (data) => {
  return http.request("post", "/sysMatchcode/tableColName", {
    data: data
  });
};



 //  按数据源系统查询对照码（复制对照弹框中的表数据）
export const getByDataSource= (data) => {
   return http.request("post", "/sysMatchcode/query/pageByDataSource", {
     data: data
   });
 };



