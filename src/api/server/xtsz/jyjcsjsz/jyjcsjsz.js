/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-11-14 14:46:10
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-11-24 16:26:09
 * @FilePath: \lis_web\src\api\server\xtsz\jyjcsjsz\jyjcsjsz.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
/**
 * 采样管维护 API
 */

import { http } from "@/api/index";
import { loadingFn } from "@/api/api.js";

// const baseURL="http://192.168.1.100:8080/api/ybsh";

//采样管维护----------------
//分页查询
export const cygwh_getTableList = (data) => {
  return http.request("get", "/pubSample/query/page", {
    params: data
  });
};
//新增
export const cygwh_save = (data) => {
  return http.request("get", "/pubSample/save", {
    data: data
  });
};
//删除
export const cygwh_del = (data) => {
  return http.request("get", "/pubSample/remove/ids", {
    params: data
  });
};
//修改状态
export const cygwh_changeStatus = (data) => {
  return http.request("post", "/pubSample/update/status", {
    data: data
  });
};

//采样组维护----------------
//分页查询
export const cyzwh_getTableList = (data) => {
  return http.request("get", "/pubSampleGroup/query/page", {
    params: data
  });
};
//新增
export const cyzwh_save = (data) => {
  return http.request("get", "/pubSampleGroup/save", {
    data: data
  });
};
//删除
export const cyzwh_del = (data) => {
  return http.request("get", "/pubSampleGroup/remove/ids", {
    params: data
  });
};
//修改状态
export const cyzwh_changeStatus = (data) => {
  return http.request("post", "/pubSampleGroup/update/status", {
    data: data
  });
};

//专业类型维护----------------
//分页查询
export const zylxwh_getTableList = (data) => {
  return http.request("get", "/pubSampleSpecialty/query/page", {
    params: data
  });
};
//新增
export const zylxwh_save = (data) => {
  return http.request("get", "/pubSampleSpecialty/save", {
    data: data
  });
};
//删除
export const zylxwh_del = (data) => {
  return http.request("get", "/pubSampleSpecialty/remove/ids", {
    params: data
  });
};
//修改状态
export const zylxwh_changeStatus = (data) => {
  return http.request("post", "/pubSampleSpecialty/update/status", {
    data: data
  });
};

//检验组设置----------------
//分页查询
export const jyzssz_getTableList = (data) => {
  return http.request("get", "/pubTestGroup/query/page", {
    params: data
  });
};
//新增
export const jyzssz_save = (data) => {
  return http.request("get", "/pubTestGroup/save", {
    data: data
  });
};
//删除
export const jyzssz_del = (data) => {
  return http.request("get", "/pubTestGroup/remove/ids", {
    params: data
  });
};
//修改状态
export const jyzssz_changeStatus = (data) => {
  return http.request("post", "/pubTestGroup/update/status", {
    data: data
  });
};

//导出模板
// export const testExportExcel = (data = {}, fileName) => {
//   return loadingFn(
//     http.request("get", "/main/test/export/excel", {
//       params: data,
//       responseType: 'blob',
//       fileName,
//       fileExt: 'xlsx',
//       // baseURL
//     })
//   );
// };
