/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-29 17:37:03
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-05 16:47:15
 * @FilePath: \lis_web\src\api\server\zk\Zkjcsjwh.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { http } from "@/api/index";

//质控对比---仪器-项目查询
export const zkdb_yqxm_getTableList = (data) => {
  return http.request("post", "/qcComparison/query", {
    data: data
  });
};
//质控对比---质控信息---查询质控信息
export const zkdb_zkxx_getTableList = (data) => {
  return http.request("post", "/qcComparison/detail", {
    data: data
  });
};
//质控对比---质控信息---质控信息-对比-明细
export const zkdb_zkxx_comparisonDetail = (data) => {
  return http.request("post", "/qcComparison/comparisonDetail", {
    data: data
  });
};
//质控对比---质控信息---质控信息-对比-头信息
export const zkdb_zkxx_headerList = (data) => {
  return http.request("post", "/qcComparison/comparisonHeader", {
    data: data
  });
};
//质控对比---质控信息---质控信息-对比-数据
export const zkdb_zkxx_db_tableList = (data) => {
  return http.request("post", "/qcComparison/comparisonData", {
    data: data
  });
};
//质控对比---质控信息---根据headerid查详情--新改的
export const zkdb_zkxx_getDetailByHeaderId = (data) => {
  return http.request("post", "/qcComparison/periodDetail", {
    data: data
  });
};
//质控对比---质控信息---删除（详情）
export const zkdb_zkxx_deleteHeaderIdDetail = (data) => {
  return http.request("post", `/qcComparison/delete/${data.id}`, {
    data: data
  });
};
//质控对比---质控信息---修改（详情）
export const zkdb_zkxx_updateHeaderIdDetail = (data) => {
  return http.request("post", `/qcComparison/update`, {
    data: data
  });
};
//质控对比---质控信息---质控对比图
export const zkdb_zkxx_echartData = (data) => {
  return http.request("post", "/qcComparison/comparisonChart", {
    data: data
  });
};
//质控对比---统计---质控对比统计
export const zkdb_tj_getTableList = (data) => {
  return http.request("post", "/qcComparison/statistics", {
    data: data
  });
};

//质控对比---查询质控仪器列表 /qcComparison/instrumentOptions
export const jkf_instrumentOptions = (data) => {
  return http.request("post", `/qcComparison/instrumentOptions`, {
    data: data
  });
};

//质控对比---查询质控物列表 /qcComparison/qcMaterialOptions
export const jkf_qcMaterialOptions = (data) => {
  return http.request("post", `/qcComparison/qcMaterialOptions`, {
    data: data
  });
};

//质控对比---查询项目列表 /qcComparison/itemOptions
export const jkf_itemOptions = (data) => {
  return http.request("post", `/qcComparison/itemOptions`, {
    data: data
  });
};

