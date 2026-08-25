import { http } from "@/api/index";

// 分页查询库存血袋。
export const getBloodInventoryPage = (data) => {
  return http.request("post", "/blood/inventory/page", { data });
};

// 修改库存血袋信息。
export const updateBloodInventory = (data) => {
  return http.request("post", "/blood/inventory/update", { data });
};

// 批量删除库存血袋。
export const deleteBloodInventory = (data) => {
  return http.request("post", "/blood/inventory/delete", { data });
};

// 导出库存列表。
export const exportBloodInventory = (data) => {
  return http.request("post", "/blood/inventory/export", {
    data,
    responseType: "blob",
    fileName: "库存血液数据",
    fileExt: "xlsx"
  });
};
