/**
 * 日质控(单浓度和多浓度) API
 */

 import { http } from "@/api/index";
 import { loadingFn } from "@/api/api.js";
 
 
 // ---------------------------以下是共用的部分------------------
 //查询小组-仪器-项目
 export const getInstrumentItemList = (data) => {
   return http.request("post", "/qc/monthly/instrumentItemList", {
     data: data
   });
 };
 
 //质控信息列表
 export const getMaterialList = (data) => {
   return http.request("post", "/qc/monthly/qcMaterial/list", {
     data: data
   });
 };
 
 //查询月质控评语
 export const getMonthlyComment = (data) => {
   return http.request("post", "/qc/monthly/comment", {
     data: data
   });
 };
 
 //保存月质控评语
 export const getMonthlyCommentSave = (data) => {
   return http.request("post", "/qc/monthly/comment/save", {
     data: data
   });
 };
 
 //统计-质控物批次列表(统计上面的表格)
 export const getStatsBatchList = (data) => {
   return http.request("post", "/qc/monthly/stats/batchList", {
     data: data
   });
 };
 
 // 统计-统计数据（统计下面的表格）
 export const getStatsData = (data) => {
   return http.request("post", "/qc/monthly/stats/data", {
     data: data
   });
 };
 
 //L-J图数据查询
 export const getMonthlyLjGraphic = (data) => {
   return http.request("post", "/qc/monthly/ljGraphic", {
     data: data
   });
 };
 
 //Z分数图数据查询
 export const getMonthlyZScoreGraphic = (data) => {
   return http.request("post", "/qc/monthly/zScoreGraphic", {
     data: data
   });
 };
 
 //定性图查询
 export const getMonthlyQualitativeGraphic = (data) => {
   return http.request("post", "/qc/monthly/qualitativeGraphic", {
     data: data
   });
 };
 
 
 // -----------------------以下非共用--------------------------
 
 //详细信息（质控信息右边的表格）------单浓度
 export const getMaterialDetailList = (data) => {
   return http.request("post", "/qc/monthly/qcMaterial/detailList", {
     data: data
   });
 };
 
 //详细信息-编辑（质控信息右边的表格）------单浓度
 export const getMaterialSave = (data) => {
   return http.request("post", "/qc/monthly/qcMaterial/save", {
     data: data
   });
 };
 
 //详细信息-删除（质控信息右边的表格）-----单浓度
 export const getMaterialDelete = (data) => {
   return http.request("post", "/qc/monthly/qcMaterial/delete", {
     data: data
   });
 };
 
 //重新判定---------单浓度
 export const getMaterialReProcess = (data) => {
   return http.request("post", "/qc/monthly/qcMaterial/reProcess", {
     data: data
   });
 };
 
 
 
 //对比信息-表头---------多浓度
 export const getCompareInfoHeaders = (data) => {
   return http.request("post", "/qc/monthly/compareInfo/headers", {
     data: data
   });
 };
 
 //对比信息-列表数据---------多浓度
 export const getCompareInfoList = (data) => {
   return http.request("post", "/qc/monthly/compareInfo/list", {
     data: data
   });
 };
 
 //对比信息-按批次查询列数据---------多浓度
 export const getCompareInfoListByBatch = (data) => {
   return http.request("post", "/qc/monthly/compareInfo/listByBatch", {
     data: data
   });
 };
 
 
 //动态tabs批次-删除---------多浓度
 export const getCompareInfoDelete = (data) => {
   return http.request("post", "/qc/monthly/compareInfo/delete", {
     data: data
   });
 };
 
 //动态tabs批次-编辑保存---------多浓度
 export const getCompareInfoSave = (data) => {
   return http.request("post", "/qc/monthly/compareInfo/save", {
     data: data
   });
 };