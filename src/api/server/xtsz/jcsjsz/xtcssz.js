
/**
 * 系统参数设置 API
 */

import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";
//用于查询 常规检验、微生物检验、接口 三个 tab 页的左侧列表
export const getSubcategoryParamType = (data) => {
  return http.request("post", "/system/params/subcategoryParamType", {
    data: data
  });
};

//用于查询 常规检验、微生物检验页中间的小组列表
export const getTestGroupList = (data) => {
    return http.request("post", "/system/params/testGroup/List", {
      data: data
    });
  };

  //用于查询点击新增小组时未关联的小组列表
export const getTestGroupUnSetList = (data) => {
    return http.request("post", "/system/params/testGroup/unSetList", {
      data: data
    });
  };

    //新增小组
export const getTestGroupAdd = (data) => {
    return http.request("post", "/system/params/testGroup/add", {
      data: data
    });
  };

     //删除小组
export const getTestGroupDelete = (data) => {
    return http.request("post", "/system/params/testGroup/delete", {
      data: data
    });
  };

       // 常规检验、微生物检验、接口 三个 tab 页的右侧列表，其中 接口 tab页查询不用传testGroupId 字段
export const getPageByTestGroup = (data) => {
    return http.request("post", "/system/params/pageByTestGroup", {
      data: data
    });
  };


       // 查询条码规则
export const getBarCodeConfig = (data) => {
    return http.request("post", "/sysBarCodeConfig/query/page", {
      data: data
    });
  };

         // 保存条码规则
export const getBarCodeConfigSave = (data) => {
    return http.request("post", "/sysBarCodeConfig/saveOrUpdate", {
      data: data
    });
  };

