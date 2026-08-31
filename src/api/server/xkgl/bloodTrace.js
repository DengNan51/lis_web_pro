import { http } from "@/api/index";

// 根据血袋号查询跟踪记录。
export const getBloodBagTrace = (bagCode) => {
  return http.request("get", `/blood/bagTrace/bagCode/${bagCode}`);
};
