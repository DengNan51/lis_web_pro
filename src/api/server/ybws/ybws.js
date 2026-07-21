import { http } from "@/api/index";

// 查询外送样本明细
export const ybws_getDeliveryList = (data) => {
  return http.request("post", "/delivery/list", {
    data: data
  });
};

// 查询外送包裹列表
export const ybws_getDeliveryPackageList = (data) => {
  return http.request("post", "/delivery/packageList", {
    data: data
  });
};
