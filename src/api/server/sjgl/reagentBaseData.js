import { http } from "@/api/index";

/**
 * 试剂管理-基础数据
 *
 * 包含仓库管理、商品字典管理、商品证书管理三部分接口。
 * 下拉选项来自后端枚举，通过 getReagentEnums 一次取回。
 */

// 试剂管理用到的枚举：分类、专业、存储条件、仓库层级、证书类型、证书状态、入库类型/方式/状态、验收结果、条码策略、移库状态
export const REAGENT_ENUM_TYPES = [
  "ReagentCategoryEnum",
  "ReagentProfessionEnum",
  "ReagentStorageConditionEnum",
  "ReagentWarehouseLevelEnum",
  "ReagentCertificateTypeEnum",
  "ReagentCertificateStatusEnum",
  "ReagentStockInTypeEnum",
  "ReagentStockInMethodEnum",
  "ReagentStockInStatusEnum",
  "ReagentAcceptResultEnum",
  "ReagentBarcodeStrategyEnum",
  "ReagentTransferStatusEnum"
];

/** 批量获取枚举，返回 { 枚举名: [{ label, value }] } */
export const getReagentEnums = async () => {
  const res = await http.request("post", "/pub/dict/types", { data: REAGENT_ENUM_TYPES });
  const result = {};
  REAGENT_ENUM_TYPES.forEach((type) => {
    result[type] = (res.data?.[type] || []).map((item) => ({ label: item.name, value: item.value }));
  });
  return result;
};

// 仓库管理
export const getWarehouseTree = () => {
  return http.request("get", "/reagent/warehouse/tree");
};

export const getWarehousePage = (data) => {
  return http.request("post", "/reagent/warehouse/page", { data });
};

/** 启用的仓库，level 不传时不限层级 */
export const getEnabledWarehouseList = (level) => {
  return http.request("get", "/reagent/warehouse/list", { params: { level } });
};

export const saveOrUpdateWarehouse = (data) => {
  return http.request("post", "/reagent/warehouse/saveOrUpdate", { data });
};

export const enableWarehouses = (data) => {
  return http.request("post", "/reagent/warehouse/batchEnable", { data });
};

export const disableWarehouses = (data) => {
  return http.request("post", "/reagent/warehouse/batchDisable", { data });
};

// 商品字典管理
export const getProductProfessionOptions = () => {
  return http.request("get", "/reagent/product/professionOptions");
};

export const getNextProductCode = (params) => {
  return http.request("get", "/reagent/product/nextCode", { params });
};

export const downloadProductImportTemplate = () => {
  return http.request("get", "/reagent/product/importTemplate", { responseType: "blob", fileName: "试剂商品导入模板", fileExt: "xlsx" });
};

export const importProducts = (file) => {
  const data = new FormData();
  data.append("file", file);
  return http.request("post", "/reagent/product/importExcel", { data }, { headers: { "Content-Type": "multipart/form-data" } });
};

export const getProductPage = (data) => {
  return http.request("post", "/reagent/product/page", { data });
};

/** 启用的商品（最多 500 条），keyword 匹配名称/编码/简称 */
export const getEnabledProductList = (keyword) => {
  return http.request("get", "/reagent/product/list", { params: { keyword } });
};

export const saveOrUpdateProduct = (data) => {
  return http.request("post", "/reagent/product/saveOrUpdate", { data });
};

export const enableProducts = (data) => {
  return http.request("post", "/reagent/product/batchEnable", { data });
};

export const disableProducts = (data) => {
  return http.request("post", "/reagent/product/batchDisable", { data });
};

// 商品证书管理
export const getCertificatePage = (data) => {
  return http.request("post", "/reagent/certificate/page", { data });
};

/** 临期证书数量（今天起 90 天内到期，不含已过期） */
export const getCertificateWarningCount = () => {
  return http.request("get", "/reagent/certificate/warningCount");
};

export const saveOrUpdateCertificate = (data) => {
  return http.request("post", "/reagent/certificate/saveOrUpdate", { data });
};

/** 上传扫描件，返回 MinIO 文件名 */
export const uploadScanFile = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return http.request("post", "/system/minio/uploadAndGetName", { data: formData }, { headers: { "Content-Type": "multipart/form-data" } });
};

/** 获取扫描件临时访问地址（7 天有效） */
export const getScanFileUrl = (filename) => {
  return http.request("get", "/system/minio/download", { params: { filename } });
};

// 商品入库验收
/** 按整单分页，每张单带 details 商品明细 */
export const getStockInPage = (data) => {
  return http.request("post", "/reagent/stockIn/page", { data });
};

/** 顶部统计：todayCount 今日入库笔数、pendingCount 待验收笔数、todayAmount 今日入库金额 */
export const getStockInSummary = () => {
  return http.request("get", "/reagent/stockIn/summary");
};

/** 手工登记入库（一单多商品，同时生成标签），返回入库单号 */
export const registerStockIn = (data) => {
  return http.request("post", "/reagent/stockIn/register", { data });
};

/** 验收：整单质检 + 逐行结果，只有验收合格的行计入库存 */
export const acceptStockIn = (data) => {
  return http.request("post", "/reagent/stockIn/accept", { data });
};

/** 取消验收：退回已计入的库存，入库单回到未验收 */
export const cancelAcceptStockIn = (id) => {
  return http.request("post", `/reagent/stockIn/cancelAccept/${id}`);
};

/** 取消未验收的入库单 */
export const cancelStockIn = (id) => {
  return http.request("post", `/reagent/stockIn/cancel/${id}`);
};

/** 盒条码绑定进度 */
export const getLabelProgress = (detailId) => {
  return http.request("get", `/reagent/stockIn/label/progress/${detailId}`);
};

/** 扫码绑定，返回最新进度 */
export const bindLabel = (data) => {
  return http.request("post", "/reagent/stockIn/label/bind", { data });
};

// 库存
/** 可移库库存，按仓库及商品名称/编码/简称/批号/条码查询。 */
export const getAvailableStock = (data) => {
  return http.request("post", "/reagent/stock/available", { data });
};

// 商品移库
export const getTransferPage = (data) => {
  return http.request("post", "/reagent/transfer/page", { data });
};

/** 新建移库单，提交同一源仓库的多条商品明细，返回移库单号。 */
export const createTransfer = (data) => {
  return http.request("post", "/reagent/transfer/create", { data });
};

export const confirmTransfer = (id) => {
  return http.request("post", `/reagent/transfer/confirm/${id}`);
};

export const cancelTransfer = (id) => {
  return http.request("post", `/reagent/transfer/cancel/${id}`);
};

/** 查询商品已关联且启用的移库目标仪器。 */
export const getTransferInstrumentOptions = (productId) => {
  return http.request("get", "/reagent/transfer/instrumentOptions", { params: { productId } });
};
