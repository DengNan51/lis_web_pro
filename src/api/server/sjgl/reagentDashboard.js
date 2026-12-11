import { http } from "@/api/index";

// 工作台（监管驾驶舱）总览
export const getDashboardOverview = () => {
  return http.request("get", "/reagent/dashboard/overview");
};

// 商品库存统计（仓库分布、批号状态、效期分层及批号明细分页）
export const getStockStatistics = (data) => {
  return http.request("post", "/reagent/dashboard/stockStatistics", { data });
};

// 导出商品库存统计 Excel
export const exportStockStatistics = (data) => {
  return http.request("post", "/reagent/dashboard/stockStatistics/export", {
    data,
    responseType: "blob",
    skipAutoDownload: true
  });
};
