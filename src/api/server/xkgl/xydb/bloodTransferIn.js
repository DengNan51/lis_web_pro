import { http } from "@/api/index";

// 调拨入库单分页列表。
export const getBloodTransferInPage = (data) => {
  return http.request("post", "/blood/transferIn/page", { data });
};

// 新增或编辑调拨入库单。
export const saveBloodTransferIn = (data) => {
  return http.request("post", "/blood/transferIn/save", { data });
};

// 删除调拨入库单。
export const removeBloodTransferIn = (data) => {
  return http.request("post", "/blood/transferIn/remove", { data });
};

// 导出调拨入库单。
export const exportBloodTransferIn = (data) => {
  return http.request("post", "/blood/transferIn/export", {
    data,
    responseType: "blob",
    fileName: "调拨入库单",
    fileExt: "xlsx"
  });
};

// 查询调拨入库单血袋明细。
export const getBloodTransferInDetail = (transferInId) => {
  return http.request("get", `/blood/transferIn/detail/${transferInId}`);
};

// 接收调拨入库血袋。
export const receiveBloodTransferInBag = (data) => {
  return http.request("post", "/blood/transferIn/bagReceive", { data });
};

// 批量确认调拨入库血袋。
export const confirmBloodTransferIn = (data) => {
  return http.request("post", "/blood/transferIn/confirmInbound", { data });
};

// 批量删除调拨入库血袋明细。
export const removeBloodTransferInDetail = (data) => {
  return http.request("post", "/blood/transferIn/removeDetail", { data });
};
