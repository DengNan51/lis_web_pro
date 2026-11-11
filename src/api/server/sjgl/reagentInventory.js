import { http } from "@/api/index";

// 盘点单查询与统计。
export const countPage = (data) => http.request("post", "/reagent/inventoryCheck/page", { data });
export const countStatistics = () => http.request("get", "/reagent/inventoryCheck/statistics");
// 创建盘点单。
export const countCreate = (data) => http.request("post", "/reagent/inventoryCheck/create", { data });
// 查询盘点明细与单据。
export const countDetailPage = (data) => http.request("post", "/reagent/inventoryCheck/detail/page", { data });
export const countDetail = (id) => http.request("get", `/reagent/inventoryCheck/${id}`);
// 暂存和提交盘点结果。
export const countSave = (data) => http.request("post", "/reagent/inventoryCheck/saveCount", { data });
export const countSubmit = (data) => http.request("post", "/reagent/inventoryCheck/submit", { data });
// 差异报告与入账预览。
export const countDifference = (id) => http.request("get", `/reagent/inventoryCheck/${id}/difference`);
export const countAccountPreview = (id) => http.request("get", `/reagent/inventoryCheck/${id}/accountPreview`);
// 审核入账与作废。
export const countAccount = (data) => http.request("post", "/reagent/inventoryCheck/account", { data });
export const countInvalidate = (data) => http.request("post", "/reagent/inventoryCheck/invalidate", { data });
// 预警分页与统计，仓库 ID 按后端 List 参数传递。
export const alertPage = (data) => http.request("post", "/reagent/inventoryAlert/page", { data });
export const alertStatistics = (warehouseIds) => http.request("get", "/reagent/inventoryAlert/statistics", { params: { warehouseIds: warehouseIds.join(",") } });
// 读取和保存完整预警规则。
export const alertConfig = () => http.request("get", "/reagent/inventoryAlert/config");
export const alertConfigSave = (data) => http.request("post", "/reagent/inventoryAlert/config", { data });
// 批次库存阈值查询与保存。
export const alertThresholdPage = (data) => http.request("post", "/reagent/inventoryAlert/threshold/page", { data });
export const alertThresholdSave = (data) => http.request("post", "/reagent/inventoryAlert/threshold/save", { data });
