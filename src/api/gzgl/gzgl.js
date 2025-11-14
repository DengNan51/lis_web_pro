/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-06-11 09:51:08
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2025-09-02 14:18:21
 * @FilePath: \miis_web\src\api\gzgl\gzgl.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
//角色权限

import { http } from "@/api/index";
// const baseURL = "http://192.168.120.148:8181/"


//规则管理---获取规则常量
export const gzgl_dicts = (data) => {
  return http.request("get", "/main/web/rules/constants", {
    params: data,
  });
};
//规则管理---列表查询规则
export const gzgl_getTableList = (params) => {
  return http.request("get", "/main/web/rules", {
    params,
    isArrToString: true,
  });
};
//规则管理---导出
export const gzgl_exportExcel = (data) => {
  return http.request("get", "/main/web/rules/export", {
    responseType: "blob",
    fileName: '规则数据',
    fileExt: 'xlsx',
  });
};
//规则管理---查询规则详情
export const gzgl_getDetails = (ruleId) => {
  return http.request("get", `/main/web/rules/info/${ruleId}`, {
  });
};
//规则管理---暂存规则 
export const gzgl_zcgz = (data) => {
  return http.request("post", "/main/web/rules", {
    data
  });
};
//规则管理---保存规则 
export const gzgl_save = (data) => {
  return http.request("post", "/main/web/rules/log", {
    data
  });
};

//规则管理---删除规则
export const gzgl_delete = (ruleId) => {
  return http.request("DELETE", `/main/web/rules/delete/${ruleId}`, {
  });
};
//规则管理---修改状态 status 状态 常量 待发布 已发布 知识上传中 知识错误 知识暂存
export const gzgl_changeStatus = (ruleId, data) => {
  return http.request("PUT", `/main//web/rules/status/${ruleId}`, {
    data
  });
};
//规则管理---灰度测试 是否开启灰度测试 0开启 1关闭
export const gzgl_changeHdTest = (ruleId, data) => {
  return http.request("PUT", `/main//web/rules/gray-scale/${ruleId}`, {
    data
  });
};
//规则管理--发布规则
export const gzgl_fbRules = (data) => {
  return http.request("PUT", `/main/web/rules/publish`, {
    data
  });
};
//规则管理--查询规则日志详情
export const gzgl_getLog = (ruleId) => {
  return http.request("GET", `/main/web/rule-log/info/${ruleId}`, {
  });
};
export const gzgl_getLogDict = () => {
  return http.request("GET", `/main/web/rule-log/constants`, {
  });
};
// ==============================================

//规则管理----知识管理----药品知识分页列表
export const gzgl_getTable_yp = (params) => {
  return http.request("GET", `/main/web/medicine`, {
    params
  });
};
//规则管理----知识管理----药品知识列表
export const gzgl_ypList = (params) => {
  return http.request("GET", `/main/web/medicine/list`, {
    params
  });
};
//规则管理----知识管理----新增药品知识 / 更新
export const gzgl_yp_save = (data) => {
  return http.request("post", `/main/web/medicine`, {
    data
  });
};
//规则管理----知识管理----新增药品知识 / 更新
export const gzgl_yp_update = (data) => {
  return http.request("put", `/main/web/medicine/${data.medicineId}`, {
    data
  });
};
//规则管理----知识管理----删除（移除药品知识）
export const gzgl_yp_delete = (data) => {
  return http.request("delete", `/main/web/medicine`, {
    data
  });
};
//规则管理----知识管理---清空 药品 
export const gzgl_yp_clear = (params) => {
  return http.request("DELETE", `/main/web/medicine/all`, {
    params
  });
};
//规则管理----知识管理---导出 药品
export const gzgl_zsgl_yp_exportExcel = (data) => {
  return http.request("post", "/main/web/medicine/export", {
    data,
    responseType: "blob",
    fileName: '药品数据',
    fileExt: 'xlsx',
  });
};
//规则管理----知识管理---药品-上传
export const gzgl_importExcel_yp = (data) => {
  return http.request(
    "post",
    `/main/web/medicine/import-knowledge-medicine`,
    {
      data: data,
    },
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
};
export const gzgl_zsgl_yp_downTemp = (data) => {
  return http.request("get", "/main/web/medicine/export-template", {
    params: data,
    responseType: "blob",
    fileName: '药品知识导入模板',
    fileExt: 'xlsx',
  });
};
// =====
//规则管理----知识管理----判断分页列表
export const gzgl_getTable_pd = (params) => {
  return http.request("GET", `/main/web/knowledge`, {
    params
  });
};
//规则管理----知识管理----新增 判断知识 / 更新
export const gzgl_pd_save = (data) => {
  return http.request("post", `/main/web/knowledge`, {
    data
  });
};
//规则管理----知识管理----新增 判断知识 / 更新
export const gzgl_pd_update = (data) => {
  return http.request("PUT", `/main//web/knowledge/${data.elementId}`, {
    data
  });
};
//规则管理----知识管理----判断 删除（移除药品知识）
export const gzgl_pd_delete = (data) => {
  return http.request("DELETE", `/main/web/knowledge`, {
    data
  });
};
//规则管理----知识管理---判断-清空
export const gzgl_pd_clear = (params) => {
  return http.request("DELETE", `/main/web/knowledge/remove-all`, {
    params
  });
};
//规则管理----知识管理---判断导出
export const gzgl_zsgl_pd_exportExcel = (data) => {
  return http.request("get", "/main/web/knowledge/export", {
    params: data,
    responseType: "blob",
    fileName: '知识元素数据',
    fileExt: 'xlsx',
  });
};
//规则管理----知识管理---判断-上传
export const gzgl_importExcel_pd = (data) => {
  return http.request(
    "post",
    `/main/web/knowledge/import-knowledge`,
    {
      data: data,
    },
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
};
export const gzgl_zsgl_pd_downTemp = (data) => {
  return http.request("get", "/main/web/knowledge/export-template", {
    params: data,
    responseType: "blob",
    fileName: '知识元素导入模板',
    fileExt: 'xlsx',
  });
};