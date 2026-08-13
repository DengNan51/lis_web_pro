import { http } from "@/api/index";

// 调拨出库单分页列表。
export const getBloodTransferOutPage = (data) => {
  return http.request("post", "/blood/transferOut/page", { data });
};

// 新增或编辑调拨出库单。
export const saveBloodTransferOut = (data) => {
  return http.request("post", "/blood/transferOut/save", { data });
};

// 删除调拨出库单。
export const removeBloodTransferOut = (data) => {
  return http.request("post", "/blood/transferOut/remove", { data });
};

// 导出调拨出库单。
export const exportBloodTransferOut = (data) => {
  return http.request("post", "/blood/transferOut/export", {
    data,
    responseType: "blob",
    fileName: "调拨出库单",
    fileExt: "xlsx"
  });
};

// 查询调拨出库单血袋明细。
export const getBloodTransferOutDetail = (transferOutId) => {
  return http.request("get", `/blood/transferOut/detail/${transferOutId}`);
};

// 扫描血袋号出库。
export const scanBloodTransferOutBag = (data) => {
  return http.request("post", "/blood/transferOut/scanBag", { data });
};

// 批量确认调拨出库血袋。
export const confirmBloodTransferOut = (data) => {
  return http.request("post", "/blood/transferOut/confirmOut", { data });
};

// 批量退回库存。
export const returnBloodTransferOutStock = (data) => {
  return http.request("post", "/blood/transferOut/returnStock", { data });
};

// 批量删除调拨出库血袋明细。
export const removeBloodTransferOutDetail = (data) => {
  return http.request("post", "/blood/transferOut/removeDetail", { data });
};
