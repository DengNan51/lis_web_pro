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

// 同步平台数据
export const getSyncTableInfo = (type) => {
  return http.request("post", "/esb/dict/syncTableInfo", {
    params: { type: type }
  });
};

// 查询平台数据下拉
export const getSyncInfoPage = (data) => {
  return http.request("post", "/esb/dict/syncInfo/query/page", {
    data: data
  });
};

// 查询LIS数据下拉
export const getQueryLisInfoPage = (data) => {
  return http.request("post", "/sysMatchcode/queryLisInfo/page", {
    data: data
  });
};

// 自动对照
export const getAutoMatch = (type) => {
  return http.request("post", "/sysMatchcode/autoMatch", {
    params: { type: type }
  });
};

// 删除对码
export const getDeleteMatchcode = (id) => {
  return http.request("post", "/sysMatchcode/delete", {
    params: { id: id }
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



