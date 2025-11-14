// 基础信息-业务字典
import { http } from "@/api/index";
//根据查询条件获取字典值列表（前端调用）
export const listValByCondition = (data) => {
  return http.request("post", "main/web/baseDictionary/listValByCondition", {
    data: data
  });
};

// 获取当前账号下的科室权限列表
export const listDepts = (data) => {
  return http.request("post", "main/audit/before/listDepts", {
    data: data
  });
};
//根据条件查询事前提醒疑点列表
export const listDoubtfulPoints = (data) => {
  return http.request("post", "main/audit/before/listDoubtfulPoints", {
    data: data
  });
};

//根据就诊id查询单个疑点详情-疑点信息
export const queryDoubtPointDetail = (data) => {
  return http.request("post", "main/audit/before/queryDoubtPointDetail", {
    data: data
  });
};
//根据就诊id查询单个疑点详情-疑点信息-测试
export const queryDoubtPointDetailTest = (data) => {
  return http.request("post", "main/audit/queryDoubtPointDetail", {
    data: data
  });
};
//根据处方id查询单个疑点的项目详情-违规明细
export const queryDoubtPointItemDetail = (data) => {
  return http.request("post", "main/audit/before/queryDoubtPointItemDetail", {
    data: data
  });
};
//根据处方id查询单个疑点的项目详情-违规明细-测试
export const queryDoubtPointItemDetailTest = (data) => {
  return http.request("post", "main/audit/queryDoubtPointItemDetail", {
    data: data
  });
};
//根据就诊id查询操作日志记录
export const queryDoubtPointOptLogs = (data) => {
  return http.request("post", "main/audit/before/queryDoubtPointOptLogs", {
    data: data
  });
};
//根据就诊id查询操作日志记录-测试
export const queryDoubtPointOptLogsTest = (data) => {
  return http.request("post", "main/audit/queryDoubtPointOptLogs", {
    data: data
  });
};
//根据就诊id查询诊断信息列表
export const queryDiagnoses = (data) => {
  return http.request("post", "main/audit/before/queryDiagnoses", {
    data: data
  });
};
//根据就诊id查询诊断信息列表-测试
export const queryDiagnosesTest = (data) => {
  return http.request("post", "main/audit/queryDiagnoses", {
    data: data
  });
};
//根据就诊id查询全量明细列表
export const queryOrders = (data) => {
  return http.request("post", "main/audit/before/queryOrders", {
    data: data
  });
};
//根据就诊id查询全量明细列表-测试
export const queryOrdersTest = (data) => {
  return http.request("post", "main/audit/queryOrders", {
    data: data
  });
};
//疑点信息的操作
export const updtDoubtPointStatus = (data) => {
  return http.request("post", "main/audit/before/updtDoubtPointStatus", {
    data: data
  });
};
