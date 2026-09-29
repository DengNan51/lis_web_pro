import { http } from "@/api/index";

// 分页查询用血申请审核列表
export const getBloodApplyPage = (data) => {
  return http.request("post", "/blood/apply/page", { data });
};

// 按申请时间和状态从 HIS 同步用血申请
export const pullBloodApply = (data) => {
  return http.request("post", "/blood/apply/pull", { data });
};

// 查询用血申请审核明细
export const getBloodApplyDetail = (id) => {
  return http.request("get", `/blood/apply/detail/${id}`);
};

// 审核用血申请
export const auditBloodApply = (data) => {
  return http.request("post", "/blood/apply/audit", { data });
};

// 驳回用血申请
export const rejectBloodApply = (data) => {
  return http.request("post", "/blood/apply/reject", { data });
};

// 取消审核用血申请
export const cancelBloodApply = (id) => {
  return http.request("post", `/blood/apply/cancel/${id}`);
};

// 根据住院号查询历史申请明细
export const getBloodApplyHistory = (inpatientNo) => {
  return http.request("get", "/blood/apply/history", { params: { inpatientNo } });
};
