import { http } from "@/api/index";

// 查询交叉配血申请单样本列表。
export const getCrossMatchingSampleList = (data) => {
  return http.request("post", "/blood/crossMatching/sampleList", { data });
};

// 查询交叉配血申请单详情。
export const getCrossMatchingApplyDetail = (data) => {
  return http.request("post", "/blood/crossMatching/applyDetail", { data });
};
