import { http } from "@/api/index";

// 获取用血总览顶部统计。
export const getBloodDashboardSummary = () => {
  return http.request("get", "/blood/dashboard/summary");
};

// 获取配血统计。
export const getBloodCrossMatchStats = (data) => {
  return http.request("get", "/blood/dashboard/crossMatchStats", { params: data });
};

// 获取库存预警列表。
export const getBloodInventoryAlerts = () => {
  return http.request("get", "/blood/dashboard/inventoryAlert");
};

// 获取临床用血统计。
export const getBloodClinicalUsage = (data) => {
  return http.request("get", "/blood/dashboard/clinicalUsage", { params: data });
};

// 获取过期预警列表。
export const getBloodExpiryAlerts = () => {
  return http.request("get", "/blood/dashboard/expiryAlert");
};
