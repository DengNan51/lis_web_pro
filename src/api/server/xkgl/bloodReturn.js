import { http } from "@/api/index";

// 分页查询血液退回申请记录。
export const getBloodReturnPage = (data) => {
  return http.request("post", "/blood/return/page", { data });
};

// 提交血液退回申请。
export const submitBloodReturn = (data) => {
  return http.request("post", "/blood/return/submit", { data });
};
