import { http } from "@/api/index";

// 按血袋号查询可退回的在库血液。
export const getBloodReturnInventory = (bagCode) => {
  return http.request("get", "/blood/return/inventory", { params: { bagCode } });
};

// 分页查询血液退回申请记录。
export const getBloodReturnPage = (data) => {
  return http.request("post", "/blood/return/page", { data });
};

// 提交血液退回申请。
export const submitBloodReturn = (data) => {
  return http.request("post", "/blood/return/submit", { data });
};

// 审核血液退回申请。
export const auditBloodReturn = (data) => {
  return http.request("post", "/blood/return/audit", { data });
};

// 查询血液退回申请详情。
export const getBloodReturnDetail = (id) => {
  return http.request("get", "/blood/return/detail", { params: { id } });
};

// 撤销待审批的血液退回申请并恢复库存。
export const cancelBloodReturnOut = (data) => {
  return http.request("post", "/blood/return/cancelOut", { data });
};

// 作废已驳回的血液退回申请。
export const voidBloodReturn = (data) => {
  return http.request("post", "/blood/return/void", { data });
};

// 修改待审批或已驳回的血液退回申请。
export const updateBloodReturn = (data) => {
  return http.request("post", "/blood/return/update", { data });
};
