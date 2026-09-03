import { http } from "@/api/index";

// 查询交叉配血申请单样本列表。
export const getCrossMatchingSampleList = (data) => {
  return http.request("post", "/blood/crossMatching/sampleList", { data });
};

// 查询交叉配血申请单详情。
export const getCrossMatchingApplyDetail = (data) => {
  return http.request("post", "/blood/crossMatching/applyDetail", { data });
};

// 查询复检结果。
export const getCrossMatchingRechckResultList = (data) => {
  return http.request("post", "/blood/crossMatching/rechckResult/list", { data });
};

// 保存复检结果。
export const saveCrossMatchingRechckResult = (data) => {
  return http.request("post", "/blood/crossMatching/rechckResult/saveOrUpdate", { data });
};

// 接受样本。
export const relCrossMatchingSample = (data) => {
  return http.request("post", "/blood/crossMatching/relSample", { data });
};

// 拒收样本。
export const refuseCrossMatchingSample = (data) => {
  return http.request("post", "/blood/crossMatching/refuseSample", { data });
};
