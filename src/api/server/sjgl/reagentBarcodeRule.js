import { http } from "@/api/index";

export const BARCODE_TYPE = { QR_CODE: "QR_CODE", CODE128: "CODE128" };
export const BARCODE_LEVEL = { BOX: "BOX", BATCH: "BATCH" };
export const BARCODE_FIELD = {
  PRODUCT_CODE: "PRODUCT_CODE",
  BATCH_NO: "BATCH_NO",
  EXPIRY_DATE: "EXPIRY_DATE",
  STOCK_IN_DATE: "STOCK_IN_DATE",
  SERIAL_NO: "SERIAL_NO"
};

// 查询当前机构的条码规则，模板ID由后端返回且只读。
export const getBarcodeRuleConfig = (applicationLevel) => {
  return http.request("get", "/reagent/barcodeRule/config", { params: { applicationLevel } });
};

export const queryBarcodeRecords = (params) => {
  return http.request("get", "/reagent/barcodeRule/records", { params });
};

// 保存并启用规则，version 使用查询或上次保存返回的版本。
export const saveAndEnableBarcodeRule = (data) => {
  return http.request("post", "/reagent/barcodeRule/saveAndEnable", { data });
};

// 供业务方申请真实条码，重试应使用原 requestNo 和相同业务数据。
export const generateReagentBarcodes = (data) => {
  return http.request("post", "/reagent/barcodeRule/generate", { data });
};

export const getStockInPrintLabels = (stockInId, params = {}) => {
  return http.request("get", `/reagent/barcodeRule/label/print/${stockInId}`, { params });
};
