// 机构管理
import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// 获取当前用户可选就诊类型
export const getCurrentUserVisitTypes = () => {
  return http.request("get", "/system/dict/currentUserVisitTypes");
};

// const baseURL="http://192.168.1.100:8080/api/ybsh";

// 获取指定字典类型的下一编码
export const getDictNextCode = (data) => {
  return http.request("get", "/system/dict/nextCode", {
    params: data
  });
};

//  分页查询字典列表
export const getDictList = (data) => {
  return http.request("post", "/system/dict/list", {
    data: data
  });
};

//  查询所有字典类型列表（返回类型列表和总数）
export const getDictTypes = (data) => {
  return http.request("post", "/system/dict/types", {
    data: data
  });
};

// 查询血库字典类型列表
export const getBloodDictTypes = (data) => {
  return http.request("post", "/system/dict/types/blood", {
    data: data
  });
};

//  根据ID查询字典
export const getDictPageDetails = (data) => {
  return http.request("get", `/system/dict/${data.id}`, {
    params: data
  });
};


//  新增字典
export const addDict = (data) => {
  return http.request("post", "/system/dict", {
    data: data
  });
};

//  修改字典
export const updateUser = (data) => {
  return http.request("put", "/system/dict", {
    data: data
  });
};

//  删除字典
export const deleteUser = (data) => {
  return http.request("delete", `/system/dict/${data.id}`, {
    data: data
  });
};

//  批量启用字典
export const getDictBatchEnable = (data) => {
  return http.request("post", "/system/dict/batchEnable", {
    data: data
  });
};

//  批量停用字典
export const getUserBatchDisable = (data) => {
  return http.request("post", "/system/dict/batchDisable", {
    data: data
  });
};

// 同步科室表数据到字典
export const syncDeptTableInfo = (data) => {
  return http.request("post", "/esb/dict/syncDeptTableInfo", {
    data
  });
};

// 同步指定类型字典数据
export const syncDictInfo = (data) => {
  return http.request("post", "/esb/dict/syncDictInfo", {
    data
  });
};
