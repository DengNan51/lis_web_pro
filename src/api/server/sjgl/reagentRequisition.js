import { http } from "@/api/index";

// 提交领用申请，返回申领单号，申请阶段不扣减库存。
export const createRequisition = (data) => {
  return http.request("post", "/reagent/requisition/create", { data });
};

// 按当前库存预览申请的预计批次，不保存或占用库存。
export const previewRequisition = (data) => {
  return http.request("post", "/reagent/requisition/preview", { data });
};

// 批量审批指定领用单，支持通过或驳回。
export const reviewRequisition = (data) => {
  return http.request("post", "/reagent/requisition/review", { data });
};

// 审批通过当前筛选范围内的全部待审批领用单。
export const reviewAllRequisitions = (data) => {
  return http.request("post", "/reagent/requisition/reviewAll", { data });
};

// 按实时库存预览已审批领用单的出库批次。
export const previewRequisitionIssue = (id) => {
  return http.request("get", `/reagent/requisition/issue/${id}/preview`);
};
// 领用出库逐件扫码核验（校验批条码/盒条码归属及在库状态）。
export const scanRequisitionIssueBarcode = (id, data) => {
  return http.request("post", `/reagent/requisition/issue/${id}/scan`, { data });
};
// 提交已确认的批次分配与扫码条码，返回出库单号。
export const issueRequisition = (id, data) => {
  return http.request("post", `/reagent/requisition/issue/${id}`, { data });
};

// 修改或撤销待审批、已驳回领用单。
export const updateRequisition = (id, data) => http.request("post", `/reagent/requisition/${id}/update`, { data });
export const cancelRequisition = (id) => http.request("post", `/reagent/requisition/${id}/cancel`);

// 已审批未出库的申请退回待审批，修改后重新审核。
export const reopenRequisition = (id) => http.request("post", `/reagent/requisition/${id}/reopen`);

// 查询领用单详情及商品批次明细。
export const getRequisitionDetail = (id) => {
  return http.request("get", `/reagent/requisition/${id}`);
};

// 分页查询领用申请、领用审批及待出库单据。
export const getRequisitionPage = (data) => {
  return http.request("post", "/reagent/requisition/page", { data });
};

// 查询今日出库单量、待出库单量及今日出库金额。
export const getOutboundSummary = () => {
  return http.request("get", "/reagent/requisition/summary");
};

// 按商品批次明细分页查询出库流水。
export const getOutboundPage = (data) => {
  return http.request("post", "/reagent/requisition/outbound/page", { data });
};

// 按商品名称、编码或批号查询符合申领条件的库存批次。
export const getAvailableStock = (data) => {
  return http.request("post", "/reagent/requisition/stocks", { data });
};

// 查询启用的 LIS 组合套餐下拉列表。
export const getCombinationPackages = () => {
  return http.request("get", "/reagent/requisition/package/list");
};

// 展开套餐检测项目，返回关联试剂、库存批次及可选仪器。
export const getPackageItems = (id, requisitionId) => {
  return http.request("get", `/reagent/requisition/package/${id}`, { params: { requisitionId } });
};

// 查询商品已关联且启用的仪器，未配置关联时返回空列表。
export const getProductInstruments = (id) => {
  return http.request("get", `/reagent/requisition/product/${id}/instruments`);
};
