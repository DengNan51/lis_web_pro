import { http } from "@/api/index";

// 查询交叉配血申请单样本列表。
export const getCrossMatchingSampleList = (data) => {
  return http.request("post", "/blood/crossMatching/sampleList", { data });
};

// 查询交叉配血申请单详情。
export const getCrossMatchingApplyDetail = (data) => {
  return http.request("post", "/blood/crossMatching/applyDetail", { data });
};

// 查询复检结果。
export const getCrossMatchingRechckResultList = (data) => {
  return http.request("post", "/blood/crossMatching/rechckResult/list", { data });
};

// 保存复检结果。
export const saveCrossMatchingRechckResult = (data) => {
  return http.request("post", "/blood/crossMatching/rechckResult/saveOrUpdate", { data });
};

// 接受样本。
export const relCrossMatchingSample = (data) => {
  return http.request("post", "/blood/crossMatching/relSample", { data });
};

// 拒收样本。
export const refuseCrossMatchingSample = (data) => {
  return http.request("post", "/blood/crossMatching/refuseSample", { data });
};

// 查询交叉配血可引入的库存列表。
export const getCrossMatchingInventoryList = (data) => {
  return http.request("post", "/blood/crossMatching/inventory/list", { data });
};

// 引入库存血袋到当前交叉配血申请单。
export const addCrossMatchingBloodBags = (data) => {
  return http.request("post", "/blood/crossMatching/bloodCrossMatch", { data });
};

// 查询交叉配血记录列表。
export const getCrossMatchingList = (data) => {
  return http.request("post", "/blood/crossMatching/list", { data });
};

// 保存交叉配血。
export const saveCrossMatching = (data) => {
  return http.request("post", "/blood/crossMatching/saveOrUpdate", { data });
};

// 确认配血。
export const confirmCrossMatching = (data) => {
  return http.request("post", "/blood/crossMatching/confirm", { data });
};

// 强制确认配血。
export const confirmForceCrossMatching = (data) => {
  return http.request("post", "/blood/crossMatching/confirmForce", { data });
};

// 审核交叉配血。
export const auditCrossMatching = (data) => {
  return http.request("post", "/blood/crossMatching/audit", { data });
};

// 交叉配血出库。
export const outCrossMatching = (data) => {
  return http.request("post", "/blood/crossMatching/out", { data });
};

// 查询检验结果。
export const getCrossMatchingInspectionResultList = (data) => {
  return http.request("post", "/blood/crossMatching/inspectionResult/list", { data });
};

// 查询发血记录。
export const getCrossMatchingIssueRecordList = (data) => {
  return http.request("post", "/blood/crossMatching/issueRecord/list", { data });
};

// 查询计费明细。
export const getCrossMatchingChargeDetailList = (data) => {
  return http.request("post", "/blood/crossMatching/chargeDetail/list", { data });
};
