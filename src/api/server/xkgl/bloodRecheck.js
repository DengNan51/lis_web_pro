import { http } from "@/api/index";

// 分页查询血袋复检记录。
export const getBloodRecheckPage = (data) => {
  return http.request("post", "/blood/recheckRecord/page", { data });
};

// 保存或修改血袋复检结果。
export const saveBloodRecheck = (data) => {
  return http.request("post", "/blood/recheckRecord/saveOrUpdate", { data });
};
