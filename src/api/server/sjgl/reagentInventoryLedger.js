import { http } from "@/api/index";

// 库存明细分页
export const ledger_page_api = (data) => {
  return http.request("post", "/reagent/stock/ledger/page", { data });
};

export const ledger_freeze_api = (data) => {
  return http.request("post", "/reagent/stock/ledger/batch/freeze", { data });
};

export const ledger_freeze_pending_orders_api = (id) => {
  return http.request("get", `/reagent/stock/ledger/batch/freeze/pendingOrders/${id}`);
};

// 库存明细统计
export const ledger_summary_api = (data) => {
  return http.request("post", "/reagent/stock/ledger/summary", { data });
};

// 库存批次追溯
export const ledger_trace_api = (id, pageNum, pageSize) => {
  return http.request("get", `/reagent/stock/ledger/trace/${id}`, { params: { pageNum, pageSize } });
};

// 库存批次估值
export const ledger_trace_value_api = (id) => {
  return http.request("get", `/reagent/stock/ledger/trace/${id}/value`);
};

// 库存明细导出
export const ledger_export_api = (data) => {
  return http.request("post", "/reagent/stock/ledger/export", { data, responseType: "blob", skipAutoDownload: true });
};

// 出入库明细分页
export const transaction_page_api = (data) => {
  return http.request("post", "/reagent/transaction/page", { data });
};

// 出入库明细统计
export const transaction_summary_api = (data) => {
  return http.request("post", "/reagent/transaction/summary", { data });
};

// 出入库单据详情
export const transaction_detail_api = (source, id) => {
  return http.request("get", `/reagent/transaction/detail/${source}/${id}`);
};

// 出入库明细导出
export const transaction_export_api = (data) => {
  return http.request("post", "/reagent/transaction/export", { data, responseType: "blob", skipAutoDownload: true });
};

// 从停用批次创建报损或退货出库单
export const ledger_batch_loss_out_api = (data) => {
  return http.request("post", "/reagent/stock/ledger/batch/lossOut", { data });
};

export const ledger_batch_loss_stocks_api = (id) => http.request("get", `/reagent/stock/ledger/batch/lossOut/stocks/${id}`);

export const ledger_batch_loss_preview_api = (id) => http.request("get", `/reagent/stock/ledger/batch/lossOut/preview/${id}`);
