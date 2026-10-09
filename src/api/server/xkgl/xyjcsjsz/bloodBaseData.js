import { http } from "@/api/index";

/**
 * 血液基础数据设置
 *
 * 包含血液品种维护、库存预警维护和复检项目配置三部分接口。
 */

// 血液品种维护
export const getBloodProductPage = (data) => {
  return http.request("post", "/blood/product/page", { data });
};

export const getBloodProductById = (id) => {
  return http.request("get", `/blood/product/${id}`);
};

export const saveOrUpdateBloodProduct = (data) => {
  return http.request("post", "/blood/product/saveOrUpdate", { data });
};

export const enableBloodProducts = (data) => {
  return http.request("post", "/blood/product/batchEnable", { data });
};

export const disableBloodProducts = (data) => {
  return http.request("post", "/blood/product/batchDisable", { data });
};

export const deleteBloodProduct = (id) => {
  return http.request("delete", `/blood/product/${id}`);
};

/** 供库存预警等页面选择已启用的血液品种。 */
export const getEnabledBloodProductList = () => {
  return http.request("get", "/blood/product/list");
};

// 库存预警维护
export const getInventoryAlertPage = (data) => {
  return http.request("post", "/blood/inventoryAlert/page", { data });
};

export const getInventoryAlertById = (id) => {
  return http.request("get", `/blood/inventoryAlert/${id}`);
};

export const saveOrUpdateInventoryAlert = (data) => {
  return http.request("post", "/blood/inventoryAlert", { data });
};

export const deleteInventoryAlert = (id) => {
  return http.request("delete", `/blood/inventoryAlert/${id}`);
};

export const deleteInventoryAlerts = (data) => {
  return http.request("post", "/blood/inventoryAlert/delete", { data });
};

export const enableInventoryAlerts = (data) => {
  return http.request("post", "/blood/inventoryAlert/batchEnable", { data });
};

export const disableInventoryAlerts = (data) => {
  return http.request("post", "/blood/inventoryAlert/batchDisable", { data });
};

// 复检项目配置
/** 查询复检项目完整列表，不分页、无入参。 */
export const getRecheckItemList = () => {
  return http.request("get", "/blood/recheckItem/list");
};

/** 按列表顺序提交复检项目主键 ID，保存排序。 */
export const saveRecheckItemSort = (data) => {
  return http.request("post", "/blood/recheckItem/saveSort", { data });
};

export const getRecheckItemById = (id) => {
  return http.request("get", `/blood/recheckItem/${id}`);
};

export const saveOrUpdateRecheckItem = (data) => {
  return http.request("post", "/blood/recheckItem/saveOrUpdate", { data });
};

export const deleteRecheckItem = (id) => {
  return http.request("delete", `/blood/recheckItem/${id}`);
};

export const enableRecheckItems = (data) => {
  return http.request("post", "/blood/recheckItem/batchEnable", { data });
};

export const disableRecheckItems = (data) => {
  return http.request("post", "/blood/recheckItem/batchDisable", { data });
};

/** 供其他页面选择已启用且未删除的复检项目。 */
export const getEnabledRecheckItemList = () => {
  return http.request("get", "/blood/recheckItem/list");
};

/** 根据关键词搜索 LIS 单项项目，供复检项目下拉选择。 */
export const searchLisItems = (keyword) => {
  return http.request("get", "/blood/recheckItem/itemSearch", {
    params: { keyword }
  });
};
