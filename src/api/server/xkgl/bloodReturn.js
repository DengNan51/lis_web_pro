import { http } from "@/api/index";

// 分页查询血液退回申请记录。
export const getBloodReturnPage = (data) => {
  return http.request("post", "/blood/return/page", { data });
};
