import { http } from "@/api/index";

// 直接出库
export const getDirectOutPage = (data) => http.request("post", "/reagent/directOut/page", { data });
export const getDirectOutStockBatch = (warehouseId) => http.request("get", "/reagent/directOut/stockBatch", { params: { warehouseId } });
export const saveDirectOut = (data) => http.request("post", "/reagent/directOut/save", { data });
export const updateDirectOut = (data) => http.request("post", "/reagent/directOut/update", { data });
export const confirmDirectOut = (data) => http.request("post", "/reagent/directOut/confirm", { data });

// 退库/盘盈入库
export const getInOrderPage = (data) => http.request("post", "/reagent/inOrder/page", { data });
export const getInOrderProductOptions = (params) => http.request("get", "/reagent/inOrder/productOptions", { params });
export const scanInOrderStock = (params) => http.request("get", "/reagent/inOrder/scanStock", { params });
export const createInOrder = (data) => http.request("post", "/reagent/inOrder/create", { data });
export const approveInOrder = (data) => http.request("post", "/reagent/inOrder/approve", { data });
export const rejectInOrder = (data) => http.request("post", "/reagent/inOrder/reject", { data });
// 编辑重新提交及驳回单据作废。
export const getInOrderDetail = (id) => http.request("get", `/reagent/inOrder/${id}`);
export const updateInOrder = (data) => http.request("post", "/reagent/inOrder/update", { data });
export const invalidateInOrder = (data) => http.request("post", "/reagent/inOrder/invalidate", { data });

// 破损/盘亏出库
export const getLossOutPage = (data) => http.request("post", "/reagent/lossOut/page", { data });
export const getLossOutProductOptions = (params) => http.request("get", "/reagent/lossOut/productOptions", { params });
export const scanLossOutStock = (params) => http.request("get", "/reagent/lossOut/scanStock", { params });
export const createLossOut = (data) => http.request("post", "/reagent/lossOut/create", { data });
export const approveLossOut = (data) => http.request("post", "/reagent/lossOut/approve", { data });
export const rejectLossOut = (data) => http.request("post", "/reagent/lossOut/reject", { data });
// 出库单编辑、详情和作废使用独立接口。
export const getLossOutDetail = (id) => http.request("get", `/reagent/lossOut/${id}`);
export const updateLossOut = (data) => http.request("post", "/reagent/lossOut/update", { data });
export const invalidateLossOut = (data) => http.request("post", "/reagent/lossOut/invalidate", { data });
