/*
 * @Author: yxw 1145917248@qq.com
 * @Date: 2025-12-29 17:37:03
 * @LastEditors: yxw 1145917248@qq.com
 * @LastEditTime: 2026-01-08 10:08:19
 * @FilePath: \lis_web\src\api\server\zk\Zkjcsjwh.js
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
 */
import { http } from "@/api/index";


//即刻法---仪器-项目查询
export const jkf_yqxm_getTableList = (data) => {
  return http.request("post", "/qc/labInstant/info", {
    data: data
  });
};
//即刻法---保存/修改
export const jkf_saveOrUpdate = (data) => {
  return http.request("post", "/qc/labInstant/save", {
    data: data
  });
};
//即刻法---删除
export const jkf_delete = (data) => {
  return http.request("post", `/qc/labInstant/delete/${data.id}`, {
    data: data
  });
};
//即刻法---图形查询 /qc/labInstant/chart
export const jkf_chart = (data) => {
  return http.request("post", `/qc/labInstant/chart`, {
    data: data
  });
};
//即刻法---查询详细数据 /qc/labInstant/list
export const jkf_getChartDetailList = (data) => {
  return http.request("post", `/qc/labInstant/list`, {
    data: data
  });
}
//即刻法---查询用户审核意见、系统审核意见、评语数据 /qc/labInstant/commentAuditInfo
export const jkf_commentAuditInfo = (data) => {
  return http.request("post", `/qc/labInstant/commentAuditInfo`, {
    data: data
  });
};
//即刻法---保存评语 /qc/labInstant/comment
export const jkf_saveComment = (data) => {
  return http.request("post", `/qc/labInstant/comment`, {
    data: data  
  });
};
//即刻法---审核 /qc/labInstant/audit
export const jkf_audit = (data) => {
  return http.request("post", `/qc/labInstant/audit`, {
    data: data
  });
};
//即刻法---取消审核 /qc/labInstant/cancelAudit
export const jkf_cancelAudit = (data) => {
  return http.request("post", `/qc/labInstant/cancelAudit`, {
    data: data
  });
};


//即刻法---查询质控仪器列表 /qc/labInstant/instrumentOptions
export const jkf_instrumentOptions = (data) => {
  return http.request("post", `/qc/labInstant/instrumentOptions`, {
    data: data
  });
};

//即刻法---查询质控物列表 /qc/labInstant/qcMaterialOptions
export const jkf_qcMaterialOptions = (data) => {
  return http.request("post", `/qc/labInstant/qcMaterialOptions`, {
    data: data
  });
};

//即刻法---查询项目列表 /qc/labInstant/itemOptions
export const jkf_itemOptions = (data) => {
  return http.request("post", `/qc/labInstant/itemOptions`, {
    data: data
  });
};


